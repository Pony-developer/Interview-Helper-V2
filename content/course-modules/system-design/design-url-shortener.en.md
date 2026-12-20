The URL shortener is the "hello world" of design interviews: small enough to finish, rich enough to discuss ID generation, caching, read-heavy scaling and analytics.

## 1. Requirements

**Functional**

- Given a long URL, return a short one (`https://sho.rt/aZ3k9Qx`).
- Visiting the short URL redirects to the long URL.
- Optional: custom aliases, expiration, click analytics, user accounts.

**Non-functional**

- Very low redirect latency (it's on the path of every click) and high availability.
- Short codes must not collide; ideally not easily guessable.
- Read-heavy: say 100 redirects per created link.

## 2. Estimates

- 100 M new URLs/month → ~40 writes/s (peak ~100/s).
- 100:1 → ~4,000 redirects/s average, ~20,000/s peak.
- Storage: 100 M × 12 months × 5 years = 6 billion records × ~500 bytes ≈ 3 TB. Modest.
- Code space: base62 with 7 characters = 62⁷ ≈ 3.5 trillion, plenty for 6 billion.

## 3. API

```text
POST /api/v1/urls     { longUrl, alias?, expiresAt? }  → 201 { code, shortUrl }
GET  /{code}          → 302 Location: <longUrl>   (404 if unknown or expired)
GET  /api/v1/urls/{code}/stats                    → { clicks, byDay, byCountry }
```

**301 or 302?** 301 (permanent) lets browsers cache the redirect, cutting load but hiding later clicks from analytics. 302/307 sends every visit to you. Choose by whether analytics matter.

## 4. Data model

```text
urls: code (PK) | long_url | user_id | created_at | expires_at
```

The access pattern is a pure key lookup by `code`, so a key-value store (DynamoDB, Cassandra) or a sharded relational table both work. Optionally an index on `(user_id, created_at)` to list a user's links, and on `long_url` hash for deduplication.

## 5. Generating short codes

| Approach | How | Pros | Cons |
| --- | --- | --- | --- |
| Hash + truncate | `base62(md5(longUrl))[:7]` | same URL → same code | collisions must be detected and resolved (retry with salt); a DB check on every write |
| Counter + base62 | a unique number encoded in base62 | no collisions, short | sequential codes are guessable; the counter must be distributed |
| Pre-generated keys | a key-generation service fills a table of unused random codes; app servers take batches | fast, no collisions, unguessable | another service; keys lost if a server dies with a batch (acceptable) |
| Random + check | random 7 chars, insert with a unique constraint, retry on conflict | simple, unguessable | retries grow as the space fills (negligible at 0.2% usage) |

A robust choice: **distributed counter ranges** (each app server leases a block of 1,000 IDs from a coordination store or a sequence) **encoded in base62**, optionally passed through a reversible bit-shuffle so consecutive IDs don't look consecutive. Custom aliases are inserted with a uniqueness check.

## 6. High-level design

```text
Client ─► CDN/edge (optional cache of hot redirects)
       ─► Load balancer ─► Redirect service ─► Cache (Redis) ─► URL store (KV, sharded by code)
       ─► Load balancer ─► API service (create) ─► ID ranges ─► URL store
Redirect service ─► Kafka (click events) ─► stream processor ─► analytics store
```

- Redirects are served from cache first; hit ratio is high because popularity is skewed.
- Writes go to the store, and optionally warm the cache.

## 7. Deep dives

**Caching.** Cache `code → longUrl` in Redis with an LRU policy; 20% of links get most of the traffic. A few GB of cache cover the hot set. For extreme hot links, cache at the CDN edge with short TTLs (if using 302, set `Cache-Control` appropriately).

**Analytics without slowing redirects.** The redirect handler emits a click event asynchronously (to a local buffer → Kafka) and returns immediately. A stream processor aggregates clicks per code per minute/day into an analytics store (ClickHouse, Cassandra counters). Unique visitors via HyperLogLog.

**Expiration.** Store `expires_at`; the redirect checks it; a background job (or TTL in the store) deletes expired rows. Don't reuse codes too soon (old links might be printed somewhere).

**Abuse.** Rate-limit creation per user/IP, scan long URLs against malware/phishing lists (asynchronously and on click), allow takedowns.

**Scaling the store.** Shard by `code` (hash), replicate for availability. 3 TB and 20 k reads/s (mostly cached) is a small cluster.

## 8. Wrap up

Bottlenecks: hot links (edge caching), ID generation (range leasing removes coordination from the hot path), analytics volume (stream aggregation). Monitoring: redirect latency p99, cache hit ratio, 404 rate, creation rate per user (abuse).
