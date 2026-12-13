Two classic backtracking problems with **pruning**: neither of them ever builds an invalid partial answer.

1. `Place(row, n, cols, diag1, diag2)`: count the ways to place queens in rows `row..n−1`. If `row == n`, one solution is complete. Otherwise try every column `c` that is free: `cols[c]`, `diag1[row + c]` and `diag2[row − c + n]` must all be false. Mark the three, recurse into the next row, add up the counts, then clear the three marks. The program prints the counts for n = 1…10 (the famous 92 for n = 8 among them).
2. `BuildParentheses(n, open, close, current, result)`: when `current` has `2n` characters, record it. Add `(` if `open < n`; add `)` if `close < open`. After each recursive call remove the last character (`current.Length--`). Trying `(` first produces the strings in lexicographic order.

## Expected output

```text
1 0 0 2 10 4 40 92 352 724
((())) (()()) (())() ()(()) ()()()
()
16796
```
