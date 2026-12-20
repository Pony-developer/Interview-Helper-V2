Timeouts and retries handle individual failed calls. When a dependency is failing persistently, or your own service is overloaded, you need mechanisms that change behaviour for **all** calls: stop calling, serve something simpler, or refuse work.

## Circuit breaker

Like an electrical breaker, it cuts the circuit when too many failures happen, protecting both the caller (no threads stuck waiting) and the struggling dependency (no load while it recovers).

| State | Behaviour | Transition |
| --- | --- | --- |
| **Closed** | calls pass through; failures are counted | when failures exceed a threshold (e.g. 5 consecutive, or 50% of the last 20 calls within 10 s) → Open |
| **Open** | calls fail immediately (or use a fallback) without touching the dependency | after a reset timeout (e.g. 30 s) → Half-open |
| **Half-open** | a limited number of trial calls are allowed | trials succeed → Closed; a trial fails → Open again |

Design details:

- Count only failures that indicate the dependency is unhealthy (timeouts, 5xx, connection errors), not 4xx.
- Use a **rolling window** rather than a lifetime count; require a minimum number of calls before tripping.
- One breaker per dependency (and sometimes per endpoint or host), not one global breaker.
- Export the breaker state as a metric; an open breaker is an important signal.
- Libraries: Polly (.NET), Resilience4j (Java), opossum (Node), service mesh outlier detection.

You'll implement this state machine in the practice.

## Fallbacks

What to return when the call fails or the breaker is open:

- **Cached / stale data**: last known prices, yesterday's recommendations.
- **Default values**: generic recommendations, "delivery in 3–5 days".
- **Degraded functionality**: disable the feature in the UI (hide reviews).
- **Queue for later**: accept the order, process the payment when the provider recovers.
- **Fail fast with a clear error** when there's no sensible fallback (a money transfer).

Fallbacks must be simpler and more reliable than the primary path; a fallback that calls another fragile service just moves the problem.

## Load shedding

When your own service is overloaded, serving everyone slowly means serving no one in time. Better to reject some requests quickly so the rest succeed.

- Track concurrency (in-flight requests) or queue time; above a limit, return **503** (or 429) immediately.
- **Prioritise**: shed low-value traffic first (prefetches, analytics, health-check-heavy bots, free tier) and keep checkout and logins.
- **Adaptive concurrency limits** (inspired by TCP congestion control, e.g. Netflix's concurrency-limits, Envoy adaptive concurrency) find the limit automatically from latency.
- Drop requests whose deadline has already expired: the client has given up.

## Backpressure

In pipelines and async systems, a slow consumer should push back on producers instead of letting unbounded queues grow: bounded queues, blocking or rejecting producers, flow control (reactive streams, gRPC flow control, TCP windows), autoscaling consumers.

## Graceful degradation

Plan degraded modes in advance:

| Situation | Degraded behaviour |
| --- | --- |
| Recommendation service down | show bestsellers from a static list |
| Search cluster overloaded | disable typo tolerance and facets, keep basic search |
| Payment provider slow | accept orders as "pending", capture later; switch to a secondary provider |
| Database read replicas lagging | serve from cache with a "data may be a few minutes old" notice |
| Region outage | fail over; read-only mode until data is safe |

**Feature flags / kill switches** let operators turn off expensive features instantly during an incident.

## Chaos engineering

Test these mechanisms deliberately: inject latency and errors (fault injection in the mesh), kill instances, block a dependency in a staging or even production environment during a game day. Resilience that has never been exercised usually doesn't work.

## Putting it together for an interview

"Calls from the product page to reviews and recommendations go through bulkheads with 300 ms deadlines and circuit breakers; when a breaker is open we render the page without that widget. Price and stock are critical, so they're cached with short TTLs and served stale if their services fail. The API sheds low-priority traffic with 503 when in-flight requests exceed the adaptive limit, and kill switches can turn off personalisation during incidents."
