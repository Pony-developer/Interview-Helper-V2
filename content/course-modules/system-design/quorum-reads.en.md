Model a leaderless (Dynamo-style) store with N replicas. A write reaches only the replicas listed in `targets` (the others are down or slow); a read asks only the replicas in `from`.

`createStore(n)` returns:

- `write(key, value, targets)`: the coordinator gives the write the next **version** for that key (1, 2, 3…, counted per key, whether or not the write reaches every replica) and stores `{ value, version }` on each replica in `targets`.
- `read(key, from)`: collect the entries of the replicas in `from` and return the one with the **highest version** as `<value> v<version>`. If some of those replicas have no entry or an older version, **read repair** them (store the newest entry on them) and append ` (repaired r1, r2)` listing them in the order of `from`. If no replica has the key, return `not found`.
- `dump(key)`: `r0=<value>@<version> r1=… r2=…`, with `-` for a replica that has no entry.

Watch the third and fourth reads: with N = 3, a write to one replica (W = 1) and a read from two (R = 2) don't always overlap (W + R = N), so a read can miss the newest value.

## Expected output

```text
read r1,r2: milk,eggs v2 (repaired r2)
r0=milk,eggs@2 r1=milk,eggs@2 r2=milk,eggs@2
read r0,r1: milk,eggs v2
read r0,r2: bread v3 (repaired r0)
r0=bread@3 r1=milk,eggs@2 r2=bread@3
read r1: not found
```
