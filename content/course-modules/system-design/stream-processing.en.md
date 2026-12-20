Large systems turn raw events (clicks, payments, sensor readings, logs) into useful results: counts, aggregates, alerts, recommendations, search indexes. There are two ways to do it, and most designs use both.

## Batch processing

Process a large, **bounded** dataset at once: "compute yesterday's revenue per country", "rebuild the recommendation model".

- Tools: Apache Spark, Hadoop MapReduce, dbt/SQL in a warehouse, cloud batch services.
- MapReduce model: **map** each record to key/value pairs, **shuffle** by key, **reduce** each group. Spark generalises it to dataflow graphs in memory.
- Pros: simple to reason about, easy to rerun (inputs are immutable), efficient for huge volumes.
- Cons: results are as old as the last run (hours).

## Stream processing

Process an **unbounded** stream continuously, as events arrive: fraud scores within 100 ms, a live dashboard, trending hashtags, anomaly alerts.

- Tools: Apache Flink, Kafka Streams, Spark Structured Streaming, Apache Beam/Dataflow, Azure Stream Analytics, ksqlDB.
- Operations: filter, map, enrich (join with reference data), aggregate over **windows**, join streams, detect patterns.

## Event time versus processing time

- **Event time**: when the event happened (set by the device or service).
- **Processing time**: when the stream processor sees it.

They differ: mobile phones go offline and upload hours later; network delays reorder events. Correct analytics ("views per minute") must use event time, which means handling **late and out-of-order** events.

## Windows

| Window | Shape | Example |
| --- | --- | --- |
| Tumbling | fixed size, non-overlapping | views per minute |
| Hopping / sliding | fixed size, overlapping (advance < size) | 5-minute average updated every minute |
| Session | gaps of inactivity close the window | user sessions with a 30-minute timeout |
| Global with triggers | custom | "emit every 1,000 events" |

## Watermarks and lateness

A **watermark** is the processor's estimate that "all events with event time ≤ T have arrived". When the watermark passes the end of a window, the window's result is emitted.

- A common heuristic: watermark = max event time seen − allowed lateness (e.g. 10 seconds).
- Events arriving after their window was emitted are **late**: drop them, send them to a side output, or update the previously emitted result (which downstream must accept).
- Bigger lateness = more complete results, but later. It's a latency-versus-completeness trade-off.

You'll implement tumbling windows with a watermark in the practice.

## State and fault tolerance

Aggregations need **state** (counts per key per window). Stream processors keep it locally (RocksDB in Flink, state stores in Kafka Streams), partitioned by key, and make it fault tolerant with **checkpoints**: periodic consistent snapshots of state plus the input offsets. After a crash, they restore the snapshot and replay from those offsets, giving **exactly-once state** updates. Effects on external systems still need idempotent or transactional sinks.

## Lambda and Kappa architectures

- **Lambda**: a batch layer (accurate, slow) and a speed layer (approximate, fast), merged at query time. Two codebases for the same logic.
- **Kappa**: everything is a stream; to reprocess, replay the log (Kafka with long retention) through a new version of the job. One codebase. Most modern designs lean this way.

## Typical pipeline

```text
Apps/services ─► Kafka (raw events) ─► Flink (clean, enrich, window, aggregate) ─► Kafka (derived)
                                                            ├─► Redis / Druid (real-time dashboards)
                                                            └─► Data lake / warehouse ─► batch jobs, BI, ML
```

## Approximation at scale

Exact counts of distinct users or top-K items over billions of events are expensive. Streams often use **probabilistic structures**: HyperLogLog (distinct counts), count-min sketch (frequencies, heavy hitters), t-digest (percentiles). The building blocks module covers them.

## Interview examples

- "Trending topics in the last hour": hopping windows over hashtag events, count-min sketch + heap for top-K per window.
- "Ad click aggregation for billing": exactly-once state, event-time windows with lateness, reconciliation against a batch job.
- "Fraud detection": enrich each payment with the user's recent history from state, score within a latency budget, side-output suspicious events.
