Three grid DPs where you move only **right** or **down**.

1. `CountPaths(grid)`: the number of paths from the top-left to the bottom-right cell that avoid `#` cells. `dp[r, c]` = the paths from above + the paths from the left; a wall has 0; the start has 1 (unless it's a wall). A 17 × 17 empty grid has more than 600 million paths: use `long`.
2. `MinPathSum(cost)`: the smallest sum of the costs of the cells on a path. `dp[r, c]` = the cell's cost + the smaller of the cell above and the cell to the left. Then rebuild the path from the end: step **up** (`D`) when the cell above is at most the cell to the left (or you're in the first column), otherwise step left (`R`); collect the moves in reverse. Print them as two spaces, `moves: `, and the letters before returning the sum.
3. `LargestSquare(grid)`: the area of the largest square containing only `1`. `dp` holds the side of the largest square whose bottom-right corner is the cell: `1 + min(above, left, above-left)` for a `1` cell. An extra row and column of zeros avoid edge checks.

## Expected output

```text
6 2 0 1
601080390
  moves: RRDD
7
  moves: RRD
12
4 1 0 9
```
