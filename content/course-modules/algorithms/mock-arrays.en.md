A mock interview round with three warm-up problems that interviewers love. Before coding each one, say your plan and its complexity out loud.

1. `ProductExceptSelf(a)`: `result[i]` is the product of all elements except `a[i]`, in O(n) and **without division** (zeros would break it anyway). First pass, left to right: `result[i]` = the product of everything before `i`. Second pass, right to left: multiply `result[i]` by the product of everything after `i`, kept in one variable. Use `long`.
2. `Spiral(m)`: the elements in clockwise spiral order. Keep four boundaries (`top`, `bottom`, `left`, `right`); walk the top row, the right column, the bottom row (if a row is left), the left column (if a column is left), shrinking the boundaries after each side. An empty matrix gives an empty list.
3. `Rotate(m)`: rotate a square matrix 90° clockwise **in place**: transpose it (swap `m[i][j]` with `m[j][i]` above the diagonal), then reverse every row.

## Expected output

```text
24 12 8 6 | 0 0 9 0 0 | 0 0 0
1 2 3 6 9 8 7 4 5
1 2 3 4 8 12 11 10 9 5 6 7
1 2 3 | 0
7 4 1 / 8 5 2 / 9 6 3
15 13 2 5 / 14 3 4 1 / 12 6 8 9 / 16 7 10 11
```
