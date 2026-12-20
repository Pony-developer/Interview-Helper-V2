At large scale, exact answers can be too expensive: storing every username to check availability, every visitor ID to count uniques, every URL to know if a crawler has seen it. Probabilistic data structures answer these questions approximately, with a known error, in a tiny fraction of the memory.

## Bloom filter: "have I seen this?"

A bit array of **m** bits and **k** hash functions.

- **Add**: compute k hash positions, set those bits to 1.
- **Query**: if any of the k bits is 0, the item is **definitely not** in the set; if all are 1, it's **probably** in the set.

No false negatives; false positives with probability ≈ `(1 − e^(−kn/m))^k` for n inserted items. The optimum is `k = (m/n) ln 2`; about **10 bits per item gives ~1%** false positives, regardless of item size. Standard filters can't delete (a counting Bloom filter or a cuckoo filter can).

In practice, k hash functions are derived from two: `h_i = h1 + i × h2 (mod m)` (double hashing).

Uses:

- LSM-tree databases skip SSTables that can't contain a key (Cassandra, RocksDB, HBase).
- Web crawlers: "have we queued this URL?" for billions of URLs.
- Username or coupon availability pre-checks before hitting the database.
- Cache penetration protection: reject keys that certainly don't exist.
- CDNs: cache an object only on its second request ("one-hit wonders" don't pollute the cache).
- Malicious URL lists distributed to browsers.

## HyperLogLog: "how many distinct?"

Estimates the number of distinct elements (cardinality) of a huge multiset using a few kilobytes.

Idea: hash each element; the more distinct elements you see, the more likely you've seen a hash with many leading zeros. HLL splits hashes into many registers (by the first bits), records the maximum leading-zero run per register, and combines them with a harmonic mean and corrections.

- **12 KB** gives ~0.81% standard error for cardinalities up to billions (Redis `PFADD`/`PFCOUNT`).
- **Mergeable**: union of per-hour or per-server sketches = sketch of the union, so you can count unique visitors per day from per-hour sketches, or across shards.

Uses: unique visitors, distinct search queries, unique IPs per minute (DDoS detection), distinct users per feature in analytics (BigQuery's `APPROX_COUNT_DISTINCT`).

## Count-min sketch: "how often?"

A 2D array of counters: d rows (one hash function each) × w columns.

- **Add x**: for each row, increment the counter at `hash_row(x)`.
- **Estimate count(x)**: the **minimum** of the d counters for x.

It **never underestimates**; it overestimates by at most `ε × total` with probability `1 − δ`, where `w = ⌈e/ε⌉` and `d = ⌈ln(1/δ)⌉`. Memory doesn't depend on the number of distinct items.

Uses: **heavy hitters / top-K** (combine with a min-heap of candidates): trending hashtags, most-viewed products, hot keys in a cache, top talkers in network traffic, rate limiting by approximate frequency.

## Other sketches worth naming

| Structure | Answers | Example use |
| --- | --- | --- |
| Cuckoo filter | membership with deletes | session revocation lists |
| t-digest / DDSketch | quantiles (p50, p99) of streams, mergeable | latency percentiles across servers |
| MinHash / LSH | similarity of sets | near-duplicate detection, plagiarism, recommendations |
| Reservoir sampling | a uniform random sample of a stream | sampling logs or traces |
| Skip list | ordered set with O(log n) operations | Redis sorted sets, memtables |
| Merkle tree | which parts of two datasets differ | anti-entropy repair in Cassandra, Git, blockchains, file sync |

## How to use them in an interview

Name the structure, the question it answers, its error guarantee and why exactness isn't needed:

"To show approximate unique viewers per video, each region keeps an HLL per video per hour in Redis (12 KB each); the API merges the hourly sketches for the requested range. 1% error is invisible on a counter, and we avoid storing billions of (video, user) pairs."
