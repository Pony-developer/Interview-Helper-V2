Dynamic programming on binary trees: each node combines the answers of its children (post-order).

1. `RobTree(root)`: houses form a binary tree; robbing a house and its direct parent together sets off the alarm. Write a helper that returns two numbers for a subtree: the best total if its root **is** robbed (then neither child may be) and the best if it **isn't** (then each child takes its better option). The answer is the larger of the two at the root; an empty tree gives 0.
2. `MaxPathSum(root)`: the largest sum of a path between any two nodes (at least one node; values may be negative). A helper returns the best sum of a path going **down** from a node: its value plus the better child's gain, where a negative gain counts as 0. At every node, `value + leftGain + rightGain` is the best path that bends there: keep the maximum in a `ref` variable, starting from `int.MinValue`.

## Expected output

```text
7 9 0
6 42 -3 2
48
```
