Rate limiting caps how many requests a client may make in a period. It protects services from overload and abuse (scraping, credential stuffing, runaway scripts), enforces fair use and paid quotas, and controls costs of expensive operations. "Design a rate limiter" is also a classic interview question in its own right.

## Requirements to clarify

- What is limited: requests per user, per API key, per IP, per tenant, per endpoint? Several at once?
- Limits: 100 requests/minute? Burst allowance?
- Hard (reject) or soft (queue, degrade)?
- Where: API gateway, service middleware, or both? Single region or global?
- Accuracy versus cost: is "roughly 100/minute" OK?
- What does the client get: `429 Too Many Requests`, `Retry-After`, remaining-quota headers.

## Algorithms

| Algorithm | How | Pros | Cons |
| --- | --- | --- | --- |
| **Token bucket** | a bucket holds up to C tokens, refilled at R per second; each request takes a token or is rejected | allows bursts up to C, smooth average R, tiny state (tokens + timestamp) | two parameters to tune |
| **Leaky bucket** | requests enter a queue drained at a constant rate | perfectly smooth output | bursts wait or are dropped; adds latency |
| **Fixed window counter** | count requests per calendar window (12:00:00–12:00:59) | simplest, one counter per window | up to 2× the limit around boundaries (100 at 12:00:59 + 100 at 12:01:00) |
| **Sliding window log** | store the timestamp of each request; count those within the last window | exact | memory grows with the limit (one entry per request) |
| **Sliding window counter** | weight the previous window's count by the overlap: `prev × (1 − elapsed/window) + current` | close to exact, two counters | approximation |

The token bucket is the most common in API gateways (AWS, Stripe, Envoy). You'll implement the token bucket and the sliding window log in the practice.

## Where to put the limiter

- **At the edge** (CDN, WAF, API gateway): stops abuse before it reaches your services; coarse limits per IP/key.
- **In each service** (middleware): limits specific to the service's capacity and per-tenant fairness.
- **In clients**: well-behaved clients throttle themselves and back off on 429.

## Distributed rate limiting

With 50 gateway instances, each must know the client's total usage.

- **Central store** (Redis): each request does an atomic operation on the client's key. A token bucket or sliding window in a **Lua script** (or `INCR` + `EXPIRE` for a fixed window) keeps check-and-update atomic. Adds ~1 ms and a dependency: decide whether to **fail open** (allow if Redis is down, usual for non-critical limits) or **fail closed**.
- **Local limiters with a share of the quota**: each of N instances allows limit/N. No network hop, but uneven traffic distribution makes it inaccurate.
- **Hybrid**: local token buckets that sync with the central store periodically (every 100 ms), trading a little accuracy for much less load.
- Shard the counters (by client key) across a Redis cluster; keep keys with TTLs so idle clients cost nothing.

## Race conditions

"Read count, check, increment" from two instances at once lets both through. Use atomic operations (`INCR`, Lua scripts, `MULTI`), or accept small overshoot explicitly.

## Responses and client experience

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 12
RateLimit-Limit: 100
RateLimit-Remaining: 0
RateLimit-Reset: 12
```

Document limits; give generous bursts for interactive use; return limits on every response so clients can pace themselves.

## Beyond requests per second

- **Concurrency limits**: max in-flight requests per client (protects against slow, expensive requests better than a rate).
- **Cost-based limits**: a search costs 10 units, a GET costs 1 (GraphQL query cost).
- **Quotas**: per day or month, tied to billing plans, stored durably.
- **Adaptive limits**: lower everyone's limit automatically when the backend is overloaded (load shedding).

## Interview design sketch

"The API gateway runs a token bucket per API key (capacity 20, refill 10/s) in a Redis cluster via a Lua script, keys sharded by API key with a TTL of a few minutes. If Redis is unreachable we fail open with a local per-instance bucket. The WAF adds per-IP limits for anonymous endpoints like login. Responses include `RateLimit-*` headers and `Retry-After`. Services add per-tenant concurrency limits for expensive reports."
