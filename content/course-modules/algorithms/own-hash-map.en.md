Build a hash table from scratch, the way `Dictionary<string, int>` works inside. It uses **separate chaining**: every bucket holds a linked list of `Entry` objects (`Key`, `Value`, `Next`).

`IndexOf(key, size)` is ready: it turns the key's hash code into a bucket index between `0` and `size − 1`.

Write:

- `Put(key, value)`: find the bucket; if the key is already in its chain, replace the value. Otherwise, if `Count + 1` would be more than **3/4 of the buckets**, call `Resize()` first (and recompute the index), then add a new entry at the head of the chain and increase `Count`.
- `TryGet(key, out value)`: walk the chain of the key's bucket. Set `value = 0` when the key is missing.
- `Remove(key)`: unlink the entry from its chain (mind the case when it's the first one) and decrease `Count`. Return whether something was removed.
- `Resize()`: allocate twice as many buckets and move **every** entry into its new bucket. The index depends on the bucket count, so entries can't stay where they were.

The table starts with 4 buckets; after 1 002 keys it should have 2 048.

## Expected output

```text
True 7
False 0
count=2
count=1002 buckets=2048
True 998001
True False False
True count=1000
332583500
```
