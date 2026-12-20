Almost every design needs IDs: for users, posts, orders, messages, short URLs. On one database, an auto-increment column is enough. At scale, with many shards and services, ID generation becomes a design problem of its own.

## What we want from IDs

- **Unique** across the whole system, without coordination on every ID.
- **Available**: generating an ID never waits for a central service that might be down.
- Often **roughly sortable by time**: newest-first queries, efficient B-tree inserts, natural pagination.
- **Compact**: 64 bits fit in a `bigint` and in caches; 128 bits are fine but larger.
- Sometimes **opaque**: not revealing how many orders you have, not guessable.

## Options

| Approach | How | Pros | Cons |
| --- | --- | --- | --- |
| DB auto-increment | one sequence | simple, compact, ordered | central bottleneck/SPOF, leaks volume, guessable |
| Multi-master increments | server k of N issues k, k+N, k+2N… | no coordination | hard to add servers; ordering only per server |
| Ticket server / block allocation | a service hands out ranges (1–1000, 1001–2000) that servers use locally | few round trips, compact | the allocator must be highly available; gaps |
| UUIDv4 | 122 random bits | no coordination at all, unguessable | 128 bits, random order hurts B-tree indexes, not time-sortable |
| UUIDv7 / ULID | 48-bit millisecond timestamp + random bits | no coordination, time-sortable, standard (RFC 9562) | 128 bits |
| Snowflake | 64 bits: timestamp + machine id + sequence | compact, time-sortable, very fast | needs unique machine ids and sane clocks |

## Snowflake layout

```text
| 1 bit sign | 41 bits ms since custom epoch | 10 bits machine id | 12 bits sequence |
```

- 41 bits of milliseconds ≈ 69 years from the chosen epoch.
- 10 bits → 1,024 generators (often split into datacentre + worker).
- 12 bits → 4,096 IDs per millisecond per generator (~4 million per second).
- Within the same millisecond the sequence increments; when it overflows, wait for the next millisecond.
- If the clock moves **backwards** (NTP correction), refuse to generate (or wait) to avoid duplicates.
- Machine ids are assigned at startup from a coordination service (etcd/ZooKeeper lease) or configuration.

IDs are sortable by time across machines (to the millisecond; ties are unordered), and the timestamp can be extracted from the ID for debugging or partitioning.

Variants: Instagram embedded the logical shard id in the ID (so the ID tells you where the row lives); Sonyflake uses 10 ms ticks for a longer lifespan; Discord, X/Twitter and Mastodon use Snowflake-style IDs.

## Sortability and index locality

Random keys (UUIDv4) insert into random places of a B-tree, causing page splits and cache misses; time-ordered keys (Snowflake, UUIDv7, ULID) append at the right edge, much like auto-increment. For LSM-based or hash-partitioned stores, on the other hand, monotonically increasing keys can create a **hot partition** if the store range-partitions by key, so check how your database distributes keys.

## Public versus internal IDs

Internally use compact, sortable IDs; externally you may expose them encoded (base62) or use separate random public IDs to avoid enumeration and leaking business volume. Never rely on ID secrecy for authorisation: always check access.

## Short codes

For URL shorteners and invite codes you need short, human-friendly strings: encode a numeric ID in **base62** (`[0-9a-zA-Z]`): 7 characters give 62⁷ ≈ 3.5 trillion codes. The URL shortener case study compares counters, hashes and pre-generated keys.

## Interview phrasing

"Message IDs are Snowflake-style 64-bit integers generated in each chat server, with worker ids leased from etcd. They're unique without coordination, sort by time so we can paginate a conversation by ID, and fit in a bigint clustering key."
