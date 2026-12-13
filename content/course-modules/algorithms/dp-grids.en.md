On a grid, the state is a cell `(r, c)`, and the transition looks at the cells you could have come from.

## Counting paths

Moving only right or down, the paths into `(r, c)` come from above or from the left:

```csharp
dp[0, 0] = 1;
for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
    {
        if (grid[r][c] == '#') { dp[r, c] = 0; continue; }       // a wall: no paths through it
        if (r == 0 && c == 0) continue;
        dp[r, c] = (r > 0 ? dp[r - 1, c] : 0) + (c > 0 ? dp[r, c - 1] : 0);
    }
```

O(rows · cols). Without walls the answer is the binomial coefficient C(rows + cols − 2, rows − 1), which grows fast: use `long` (or a modulus).

## Cheapest path

Replace the sum with a minimum and add the cell's own cost: `dp[r, c] = cost[r, c] + min(dp[r − 1, c], dp[r, c − 1])`. To **print the path**, start at the end and repeatedly step to the neighbour (up or left) that the minimum came from.

**Memory:** each row only needs the row above, so one array of `cols` values is enough: `dp[c] = cost + Math.Min(dp[c], dp[c − 1])`, where `dp[c]` still holds the row above and `dp[c − 1]` is already the current row.

## Variations

| Problem | Transition |
| --- | --- |
| unique paths with obstacles | sum of top and left, 0 on obstacles |
| minimum path sum | cost + min(top, left) |
| triangle (top to bottom, adjacent numbers) | bottom-up: `dp[c] = t[r][c] + min(dp[c], dp[c + 1])` |
| maximal square of 1s | `1 + min(top, left, top-left)` (the side of the largest square ending here) |
| dungeon game (minimum starting health) | fill **backwards** from the princess: `max(1, min(right, down) − cell)` |
| cherry pickup / two walkers | the state becomes (step, row of walker 1, row of walker 2) |
| falling path sum | `cost + min(three cells above)` |

## The maximal square trick

`dp[r, c]` = the side of the largest all-1 square whose **bottom-right corner** is `(r, c)`. Such a square of side k needs squares of side k − 1 ending at the cell above, to the left and diagonally above-left; the smallest of the three limits it:

```text
dp[r, c] = 1 + min(dp[r − 1, c], dp[r, c − 1], dp[r − 1, c − 1])     if grid[r][c] == '1'
```

The answer is the largest side, squared. O(rows · cols) instead of checking every square.

## When moves go in all four directions

DP needs an order in which every state is computed after the states it depends on. With moves in all four directions there can be cycles, so there's no such order: the problem becomes a **graph** problem (BFS or Dijkstra). The exception is a grid where values strictly increase along the path ("the longest increasing path in a matrix"): then memoized DFS works because the path can't loop.
