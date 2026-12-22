Write four functions. For each, begin with the sentence "f(i) is…" and look at the last decision.

- `ways(n)`: in how many ways can you climb n steps, 1, 2 or **3** at a time?
- `coins(kinds, sum)`: the fewest coins for the sum, or `-1` if it's impossible.
- `robber(values)`: the largest sum of elements, no two of which are neighbours. (Choosing nothing gives 0.)
- `edits(a, b)`: the fewest insertions, deletions and replacements to turn the word a into b.

`ways(60)` must be fast: don't answer the same question twice.

## Expected output

```text
1 1 2 4 7
true
2 5 -1 0
12 10 0 0
2 3 0 3
```
