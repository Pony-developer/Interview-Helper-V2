Write four reusable, generic helpers. The signatures are given; keep them, they are what makes the call sites type-safe.

- `groupBy(items, keyOf)`: an object where each key returned by `keyOf` holds the items with that key, in their original order;
- `pluck(items, key)`: the values of one property of every item;
- `maxBy(items, score)`: the item with the highest score (the first one on a tie), or `undefined` for an empty list;
- `LruCache<K, V>`: a cache of at most `capacity` entries. `get` returns the value and marks the key as recently used; `set` stores (or replaces) a value, marks it as recently used and, when the cache is over capacity, removes the **least recently used** key. `set` returns `this`, so calls can be chained. Hint: a `Map` remembers the order of insertion.

## Expected output

```text
[ 'won', 'lead', 'lost' ] [ 1, 4, 5 ]
{ '3': [ 'fig' ], '4': [ 'kiwi', 'plum', 'pear' ] }
[ 'Ann', 'Bob', 'Ann', 'Eve', 'Bob' ]
4 undefined
[ 'a', 'c' ] undefined 3
[ 'c', 'a' ] 10
```
