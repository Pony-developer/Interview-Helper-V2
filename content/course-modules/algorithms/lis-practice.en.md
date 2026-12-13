The longest strictly increasing subsequence (the elements keep their order but don't have to be adjacent).

1. `LisQuadratic(a)`: the O(n²) DP. `length[i]` is the length of the longest increasing subsequence **ending at `i`**: 1, or `length[j] + 1` for the best `j < i` with `a[j] < a[i]`. Remember that `j` in `prev[i]`. Then start from the index with the largest length (the first one, if there's a tie) and follow `prev` back to rebuild the subsequence; return it in order.
2. `LisLength(a)`: the same length in **O(n log n)**. Keep `tails`, where `tails[k]` is the smallest possible last element of an increasing subsequence of length `k + 1`. For each `x`, binary-search the first tail `≥ x`: replace it with `x`, or append `x` if there's none. The answer is `tails.Count`. The last test has 200 000 numbers.

## Expected output

```text
4: 2 5 7 101 | 4
4 4
1 1 0
294
```
