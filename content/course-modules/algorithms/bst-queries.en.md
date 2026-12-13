Four queries that use the BST order.

1. `IsValidBst(root)`: the starter only compares each node with its own children and accepts `[5,4,6,null,null,3,7]`, where 3 sits in the right subtree of 5. Pass down the allowed open range `(min, max)`: the left subtree gets `(min, node.Value)`, the right one `(node.Value, max)`. Use `long.MinValue` / `long.MaxValue` as the initial bounds, so the values `int.MinValue` and `int.MaxValue` are accepted. Duplicates are not allowed.
2. `KthSmallest(root, k)`: walk the tree in order with a stack and stop at the k-th visited node.
3. `Floor(node, x)`: the largest value `<= x`, or `null`. Go down from the root: if the node is smaller than `x`, it's a candidate and something bigger may be on the right; if it's bigger, go left.
4. `RangeSum(node, lo, hi)`: the sum of the values in `[lo, hi]`. If the node is below `lo`, its whole left subtree is too, so only look right (and symmetrically above `hi`).

## Expected output

```text
True False False
True True False
2 8 14
8 8 none 14 4
24 56 0
```
