Three binary searches built on the "first position where a condition becomes true" template. Each must be **O(log n)**.

1. `LowerBound(a, target)`: the first index whose value is `>= target`, or `a.Length`. Keep the answer inside `[lo, hi]` with `lo = 0, hi = a.Length`; while `lo < hi`, if `a[mid] < target` the answer is right of `mid` (`lo = mid + 1`), otherwise `mid` may be the answer (`hi = mid`).
2. `UpperBound(a, target)`: the first index whose value is `> target`. The same code with one character changed.

The program uses them together to count occurrences and print the range of each value.

3. `Sqrt(n)`: the integer square root without `Math.Sqrt`. Search for the first `r` with `r * r > n` and subtract one. Use `long` for `r * r`: for `n = int.MaxValue` the square of the middle overflows an `int`.

## Expected output

```text
2: first>=1 first>4 count=3 range=[1,3]
7: first>=5 first>7 count=2 range=[5,6]
6: first>=5 first>5 count=0 absent
0: first>=0 first>0 count=0 absent
10: first>=8 first>8 count=0 absent
9: first>=7 first>8 count=1 range=[7,7]
0 0
0 1 2 4 46339 46340
```
