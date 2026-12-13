A "design a class" round: small data-structure design problems where the interviewer wants the right structure and its costs.

1. `TimeMap`: a key-value store with history. `Set(key, value, timestamp)` adds a version (timestamps for a key always increase, so each key's list stays sorted). `Get(key, timestamp)` returns the value of the latest version with a timestamp `<= timestamp`, or `null`. The starter's `Get` scans the whole list: O(n). Binary search for the first version with a timestamp greater than the given one; the answer is the version just before it. The last test makes 200 000 versions and 200 000 lookups.
2. `HitCounter`: `Hit(timestamp)` records a hit; `Hits(timestamp)` returns how many hits happened in the last 300 seconds, i.e. with a timestamp `> timestamp − 300`. Timestamps never decrease, so keep them in a `Queue<int>` and drop the old ones from the front when asked.

## Expected output

```text
|100|120|90|90||
6 5 4 1 0
1288888
```
