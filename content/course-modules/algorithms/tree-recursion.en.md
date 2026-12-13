Almost every binary tree problem has a short recursive solution of the same shape:

```csharp
static Result Solve(TreeNode node)
{
    if (node == null) return /* the answer for an empty tree */;
    var left = Solve(node.Left);
    var right = Solve(node.Right);
    return /* combine left, right and node */;
}
```

The questions to answer: **what does the function return for a subtree**, and **what is the answer for `null`**?

## Returning a value up (postorder)

```csharp
static int MaxDepth(TreeNode n) => n == null ? 0 : 1 + Math.Max(MaxDepth(n.Left), MaxDepth(n.Right));
static int Size(TreeNode n)     => n == null ? 0 : 1 + Size(n.Left) + Size(n.Right);
static int Sum(TreeNode n)      => n == null ? 0 : n.Value + Sum(n.Left) + Sum(n.Right);
static TreeNode Invert(TreeNode n)
{
    if (n == null) return null;
    var left = Invert(n.Left);
    n.Left = Invert(n.Right);
    n.Right = left;
    return n;
}
```

## When the answer isn't what you return

**Diameter** (the longest path between any two nodes, in edges): the path through a node is `height(left) + height(right)`, but what the parent needs from the child is the **height**. So return the height and update the answer on the side:

```csharp
static int Height(TreeNode node, ref int best)
{
    if (node == null) return 0;
    int l = Height(node.Left, ref best), r = Height(node.Right, ref best);
    best = Math.Max(best, l + r);
    return 1 + Math.Max(l, r);
}
```

The same trick solves the **maximum path sum** (with negative values: clamp a child's contribution at 0), the **longest path with equal values**, and "the number of good nodes".

## Combining two answers in one pass

**Is the tree balanced?** The naive version calls `Height` at every node: O(n²) on a chain. Instead, return the height, or −1 to mean "not balanced", and stop early:

```csharp
static int CheckedHeight(TreeNode n)
{
    if (n == null) return 0;
    int l = CheckedHeight(n.Left);  if (l < 0) return -1;
    int r = CheckedHeight(n.Right); if (r < 0 || Math.Abs(l - r) > 1) return -1;
    return 1 + Math.Max(l, r);
}
```

## Passing information down (preorder)

**Path sum:** subtract the node's value on the way down; at a leaf, check if the rest is zero. **Validate a BST:** pass the allowed `(min, max)` range down. **Print all root-to-leaf paths:** pass the path and backtrack.

## Two trees at once

**Same tree / symmetric tree / subtree:** recurse on pairs of nodes.

```csharp
static bool Mirror(TreeNode a, TreeNode b)
{
    if (a == null || b == null) return a == b;      // both empty: true; one empty: false
    return a.Value == b.Value && Mirror(a.Left, b.Right) && Mirror(a.Right, b.Left);
}
```

## Lowest common ancestor

The LCA of p and q is the deepest node that has both below it (or is one of them):

```csharp
static TreeNode Lca(TreeNode node, int p, int q)
{
    if (node == null || node.Value == p || node.Value == q) return node;
    var left = Lca(node.Left, p, q);
    var right = Lca(node.Right, p, q);
    if (left != null && right != null) return node;   // one on each side: this is the split point
    return left ?? right;                              // both on one side, pass it up
}
```

O(n), one pass. In a BST it's simpler: walk down from the root; the first node whose value lies between p and q is the LCA (O(h)).

## Serialization

To save a tree and rebuild the **same shape**, preorder alone isn't enough: `1,2,3` could be several trees. Write a marker for every missing child: `1,2,#,#,3,4,#,#,5,#,#`. Reading it back is the same preorder recursion: read a token; `#` means null; otherwise create the node and read its left and right subtrees.
