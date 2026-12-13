Some structures rarely appear as coding tasks but come up in system design and "how would you…" questions. Know what they do and their trade-offs.

## Bloom filter

A bit array of m bits and k hash functions. To **add** an item, set the k bits its hashes point to. To **check** an item, look at those k bits: if any is 0, the item was **definitely never added**; if all are 1, it was **probably** added.

- No false negatives, some false positives; the rate depends on m, k and the number of items (about 1% with ~10 bits per item and k = 7).
- Tiny memory, O(k) per operation, **can't delete** (a counting Bloom filter can).
- Uses: "has this user seen this article?", avoiding disk reads for keys that don't exist (Cassandra, RocksDB, HBase), checking passwords against a breached list, CDN caches.

## Count-min sketch and HyperLogLog

- **Count-min sketch:** approximate frequencies of items in a stream with fixed memory ("the top searched terms today").
- **HyperLogLog:** approximately counts **distinct** items (unique visitors) using about 12 KB for billions of items with ~1% error. Redis has `PFADD` / `PFCOUNT`.

## Skip list

A sorted linked list with extra "express lanes": each node is promoted to the next level with probability ½. Search, insert and delete are O(log n) on average, with simple code and good concurrency. Redis sorted sets and Java's `ConcurrentSkipListMap` use them.

## LRU and LFU caches

A dictionary plus a doubly linked list (LRU, the linked lists module) or plus frequency buckets (LFU). The core of every in-memory cache.

## Consistent hashing

Put servers and keys on a hash **ring**; a key belongs to the next server clockwise. Adding or removing a server moves only about 1/n of the keys instead of nearly all. Virtual nodes even out the load. Distributed caches, sharded databases and load balancers use it.

## Interval trees and sweep lines

Store intervals so that "which intervals contain point x / overlap [a, b]?" is O(log n + answers). In interviews, a **sweep line** (sort the start and end events and walk them in order, keeping a counter or a set of active intervals) usually solves the same problems more simply: meeting rooms, the skyline, the maximum overlap.

## Suffix arrays and suffix automata

All suffixes of a string, sorted. They answer "does pattern p occur", "the longest repeated substring", "the number of distinct substrings" quickly. Heavy machinery, but worth naming for text-search questions.

## Summary table

| Need | Structure |
| --- | --- |
| membership with tiny memory, false positives OK | Bloom filter |
| approximate count of distinct items | HyperLogLog |
| approximate frequencies in a stream | count-min sketch |
| sorted map with good concurrency | skip list |
| distributing keys across changing servers | consistent hashing |
| overlapping intervals | sweep line, interval tree |
| many substring queries on one big text | suffix array |
