Caches are easy to add and hard to keep correct. This lecture covers what happens when the cache is full, when the data changes, and when too many requests want the same key at once.

## Eviction policies

When the cache is full, something must go.

| Policy | Evicts | Good for | Weakness |
| --- | --- | --- | --- |
| LRU (least recently used) | the item untouched for longest | general purpose, recency matters | a one-off scan can flush hot items |
| LFU (least frequently used) | the item used least often | stable popularity (top products) | slow to adapt when popularity shifts |
| FIFO | the oldest inserted | simplicity | ignores usage |
| TTL-based | expired items first | data with natural freshness | doesn't bound memory by itself |
| Random | a random item | very cheap, surprisingly OK | unpredictable |

Real systems use approximations: Redis samples a few keys and evicts the best candidate among them (`allkeys-lru`, `allkeys-lfu`, `volatile-ttl`…); modern libraries use W-TinyLFU, which combines frequency and recency and resists scans.

An exact LRU is a hash map plus a doubly linked list (or an insertion-ordered map): `get` moves the entry to the "most recent" end, `set` evicts from the "least recent" end. Both are O(1). You'll build one in this module's practice.

## Invalidation

> "There are only two hard things in computer science: cache invalidation and naming things."

Approaches, from simplest:

1. **TTL only**: accept staleness up to the TTL. Simple and robust; the right answer for much data.
2. **Delete on write**: after updating the database, delete the key. The next read reloads.
3. **Event-driven invalidation**: the service that owns the data publishes change events (or you use change data capture from the database log); cache owners consume them and delete or update keys. Works across services and regions, with a small delay.
4. **Versioned keys**: put a version in the key (`product:9001:v17`) or a namespace generation (`catalog:gen5:product:9001`). Bumping the version makes old entries unreachable; they age out via TTL. Great for invalidating whole groups at once.

**Race example.** Reader R misses, reads the old value from the database. Writer W updates the database and deletes the key. R now writes the old value into the cache, where it stays until the TTL. Mitigations: short TTLs, delayed second delete ("delete, wait 500 ms, delete again"), versioned writes (only set if the version is newer), or leases (Memcached-style tokens that make a stale set fail).

## Consistency between cache and database

A cache is a second copy, so you have a distributed-consistency problem. Decide per data type:

- Can users tolerate seconds or minutes of staleness? Use TTL + delete on write.
- Must a user see their own change immediately? Read-your-writes: skip the cache or update it synchronously for that user's next requests.
- Must everyone see changes immediately? Don't cache it, or cache with write-through and accept the cost.

## Cache stampede (thundering herd, dog-piling)

A popular key expires, and thousands of concurrent requests miss at once and all hit the database.

- **Request coalescing / single flight**: only one request per key recomputes; the others wait for its result. Locally with a per-key promise, globally with a short lock in Redis (`SET key:lock NX PX 5000`).
- **Stale-while-revalidate**: serve the expired value while one request refreshes it in the background.
- **Early probabilistic refresh**: each request refreshes with a probability that grows as expiry approaches, so one of them does it before the key expires.
- **TTL jitter**: spread expirations of keys written at the same time.
- **Pre-warming**: load known-hot keys before a launch or after a deploy.

## Hot keys

One key gets a huge share of traffic (a celebrity, a flash-sale product). A single cache node or shard can't keep up.

- **Local (in-process) caching** of the hottest keys for a few seconds.
- **Replicate the key**: store copies `product:9001#1…#10` on different shards and read a random one; write or invalidate all copies.
- **Read replicas** of the cache shard.
- Detect hot keys by sampling (Redis `--hotkeys`, client metrics).

## Cache penetration and avalanche

- **Penetration**: requests for keys that don't exist go straight to the database every time (sometimes an attack). Cache negative results with a short TTL, or check a **Bloom filter** of existing keys first.
- **Avalanche**: many keys expire together, or the cache cluster restarts empty, and the database is flooded. Jitter TTLs, keep the cache highly available (replicas), warm it gradually, and protect the database with rate limiting and circuit breakers.

## Sizing a cache

Estimate the working set: if 20% of 10 million products get 80% of views, and each cached product is 2 KB, then 2 million × 2 KB = 4 GB. Add overhead (~1.5×) and replication. That fits in one Redis node with a replica; shard when memory or ops/s exceed one node.
