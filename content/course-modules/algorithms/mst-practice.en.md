`ConnectAll(points)`: connecting two points costs their **Manhattan distance** `|x1 − x2| + |y1 − y2|`. Return the minimum total cost to connect all points, using **Kruskal's algorithm**:

1. Build every pair `{ cost, i, j }` with `i < j`.
2. Sort the pairs by cost; for equal costs, by `i`, then by `j`, so the output is always the same.
3. Go through them with the union-find helper `Find(parent, x)` (already written): if `i` and `j` have different roots, join them (`parent[rootI] = rootJ`), add the cost, and print the connection as two spaces, then `i-j cost <cost>`. Stop once `n − 1` connections are made.

A single point costs 0 and prints nothing.

## Expected output

```text
  1-3 cost 3
  0-1 cost 4
  3-4 cost 4
  1-2 cost 9
20
  1-2 cost 6
  0-1 cost 12
18
0
```
