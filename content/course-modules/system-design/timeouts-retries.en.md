In a distributed system something is always failing: a server restarts, a network link drops packets, a dependency is slow. Resilience patterns keep these local failures from turning into outages. The first line of defence is how you call other services.

## How small failures become outages

- **Slow is worse than down.** A dependency that hangs ties up threads, connections and memory in every caller; soon the callers stop responding too. This is a **cascading failure**.
- **Retry storms.** When a service struggles, every client retries, multiplying the load exactly when capacity is lowest.
- **Synchronised clients.** After an outage, all clients reconnect at the same moment (thundering herd) and knock the service over again.
- **Resource exhaustion.** Thread pools, connection pools, file descriptors, queue space: whatever is finite eventually runs out.

## Timeouts

Every network call needs a timeout. Without one, a single hung dependency can freeze your service.

- Set **connection** and **request** timeouts separately (connect fast-fail ~100 ms–1 s; request based on the dependency's p99.9 plus margin).
- Use **deadlines** that shrink as the request goes deeper: if the user-facing request has 2 s, and 300 ms are spent, the downstream call gets at most 1.7 s. Propagate the deadline (gRPC does natively) so downstream services stop working on requests nobody is waiting for.
- Timeouts shorter than normal latency cause failures; much longer ones waste resources. Base them on measured latency distributions.

## Retries

Retries fix **transient** failures (a dropped connection, a restarting instance, a 503).

Rules:

1. **Only retry what's safe**: idempotent operations (GET, PUT, DELETE) or requests protected by idempotency keys.
2. **Only retry transient errors**: timeouts, connection errors, 429, 502/503/504. Never retry 400, 401, 403, 404, 422.
3. **Exponential backoff**: wait `base × 2^attempt` (100 ms, 200 ms, 400 ms…), capped (e.g. 10 s).
4. **Jitter**: randomise the wait (e.g. "full jitter": random between 0 and the backoff) so clients don't retry in lockstep.
5. **Limit attempts** (typically 2–3) and respect the overall deadline.
6. **Retry at one layer only.** If the browser, the gateway, service A and service B all retry three times, one user request can turn into 81 calls to B. Retry close to the failure, or use a **retry budget** (e.g. retries may add at most 10% extra load).
7. Honour `Retry-After` headers.

## Hedged requests

For latency-critical reads, send a second request to another replica if the first hasn't answered by the p95 latency; use whichever answers first and cancel the other. It cuts tail latency at the cost of a few percent extra load. Only for idempotent reads.

## Bulkheads

Named after the compartments of a ship's hull: a leak floods one compartment, not the ship.

- Separate **thread pools / connection pools / concurrency limits** per dependency, so a slow recommendation service can only exhaust its own pool, not the threads that serve checkout.
- Separate **instances or clusters** for different workloads (public API versus internal batch jobs; premium versus free tenants).
- Separate **queues** per priority or tenant.

## Idempotency everywhere

Retries, redeliveries and failovers all produce duplicates. Idempotent APIs and consumers (keys, dedup tables, conditional updates) are what make retrying safe; see the API and messaging modules.

## Handling partial failure in responses

When a page aggregates several services, fail **per component**: if reviews time out, render the product without reviews instead of an error page. Decide which dependencies are critical (price, stock) and which are optional (recommendations, reviews, badges).

## A resilient call, summarised

```text
call(dependency):
  deadline = min(remaining request budget, dependency timeout)
  through a bulkhead (max N concurrent calls to this dependency)
  through a circuit breaker (fail fast if the dependency is known bad)
  on transient error and idempotent: retry ≤ 2 times with exponential backoff + full jitter, within the deadline
  on failure: fallback (cached value, default, partial response) or a clear error
  emit metrics: latency, errors by type, retries, breaker state
```

The next lecture covers circuit breakers, fallbacks and load shedding.
