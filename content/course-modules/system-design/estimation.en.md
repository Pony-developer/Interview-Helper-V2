Back-of-the-envelope estimation is quick, rough arithmetic that tells you the order of magnitude of a problem. You aren't trying to be precise; you are trying to learn whether you need one server or a thousand, gigabytes or petabytes.

## Numbers worth memorising

**Powers of two and ten**

| Power | Exact | Approx | Name |
| --- | --- | --- | --- |
| 2^10 | 1,024 | 10^3 | thousand (KB) |
| 2^20 | 1,048,576 | 10^6 | million (MB) |
| 2^30 | | 10^9 | billion (GB) |
| 2^40 | | 10^12 | trillion (TB) |
| 2^50 | | 10^15 | quadrillion (PB) |

**Time**: a day has 86,400 seconds; round it to **10^5**. A month ≈ 2.5 million seconds; a year ≈ 30 million seconds.

**Latency (orders of magnitude)**

| Operation | Approx. time |
| --- | --- |
| L1 cache reference | ~1 ns |
| Main memory reference | ~100 ns |
| Compress 1 KB with a fast codec | ~2 µs |
| Read 1 MB sequentially from memory | ~10 µs |
| Random read from an NVMe SSD | ~20–100 µs |
| Round trip within a datacentre | ~0.5 ms |
| Read 1 MB sequentially from SSD | ~0.2–1 ms |
| Disk (HDD) seek | ~5–10 ms |
| Round trip Europe ↔ US | ~80–150 ms |

Lessons: memory is far faster than disk, sequential access beats random, and crossing an ocean costs more than almost anything inside a datacentre.

**Rough capacities of one machine** (a modern server, a good starting assumption)

| Component | Ballpark |
| --- | --- |
| Web/app server, simple requests | 1k–10k requests/s |
| Relational database, simple indexed queries | 5k–20k queries/s, writes fewer |
| Redis / Memcached | ~100k+ ops/s per node |
| Kafka partition | tens of MB/s |
| 1 Gbit/s network | ~125 MB/s |

## The method

1. **Users → requests.** DAU × actions per user per day = requests per day.
2. **Requests → QPS.** Divide by 10^5 (seconds per day). Multiply by a **peak factor** (2–5×) for the busiest hour.
3. **Size → storage.** New items per day × size per item × retention × replication.
4. **Bandwidth.** QPS × response size for egress; writes × size for ingress.
5. **Servers.** Peak QPS ÷ capacity per server, plus headroom (aim for ~50–70% utilisation).
6. **Memory for caching.** Apply the 80/20 rule: caching the hottest 20% of daily reads often serves most traffic.

## A worked example: a photo-sharing app

Assumptions: 20M daily active users, each views 50 photos and uploads 2 a day; a photo is 300 KB; keep 5 years; 3 replicas.

- Reads: 20M × 50 = 10^9 per day → 10^9 / 10^5 ≈ **10,000 QPS** average, ~30,000 at peak.
- Writes: 20M × 2 = 4 × 10^7 per day → **~400 QPS**.
- Read/write ratio: 25:1 → read-heavy, caching and a CDN matter.
- New storage: 4 × 10^7 × 300 KB = 12 TB per day.
- 5 years: 12 TB × 365 × 5 ≈ 22 PB, × 3 replicas ≈ **66 PB** → object storage, not a database.
- Egress at peak: 30,000 × 300 KB = 9 GB/s → you need a CDN.
- Metadata: 4 × 10^7 rows a day × 500 bytes = 20 GB a day, ~36 TB in 5 years → a sharded database.

In two minutes the numbers told you the shape of the design: object storage + CDN for bytes, a sharded metadata store, a cache for hot reads.

## Tips

- **Say assumptions out loud** and write them down.
- **Round to powers of ten.** 86,400 → 10^5; 3.7 → 4. Precision is not the goal.
- **Label units** at every step: mixing KB/s and Mbit/s is the classic mistake (1 byte = 8 bits).
- **Sanity-check** against the numbers above: "10,000 QPS is a handful of app servers, fine."
- **Stop when the number has answered the question.** Estimation is a tool for decisions, not a separate exam.
