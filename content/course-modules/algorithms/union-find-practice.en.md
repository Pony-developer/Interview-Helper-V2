Make the union-find structure fast, then use it.

1. `Find(x)`: return the root of `x`'s tree **and compress the path**: after finding the root, walk from `x` again and point every element on the way directly at the root. Use loops, not recursion: the last test builds a chain of a million elements.
2. `Union(a, b)`: find both roots; if they're the same, return `false`. Otherwise hang the root of the **smaller** set under the root of the larger one (compare `size`), add the sizes, decrease `Count`, and return `true`. The starter always hangs `a` under `b`, which can build long chains.
3. `Redundant(n, edges)`: the first edge, in input order, whose two endpoints are already in the same set: adding it would close a cycle. Return `null` if there is none.

## Expected output

```text
6 True False 4
False True 5 5
1-3
1 1000000
```
