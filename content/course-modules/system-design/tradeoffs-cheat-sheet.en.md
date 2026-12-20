A one-page reference to review before an interview. Every line is covered in detail earlier in the course.

## Numbers

| Quantity | Value |
| --- | --- |
| Seconds per day | 86,400 ≈ 10^5 |
| 1 M requests/day | ≈ 12 per second |
| 1 B requests/day | ≈ 12,000 per second |
| Memory reference / SSD random read / same-DC round trip / cross-ocean round trip | 100 ns / ~100 µs / 0.5 ms / ~100 ms |
| One app server | 1k–10k simple requests/s |
| One relational primary | ~5k–20k simple queries/s; a few TB comfortably |
| One Redis node | ~100k+ ops/s; tens of GB |
| One Kafka partition | ~10 MB/s; consumers ≤ partitions |
| 1 Gbit/s | 125 MB/s |
| Availability 99.9% / 99.99% | 43 min / 4.3 min downtime per month |
| Bloom filter at 1% false positives | ~10 bits per item |
| HyperLogLog | 12 KB for ~0.8% error |
| base62, 7 characters | 3.5 trillion codes |

## Classic trade-offs

| Choice | Option A | Option B | Decide by |
| --- | --- | --- | --- |
| Scaling | vertical: simple, limited | horizontal: unlimited, distributed problems | load, growth, availability |
| Consistency | strong: correct, slower, less available | eventual: fast, available, stale reads | business cost of staleness |
| Replication | synchronous: no loss, latency | asynchronous: fast, may lose recent writes | RPO |
| Storage | relational: transactions, joins | NoSQL: scale, flexible, limited queries | access patterns, consistency needs |
| Indexes | more: faster reads | fewer: faster writes | read/write ratio |
| Caching | cache-aside + TTL: simple, some staleness | write-through: fresh, write cost | staleness tolerance |
| Feed | fan-out on write: fast reads | fan-out on read: cheap writes | follower distribution (hybrid) |
| Communication | sync: simple, coupled | async: decoupled, eventual | need for an immediate answer |
| Delivery | at-most-once: may lose | at-least-once + idempotency: duplicates handled | cost of loss vs duplicate |
| Real time | polling: simple | SSE/WebSocket: instant, stateful connections | latency need, direction |
| IDs | UUIDv4: no coordination, random | Snowflake/UUIDv7: sortable, compact | index locality, ordering |
| Architecture | monolith: simple | microservices: team autonomy, ops cost | team size, domain clarity |
| Transactions | 2PC: atomic, blocking | sagas: available, compensations | coupling, failure tolerance |
| Rate limiting | token bucket: bursts OK | sliding window: strict | burst tolerance |
| Processing | batch: simple, delayed | stream: fresh, complex | freshness need |

## Building blocks and when to reach for them

| Need | Building block |
| --- | --- |
| Spread traffic, hide failures | load balancer (L4/L7), health checks |
| Fast repeated reads | cache (Redis), CDN for static/public content |
| Huge files | object storage + CDN, pre-signed URLs |
| Absorb spikes, background work | message queue + workers |
| Many consumers of events, replay | event log (Kafka) |
| Search, relevance | inverted index (Elasticsearch/OpenSearch) |
| Nearby queries | geohash / quadtree / H3, Redis geo |
| Unique IDs at scale | Snowflake / UUIDv7 |
| "Have I seen it?" cheaply | Bloom filter |
| Count distinct | HyperLogLog |
| Top-K / heavy hitters | count-min sketch + heap, Redis sorted set |
| Leader, locks, config | etcd / ZooKeeper (consensus), fencing tokens |
| Protect from overload | rate limiting, load shedding, circuit breakers |
| Reliable events from DB changes | transactional outbox, CDC |
| Multi-step business transaction | saga (orchestrated) |
| Money | double-entry ledger, idempotency keys, reconciliation |

## Failure checklist

- What if a server, a zone, a region dies?
- What if a dependency is slow (not down)?
- What if a message is duplicated, lost, reordered?
- What if a cache is empty (cold start) or a key is hot?
- What if traffic spikes 10×? A bot attacks?
- What if a deploy is bad? How do we roll back?
- How do we know any of this is happening (metrics, alerts)?
