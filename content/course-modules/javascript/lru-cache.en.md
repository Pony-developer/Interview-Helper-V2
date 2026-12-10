A cache that only grows is a leak. Write the class `LRUCache(limit)`: when there is no room, it drops the entry that **hasn't been used** for the longest time.

- `get(key)` returns the value or `undefined`, and marks the entry as fresh;
- `set(key, value)` adds or updates, also making it fresh;
- `keys()` returns an array from the oldest to the freshest.

Both operations must be O(1). Hint: `Map` remembers the order of insertion.

## Expected output

```text
1
undefined [ 'a', 'c' ]
[ 'a', 'd' ] 10
[ 'a', 'u' ]
```
