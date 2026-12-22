Write three functions on a **sorted** array, all with the same invariant: *everything before `lo` is on the left side, everything from `hi` on is on the right side.*

- `lowerBound(a, x)`: the first index with `a[i] >= x`, or `a.length`.
- `upperBound(a, x)`: the first index with `a[i] > x`, or `a.length`.
- `count(a, x)`: how many times x occurs, using the two functions above.
- `firstTrue(n, test)`: the smallest i in 0…n−1 with `test(i)`, or n. `test` is false up to some point and true from there on. It mustn't be called more than about log₂(n) times: the last line prints the number of calls for a million candidates.

**Hint.** The first three are special cases of the fourth.

## Expected output

```text
1 0 4 6
4 0 6
3 1 0 0
45 10 0
123456 true
```
