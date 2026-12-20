A web crawler downloads pages, extracts links, and repeats, to feed a search index, an archive, or a data pipeline. The interesting parts are scale (billions of pages), politeness to websites, deduplication, and robustness against a hostile, messy web.

## 1. Requirements

**Functional**: start from seed URLs; fetch HTML pages; extract and enqueue links; store page content for indexing; recrawl pages periodically (news often, static pages rarely).

**Non-functional**: scale to ~1 B pages per month; **polite** (respect `robots.txt`, limit request rate per host); robust (timeouts, malformed HTML, crawler traps); extensible (other content types later); avoid duplicates.

## 2. Estimates

- 1 B pages/month ≈ 400 pages/s average, ~1,000/s peak.
- 100 KB per page → 100 TB/month of raw content (compress, store in object storage).
- URL frontier: billions of URLs; seen-URL set of similar size.

## 3. High-level design

```text
Seed URLs ─► URL Frontier (prioritised, per-host queues)
               │
               ▼
          Fetcher workers ─► DNS resolver (cached) ─► HTTP fetch (robots.txt cached per host)
               │
               ▼
          Content store (object storage) + metadata DB
               │
               ▼
          Parser/extractor ─► content dedup (fingerprints) ─► link extractor ─► URL normaliser + filters
               │                                                                  │
               └─► indexing pipeline (Kafka)                     seen-URL check ◄─┘ ─► back to Frontier
```

## 4. The URL frontier

The heart of the crawler. It must handle **priority** and **politeness** at once:

- **Front queues by priority**: a prioritiser assigns each URL a priority (PageRank-like importance, update frequency, freshness need) and puts it in one of several priority queues.
- **Back queues per host**: each host maps to exactly one back queue, consumed by one worker at a time, with a minimum delay between requests to the same host (e.g. one request per second or what `robots.txt` crawl-delay says). A heap of "next allowed fetch time" per host picks the next queue.
- The frontier is too big for memory: keep queue heads in memory, the rest on disk / in a distributed store (Kafka topics, RocksDB, a database), partitioned by host hash across crawler nodes so each host is owned by one node.

## 5. Deduplication

- **URL normalisation**: lowercase scheme and host, remove default ports, fragments (`#…`), sort or strip tracking query parameters, resolve relative links.
- **Seen URLs**: a distributed set of URL hashes; a **Bloom filter** in front makes the common "already seen" check cheap (a false positive just skips a page, acceptable).
- **Duplicate content**: the same content under many URLs (mirrors, session IDs). Store a content fingerprint (hash) to skip exact duplicates and **SimHash/MinHash** for near-duplicates.

## 6. Robustness

- **Timeouts** and size limits per fetch; don't follow infinite redirects.
- **Crawler traps**: infinite calendars, session IDs in URLs, endlessly deep paths. Limit URL length, depth per host, pages per host; detect repeating patterns.
- **robots.txt**: fetch and cache per host (refresh daily); obey `Disallow` and crawl-delay.
- **DNS**: a local caching resolver; DNS lookups are a surprising bottleneck.
- Handle errors per host: back off from hosts that return errors or 429.
- Security: never execute fetched content on the crawler hosts; render JavaScript in sandboxed headless browsers only when needed (expensive).

## 7. Recrawling and freshness

Estimate each page's change rate from history; recrawl frequently changing pages more often (news front pages every few minutes, archives monthly). Use conditional requests (`If-Modified-Since`, ETags) to save bandwidth. Sitemaps help discovery.

## 8. Scaling

- Partition the frontier and fetchers by host hash across many nodes; each node owns a set of hosts (simplifies politeness).
- Fetchers are I/O-bound: use asynchronous I/O with thousands of concurrent connections per node.
- Geographically distribute fetchers to be close to websites.
- Store pages in object storage; send "page fetched" events to Kafka for indexing, link analysis and analytics.

## 9. Wrap up

Key trade-offs: freshness versus coverage (crawl budget), politeness versus speed, exact versus probabilistic dedup. Metrics: pages/s, error rates by type, frontier size, duplicate rate, average staleness of important pages.
