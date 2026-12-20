A cache keeps a copy of data somewhere faster or closer than its source. It's the single most effective tool for read-heavy systems, and the source of some of the subtlest bugs. Use it on purpose: know what you cache, for how long, and what happens when it's stale or gone.

## Why cache

- **Latency**: memory (~100 ns) and a nearby cache server (~0.5 ms) are far faster than a database query that touches disk or does joins (milliseconds to seconds).
- **Throughput**: one Redis node serves ~100k+ operations per second; the database behind it serves far fewer.
- **Cost and protection**: the cache absorbs load that would otherwise need bigger databases, and shields them from spikes.

## Where caches live

| Layer | Examples | Notes |
| --- | --- | --- |
| Client | browser HTTP cache, mobile app storage | fastest; you control it only through headers and app code |
| Edge | CDN | static assets, public pages, API responses |
| Reverse proxy | Nginx, Varnish | whole HTTP responses in front of the app |
| Application, in-process | a dictionary, Caffeine, MemoryCache | no network hop, but each instance has its own copy and loses it on restart |
| Distributed cache | Redis, Memcached | shared by all instances; a network hop away |
| Database | buffer pool, query cache, materialised views | automatic or built into the data model |

A **two-level** setup is common: a small in-process cache for the hottest keys (seconds of TTL) in front of a distributed cache.

## Read strategies

**Cache-aside (lazy loading)** is the default:

```text
value = cache.get(key)
if value is missing:
    value = db.query(...)
    cache.set(key, value, ttl)
return value
```

Only requested data is cached, and the cache can fail without taking the app down (reads just go to the database). Downsides: the first read is a miss, and the application owns the logic.

**Read-through**: the application asks the cache, and the cache itself loads missing data from the source (a library or the cache product does it). Same behaviour, cleaner code.

## Write strategies

| Strategy | How | Pros | Cons |
| --- | --- | --- | --- |
| Write-through | write to the cache and the database synchronously | cache always fresh | write latency, caches data nobody reads |
| Write-around | write to the database only; cache fills on read | no cache pollution | the next read is a miss |
| Write-behind (write-back) | write to the cache, flush to the database asynchronously | very fast writes, batching | data loss if the cache dies before flushing; complex |
| Invalidate on write | write the database, then **delete** the cache key | simple, avoids most stale data | next read is a miss |

With cache-aside, the usual update path is "write the database, then delete the key". Deleting (not updating) the key avoids races where two writers put old values back in the wrong order. A small race still exists (a reader loads an old value just before the delete and writes it after), so keep TTLs as a safety net.

## What to cache

- Results that are expensive to compute and read often: rendered pages, aggregates, feeds, recommendations.
- Objects with stable keys: `user:42`, `product:9001`.
- Negative results ("no such user") with a short TTL, to stop repeated lookups of missing keys.
- Sessions, rate-limit counters and other small, hot state (Redis is a common home).

Avoid caching data that must be exactly current (account balances, seat availability at checkout) unless you have a strategy for staleness.

## Choosing TTLs

A TTL bounds staleness. Pick it per data type from the requirement: "a profile may be 5 minutes stale" → TTL 5 minutes. Add **jitter** (±10%) so keys written together don't expire together.

## Redis versus Memcached

| | Redis | Memcached |
| --- | --- | --- |
| Data types | strings, hashes, lists, sets, sorted sets, streams, bitmaps, HyperLogLog, geo | strings only |
| Persistence and replication | optional snapshots/AOF, replicas, Sentinel, Cluster | none, pure cache |
| Threads | mostly single-threaded command execution | multi-threaded |
| Typical use | cache + counters, leaderboards, queues, locks, rate limits | simple large caches |

## Measure

Track the **hit ratio**, latency, memory use, evictions and the load that reaches the database. A cache with a 30% hit ratio may cost more than it saves; one with 99% hides a database that couldn't survive a cold start, which is a risk to plan for.
