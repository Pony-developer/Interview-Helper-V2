Implement a **segment tree** for the minimum of any range, with point updates. Nodes live in an array: the root is `tree[1]` and covers `[0, n − 1]`; the children of node `i` are `2i` (the left half `[lo, mid]`) and `2i + 1` (the right half `[mid + 1, hi]`), where `mid = (lo + hi) / 2`.

1. `Build(a, node, lo, hi)`: a leaf (`lo == hi`) stores `a[lo]`; otherwise build both children and store the smaller of their values.
2. `Update(node, lo, hi, index, value)`: go down to the leaf of `index` (left if `index <= mid`), set it, and recompute the minimum of every node on the way back up.
3. `Min(node, lo, hi, from, to)`: if the node's range doesn't overlap `[from, to]`, return `int.MaxValue`; if it lies fully inside, return `tree[node]`; otherwise return the smaller of the answers of both children.

The program checks 2 000 random queries (with updates in between) against a brute-force scan.

## Expected output

```text
1 3 4 6
3 5 4
mismatches: 0
```
