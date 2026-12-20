Build the cache that sits in front of the user service: an **LRU cache with per-entry TTL**. `createCache(capacity)` returns an object with three methods. Time is passed in explicitly as `now` (seconds), so the program is deterministic.

- `get(key, now)`: if the key is present and not expired (`expiresAt > now`), mark it as **most recently used** and return its value (a hit). Otherwise return `undefined` (a miss); an expired entry is removed.
- `set(key, value, ttl, now)`: store the value with `expiresAt = now + ttl` as the most recently used entry. If the key already exists, replace it (no eviction). If the key is new and the cache is full, evict one entry first and **return its key** (otherwise return `null`):
  - if there are expired entries, evict the least recently used of **them**;
  - otherwise evict the least recently used entry.
- `stats()`: `hits=<n> misses=<n> hit ratio=<p>%`, where `p` is `hits / (hits + misses) × 100` rounded with `Math.round`.

Tip: a JavaScript `Map` keeps insertion order. Deleting a key and setting it again moves it to the end, so the first key is always the least recently used.

## Expected output

```text
set user:1
set user:2
set user:3
get user:1 -> Ann
set user:4 (evicted user:2)
get user:2 -> miss
get user:3 -> Cid
set user:5 (evicted user:3)
get user:4 -> Dan
get user:1 -> Ann
set user:1
get user:1 -> Ann B.
hits=5 misses=1 hit ratio=83%
```
