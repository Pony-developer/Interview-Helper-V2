A home feed shows recent posts from the people a user follows. It's the canonical example of the **fan-out** trade-off between doing work at write time and at read time.

## 1. Requirements

**Functional**: publish a post (text, images); follow users; see a home feed of followed users' posts, newest first (ranking optional), paginated; likes and comments counts.

**Non-functional**: feed loads fast (p99 < 300 ms); highly available; a new post may take a few seconds to appear (eventual consistency is fine); read-heavy.

## 2. Estimates

- 300 M DAU, each opens the feed 10 times a day → 3 B feed reads/day ≈ 35 k/s average, ~100 k/s peak.
- 30 M posts/day ≈ 350 writes/s.
- Average 200 followees per user; some accounts have 100 M followers.
- Post metadata ~1 KB → 30 GB/day; media in object storage + CDN.

## 3. API

```text
POST /v1/posts                  { text, mediaIds[] }   → 201 { postId }
POST /v1/users/{id}/follow
GET  /v1/feed?cursor=…&limit=20 → { items: [post…], next }
```

## 4. Data

- `posts` (post_id, author_id, created_at, text, media): sharded by `post_id` or `author_id`; also "posts by author" ordered by time.
- `follows` (follower_id, followee_id): two indexes, "whom do I follow" and "who follows me" (graph store or two tables).
- **Feed cache**: per user, a list of recent post IDs (a few hundred), e.g. a Redis sorted set by time.
- Counters (likes, comments) stored separately, aggregated asynchronously.

## 5. Fan-out strategies

**Fan-out on write (push)**: when a user posts, insert the post ID into every follower's feed cache.

- Reads are trivial: read your precomputed list, hydrate posts.
- Writes are amplified: 200 followers → 200 inserts; a celebrity with 100 M followers → 100 M inserts per post (minutes of delay, huge load).
- Wasted work for inactive followers.

**Fan-out on read (pull)**: at read time, fetch recent posts from each followee and merge.

- Writes are cheap.
- Reads are expensive: 200 followees → 200 lookups + k-way merge, on every feed open.

**Hybrid** (what large networks do):

- Push for normal users (bounded follower counts).
- **Pull for celebrities** (accounts above a follower threshold): their recent posts are cached per author and merged into the feed at read time.
- Skip pushing to inactive users; rebuild their feed on their next visit.

You'll implement the hybrid in the practice.

## 6. High-level design

```text
Client ─► API gateway ─► Post service ─► Posts DB (sharded) + object storage for media
                               └─► Kafka "post-created" ─► Fan-out workers ─► Feed cache (Redis, per user)
Client ─► Feed service ─► Feed cache (+ celebrity post cache) ─► hydrate posts (post cache) ─► rank ─► response
Social graph service ─► follows store
```

- Fan-out workers read the follower list in pages, write to feed caches in batches, and skip celebrities and inactive users.
- Feed service: read the user's cached IDs, merge recent posts of followed celebrities, filter (blocked, deleted), hydrate from a post cache, optionally rank, paginate with a cursor (post time + ID).

## 7. Deep dives

**Ranking.** Chronological is simple; ranked feeds score candidates (recency, affinity with the author, engagement, content type) with an ML model. Typical pipeline: candidate generation (a few hundred) → feature lookup → scoring → diversity rules → final page. Ranking happens at read time on the merged candidates.

**Feed cache sizing.** 300 M users × 500 IDs × 8 bytes ≈ 1.2 TB in Redis, sharded by user. Keep only active users' feeds; rebuild on demand.

**Deletes and privacy.** Deleting a post doesn't scrub every feed; filter at read time against the post store (deleted flag), and let entries age out. Same for blocks and privacy changes.

**Media.** Upload directly to object storage via pre-signed URLs; process (thumbnails, transcoding) asynchronously; serve via CDN.

**Counters.** Likes written as events; aggregated counters in a cache/DB updated in batches; exact numbers aren't needed in real time.

**Consistency.** A user's own post should appear in their own feed immediately: insert it into their own feed synchronously (read-your-writes), let the rest fan out asynchronously.

## 8. Wrap up

Hot spots: celebrity posts (pull), viral posts (post cache replicas, CDN for media), feed reads at peak (cache, stateless feed service autoscaling). Metrics: feed latency p99, fan-out lag (post → visible in feeds), cache hit ratio, ranking latency.
