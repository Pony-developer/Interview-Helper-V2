Search autocomplete (typeahead) suggests popular queries as the user types. It's a lesson in precomputation: the read path must be extremely fast, so almost all work happens offline.

## 1. Requirements

**Functional**: as the user types a prefix, return the top 5–10 suggestions ranked by popularity (optionally personalised, localised, trending); suggestions update as query popularity changes (hourly or daily is fine; trending within minutes is a bonus).

**Non-functional**: p99 latency ≈ 50–100 ms end to end (one request per keystroke, after debouncing); very high QPS; highly available; filtering of offensive or unsafe suggestions.

## 2. Estimates

- 100 M DAU × 10 searches × ~6 keystrokes (with debouncing) → 6 B suggestion requests/day ≈ 70 k/s, ~200 k/s peak.
- Distinct queries worth suggesting: tens to hundreds of millions; prefixes up to ~50 characters.

## 3. API

```text
GET /v1/suggest?q=sys&locale=en-US&limit=8
→ { "suggestions": ["system design", "systemd", "system of a down", …] }
```

## 4. Data structure: a trie with cached top-k

A **trie** (prefix tree) has one node per character. Finding all completions of a prefix and sorting them on each request is too slow for popular short prefixes ("s" has millions of completions). So each node stores its **precomputed top-k** completions:

```text
root → s → y → s  [system design(120), systemd(70), system of a down(40)]
```

A lookup is O(length of prefix) and returns a ready list. Updating a term's count means updating the top-k list of every node on its path; with k ≈ 10 that's cheap.

Memory: millions of terms × average length × node overhead + k entries per node; typically tens of GB. Shard the trie by prefix range (`a–f`, `g–m`…, with hot prefixes split further) and replicate each shard; or store `prefix → top-k` directly in a key-value store (Redis, Cassandra), which is the trie flattened.

## 5. Building the data (offline)

```text
Search logs ─► Kafka ─► aggregation (Spark/Flink): count queries per window, decay old counts,
                         filter (blocklist, low counts, PII)
           ─► build tries / prefix → top-k tables ─► snapshot to object storage ─► load into serving nodes
```

- Rebuild daily or hourly; serving nodes load the new snapshot and swap atomically.
- **Trending**: a stream job counts the last hour's queries and merges a small "trending" layer into results.
- **Time decay**: weight recent searches more (exponential decay) so stale queries fade.

## 6. Serving

```text
Browser (debounce ~100 ms, local cache of recent prefixes)
 ─► CDN / edge cache (popular prefixes, TTL minutes)
 ─► Suggest service (stateless) ─► trie shards in memory (or prefix KV store)
```

- Popular short prefixes are the same for everyone: cache them at the edge.
- The client caches responses and can filter locally ("sys" results contain all "syst" candidates' heads).
- Personalisation: merge the global top-k with the user's recent searches on the client or in the service (small per-user list).

## 7. Deep dives

- **Filtering**: a blocklist applied at build time and a fast check at serve time for emergencies (a newly offensive term can be suppressed in minutes).
- **Multiple languages and locales**: separate tries per locale; Unicode normalisation; transliteration.
- **Typos**: fuzzy matching is expensive for typeahead; precompute common misspellings or fall back to full search.
- **Spelling of the prefix boundaries**: tokenise multi-word queries; suggest completions of the last word in context.

## 8. Wrap up

The core trade-off: **precompute** (fast reads, some staleness) over computing per request. Metrics: suggestion latency, cache hit ratio at the edge, suggestion click-through rate, freshness of the trie (age of the snapshot).
