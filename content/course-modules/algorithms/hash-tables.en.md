A hash table maps keys to values with **O(1) average** lookups, inserts and deletes. It's the most useful structure in interviews: "use a hash map" is the answer to a surprising number of problems.

## The idea

1. Keep an array of **buckets**.
2. A **hash function** turns a key into an integer: `"apple".GetHashCode()` → `1785412937`.
3. The bucket index is `hash % buckets.Length` (after clearing the sign bit).
4. Store the entry in that bucket; to find a key, compute the same index and look only there.

```text
buckets:  [0] → ("pear", 5)
          [1] → (empty)
          [2] → ("apple", 3) → ("plum", 8)      ← two keys in one bucket: a collision
          [3] → ("kiwi", 1)
```

## Collisions

Different keys can land in the same bucket. Two classic ways to handle it:

- **Separate chaining**: each bucket is a small linked list of entries. Simple; deletes are easy. .NET's `Dictionary` uses chaining, with the "lists" stored as indexes in one array of entries rather than separate node objects.
- **Open addressing**: every entry lives directly in the array; on a collision, probe the next slots (`i + 1`, `i + 4`, …) until a free one. Cache-friendly, but deletion needs "tombstones". Python's `dict` and Java's `IdentityHashMap` use it.

## Load factor and resizing

The **load factor** is `entries / buckets`. As it grows, chains get longer and lookups slower. So when it passes a threshold (often 0.75, .NET grows when the entries array is full), the table **rehashes**: allocates about twice as many buckets and reinserts every entry, because each index depends on the bucket count. Rehashing is O(n) but happens rarely, so inserts stay **O(1) amortized**, the same argument as for `List<T>`.

## Why "average" O(1)

If the hash function spreads keys evenly, each bucket holds about `load factor` entries: a constant. But if **all** keys collide (a bad hash, or an attacker choosing keys), every lookup walks one long chain: O(n). Mitigations:

- good, randomised hash functions. .NET Core randomises `string.GetHashCode()` per process, so the same string has different hash codes in different runs. Never store or persist `GetHashCode()` values.
- Java 8 turns long chains into balanced trees: O(log n) worst case.

## Complexity

| Operation | Average | Worst |
| --- | --- | --- |
| insert / update | O(1) amortized | O(n) |
| lookup / contains | O(1) | O(n) |
| delete | O(1) | O(n) |
| iterate all | O(n + buckets) | |
| find min / max / k-th / range | O(n): no order! | |

That last row matters: a hash table has **no order**. If you need sorted keys, ranges or "the nearest key to x", use a balanced tree (`SortedDictionary`, `SortedSet`), at O(log n) per operation.

## Hashing beyond tables

The same idea is behind:

- `HashSet<T>`: a table of keys without values;
- checksums and caches (`ETag`), content-addressed storage (Git objects);
- **rolling hashes** for substring search (Rabin–Karp), covered in the strings module;
- **Bloom filters**: "definitely not present / maybe present" in very little memory;
- **consistent hashing** for spreading keys across servers in a distributed cache.
