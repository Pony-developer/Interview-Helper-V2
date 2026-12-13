Two grid problems: a grid is a graph whose vertices are cells and whose edges join cells that touch up, down, left or right. `Dr` and `Dc` hold the four directions.

1. `ShortestPath(maze)`: the fewest steps from `S` to `E`, walking through `.` cells (and `E`), never through `#`; −1 if `E` can't be reached. Use **BFS**: a queue of cells (encode a cell as `r * cols + c`) and a `dist` array where −1 means "not visited". Mark a cell when you **enqueue** it. The 300 × 300 test has 90 000 cells.
2. `CountIslands(map)`: the number of groups of `1` cells connected up, down, left or right. Scan every cell; each `1` you haven't seen yet starts a new island: count it and flood-fill the whole island (a stack or a queue) so its other cells are marked as seen.

## Expected output

```text
12
-1
1
598
1
3
8
0
```
