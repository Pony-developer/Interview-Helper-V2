Use `Map` and `Set`.

1. `groupBy(items, fn)` returns a `Map` from a group key to an array of items, in order of appearance.
2. `common(a, b)` returns an array of values that are in both arrays, without repeats, in the order of `a`. Make it faster than checking each pair.

## Expected output

```text
drink tea+cocoa
food bun
Map(2) { false => [ 1, 3 ], true => [ 2, 4 ] }
[ 2, 3, NaN ]
```
