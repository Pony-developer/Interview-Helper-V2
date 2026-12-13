Write the four classic traversals. `Build(...)` makes a tree from a level-order array with `null` for missing children; the tree from the program is drawn in its comment.

1. `Preorder(node, output)`: recursively, node → left → right.
2. `InorderIterative(root)`: left → node → right, **without recursion**: push nodes while going left, pop one, visit it, then continue with its right child. The last test is a chain of 100 000 nodes that a recursive version might not survive.
3. `Postorder(node, output)`: recursively, left → right → node.
4. `Levels(root)`: breadth-first with a `Queue<TreeNode>`, one list per level. At the start of each level, `queue.Count` is the number of nodes on it.

## Expected output

```text
pre:  1 2 4 5 7 3 6
in:   4 2 7 5 1 3 6
post: 4 7 5 2 6 3 1
levels: 1 | 2 3 | 4 5 6 | 7
empty: 0 0
chain: 100000 first=100000 last=1
```
