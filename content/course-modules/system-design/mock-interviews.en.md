Three condensed mock interviews, written the way a strong candidate would talk through them. Try each yourself for 30–40 minutes first, then compare.

## Mock 1: Design a distributed cache

**Clarify.** A shared in-memory key-value cache for many services: `get`, `set` with TTL, `delete`. Values up to 1 MB. 10 M ops/s total, 99% reads, p99 < 1 ms within a datacentre. Data is a cache: losing some is acceptable, but a node failure shouldn't stampede the databases. Single region first.

**Estimate.** 10 M ops/s ÷ ~200 k ops/s per node ≈ 50 nodes for throughput. Working set 2 TB ÷ 64 GB usable per node ≈ 32 nodes for memory. So ~50 nodes, plus replicas.

**Design.**

- **Partitioning**: consistent hashing with ~200 virtual nodes per server; client libraries (or a thin proxy tier) map keys to nodes from a cluster map stored in etcd. Adding a node moves ~1/N of keys.
- **Node internals**: hash table + LRU (or approximate LRU/LFU) eviction, lazy TTL expiry plus periodic sampling, memory limits with slab allocation to avoid fragmentation; event-loop networking.
- **Replication**: each partition has a primary and one replica in another zone, asynchronous. Reads may go to replicas for hot keys. On primary failure, the replica is promoted via the coordination service.
- **Hot keys**: detect via sampling; replicate hot keys to several nodes and have clients read a random copy; clients also keep a tiny in-process cache for the hottest keys.
- **Failure handling**: clients time out fast (a few ms) and treat errors as misses; request coalescing in client libraries prevents stampedes on the databases when a node dies.

**Trade-offs discussed**: client-side routing (fewer hops) versus proxy (simpler clients, central config); async replication (fast, may lose recent writes, fine for a cache); consistency: last write wins, no cross-key transactions.

**Wrap-up**: metrics (hit ratio, evictions, memory, p99 latency per node, hot keys), rolling upgrades with warm-up, multi-region later via independent caches per region with invalidation events.

## Mock 2: Design a metrics and monitoring system

**Clarify.** Collect metrics from 100 k servers and services (CPU, request counts, latencies), store them, query dashboards, evaluate alerts. Data points: 10 M/s. Retention: raw 15 days, 1-minute rollups 1 year, 1-hour rollups 5 years. Dashboards should load in < 1 s; alerts evaluated every minute.

**Estimate.** 10 M points/s × 16 bytes (timestamp + value, before compression) = 160 MB/s raw; with time-series compression (~1.5 bytes per point) ≈ 15 MB/s → ~1.3 TB/day; 15 days ≈ 20 TB. Series count: 100 k hosts × ~500 series = 50 M active series: watch label cardinality.

**Design.**

```text
Agents (pull via scrape or push) ─► collectors ─► Kafka (partitioned by series hash)
   ─► ingesters (in-memory head blocks per series, compress, flush 2-hour blocks) ─► object storage
   ─► index (label → series IDs, inverted index)
Query service ─► recent data from ingesters + older blocks from storage ─► cache of query results
Rollup jobs (1 min, 1 h) ; Alert evaluator (rules → notifications, dedup, silences, routing)
```

- Time-series storage: append-only, per-series chunks with delta-of-delta timestamps and XOR-compressed values; blocks are immutable and compacted.
- Queries: select series by labels via the inverted index, then read chunks for the time range; aggregate in parallel across shards; downsampled data for long ranges.
- Alerting: rules evaluated by a separate, highly available component; it must keep working when the main query path is degraded (monitor the monitor). Alertmanager-style grouping, deduplication and routing.

**Trade-offs**: pull versus push (pull gives health detection and simpler agents; push suits short-lived jobs and serverless); cardinality limits per tenant; precision versus cost for long retention.

## Mock 3: Design a real-time game leaderboard

**Clarify.** A mobile game with 50 M players; scores update after each match (~20 k updates/s peak); show the global top 100, a player's rank, and players around them; daily and all-time boards; friends leaderboard. Rank must be visible within a second of a match ending.

**Design.**

- **Redis sorted sets**: `ZINCRBY board:alltime <delta> <player>`, `ZREVRANK` for rank (O(log n)), `ZREVRANGE 0 99 WITHSCORES` for the top 100, `ZREVRANGE rank-5 rank+5` for neighbours. One sorted set of 50 M members ≈ a few GB: fits on one node; replicate for availability.
- **Daily boards**: a new key per day (`board:2026-12-20`) with a TTL; weekly via `ZUNIONSTORE` of daily keys.
- **Source of truth**: match results are written to a durable database/event log first; the leaderboard service consumes events (idempotently, keyed by match ID) and updates Redis. Redis can be rebuilt from the log.
- **Scaling beyond one node**: shard players by hash into N sorted sets; the top 100 = merge of each shard's top 100; an exact global rank needs the count of higher scores across shards (sum of `ZCOUNT` per shard) or score-range partitioning (shards by score bands, with rebalancing). Approximate ranks (percentiles via histograms) are often fine below the top 10,000.
- **Ties**: break ties by the time the score was reached (encode it into the score's fractional part) or by player ID.
- **Friends leaderboard**: fetch friends' scores with `ZMSCORE` and sort in the service (friend lists are small).
- **Anti-cheat**: server-authoritative match results, anomaly detection on score jumps.

You'll implement a leaderboard with ties, ranks and neighbours in this module's practice.

## How to practise with these

1. Read only the "Clarify" paragraph, then design for 30 minutes on paper.
2. Compare with the outline: what did you miss, what did you do differently and why?
3. Repeat a week later without looking. Then pick a new problem (a parking garage system, a collaborative document editor, a stock exchange order book, a distributed key-value store, an ad-click aggregator, a hotel reservation system, an email service) and apply the framework yourself.
