Five recursive questions about a tree. Each must visit every node **once**: O(n).

1. `MaxDepth(node)`: the number of nodes on the longest root-to-leaf path; an empty tree has depth 0.
2. `IsBalanced(root)`: do the heights of the left and right subtrees differ by at most 1 at **every** node? Write a helper that returns the height, or −1 as soon as some subtree is unbalanced, so heights are never recomputed.
3. `Diameter(root)`: the number of edges on the longest path between any two nodes. Compute heights; at every node, `leftHeight + rightHeight` is the longest path that bends there; keep the maximum (a `ref int best` parameter works).
4. `IsSymmetric(root)`: is the tree its own mirror image? Compare the left and right subtrees as a pair: the values match, the outer children mirror each other, and the inner children mirror each other.
5. `HasPathSum(node, target)`: does some root-to-**leaf** path add up to `target`? Subtract the node's value on the way down; at a leaf, compare.

## Expected output

```text
depth: 3 4 0
balanced: True False True
diameter: 3 4 0
symmetric: True False True
path sum: True True True False False
```
