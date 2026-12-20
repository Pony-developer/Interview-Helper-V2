"Which happened first?" is easy on one machine and surprisingly hard on many. Distributed designs that assume synchronised clocks break in subtle ways, so it's worth knowing what clocks can and can't do.

## Physical clocks

- **Wall-clock time** (time of day) is synchronised with NTP to within a few milliseconds in a datacentre, worse across the internet. It **drifts**, can **jump backwards** when corrected, and leap seconds add weirdness.
- **Monotonic clocks** only move forward and are right for measuring durations (timeouts, latencies) on one machine, but are meaningless across machines.

Consequences:

- Don't order events from different machines by wall-clock timestamps when correctness depends on it.
- **Last-write-wins** by timestamp can silently drop a later write whose node clock is behind.
- Lease-based logic ("I hold the lock until 12:00:05") breaks when a process pauses (GC, VM migration) or clocks disagree. Use **fencing tokens**.

Google Spanner's **TrueTime** exposes clock uncertainty as an interval and waits it out before committing, giving globally ordered timestamps, at the price of GPS and atomic clocks in every datacentre. Most systems don't have that luxury.

## Logical clocks

Logical clocks capture **causality** ("could A have influenced B?") without trusting physical time.

### Lamport timestamps

Each process keeps a counter:

1. Before each event, increment it.
2. Send the counter with every message.
3. On receive, set `counter = max(local, received) + 1`.

If A happened before B (A → B), then `L(A) < L(B)`. The reverse isn't true: a smaller timestamp doesn't prove causality. Lamport timestamps with a process ID as a tie-breaker give a **total order** consistent with causality, enough for things like total order broadcast.

### Vector clocks

Each process keeps a vector with one counter per process:

1. Before each local event or send, increment your own entry.
2. Send the whole vector with messages.
3. On receive, take the element-wise maximum of your vector and the received one, then increment your own entry.

Comparing two vectors V and W:

- V ≤ W in every entry (and they differ) → V **happened before** W;
- W ≤ V in every entry → W happened before V;
- neither → the events are **concurrent**: neither could have influenced the other.

Vector clocks can **detect conflicts**: two concurrent writes to the same key are both kept for merging, instead of one silently overwriting the other. Dynamo-style stores use **version vectors** (one entry per replica) for exactly this. Their size grows with the number of participants, so systems prune or bound them.

### Hybrid logical clocks (HLC)

HLCs combine a physical timestamp with a logical counter: they stay close to wall-clock time (human-readable, usable for time-range queries) while preserving causality. CockroachDB, YugabyteDB and MongoDB use them.

## Ordering in practice

| Need | Tool |
| --- | --- |
| Measure a timeout or latency | monotonic clock |
| Show "posted 5 minutes ago" | wall clock (approximate is fine) |
| Total order of writes to one key | a single leader assigns sequence numbers |
| Total order of all events | a log (Kafka partition, consensus log) |
| Detect concurrent updates | version vectors |
| Causality across services | propagate a version or Lamport/HLC timestamp in messages |
| Unique, roughly time-sorted IDs | Snowflake-style IDs (timestamp + machine + sequence) |

## Ordering messages

- A Kafka **partition** is totally ordered; across partitions there's no order. Put events that must stay ordered (all events of one order, one account) under the same key.
- Consumers must still handle duplicates and, after retries, out-of-order arrivals: carry a version or sequence number and ignore older updates.

## Failure detection is also about time

Is a node dead or slow? You can't tell: a timeout is a guess. Short timeouts cause false failovers; long ones prolong outages. Adaptive detectors (phi accrual, used by Cassandra and Akka) adjust to observed heartbeat timings. Design so that a wrongly suspected node can't do damage (fencing, idempotency).
