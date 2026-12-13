A **binary search tree** (BST) keeps the binary search idea alive while you insert and delete: for every node, everything in its **left** subtree is smaller and everything in its **right** subtree is larger.

```text
        50
      /    \
    30      70
   /  \    /  \
  20  40  60  80
```

## Search, insert, min, max

Each step goes left or right, so the cost is the **height** h: O(log n) when balanced, O(n) when degenerate.

```csharp
static bool Contains(TreeNode node, int value)
{
    while (node != null)
    {
        if (value == node.Value) return true;
        node = value < node.Value ? node.Left : node.Right;
    }
    return false;
}

static TreeNode Insert(TreeNode node, int value)
{
    if (node == null) return new TreeNode(value);          // found the empty spot
    if (value < node.Value) node.Left = Insert(node.Left, value);
    else if (value > node.Value) node.Right = Insert(node.Right, value);
    return node;                                            // duplicates are ignored
}
```

The minimum is the leftmost node, the maximum the rightmost one. An **inorder** traversal visits the values in sorted order, so "the k-th smallest" is the k-th node of an inorder walk.

## Delete: three cases

1. **A leaf:** just remove it.
2. **One child:** replace the node by that child.
3. **Two children:** copy the **in-order successor** (the minimum of the right subtree) into the node, then delete the successor from the right subtree. The successor has no left child, so that deletion is case 1 or 2.

```csharp
if (node.Left == null) return node.Right;
if (node.Right == null) return node.Left;
var successor = node.Right;
while (successor.Left != null) successor = successor.Left;
node.Value = successor.Value;
node.Right = Delete(node.Right, successor.Value);
```

## Queries that a hash table can't answer

| Query | How | Cost |
| --- | --- | --- |
| floor(x): the largest value ≤ x | go down; when going right, remember the node | O(h) |
| ceiling(x): the smallest value ≥ x | symmetric | O(h) |
| all values in [lo, hi] | inorder, skipping subtrees outside the range | O(h + k) |
| the k-th smallest | inorder, or store subtree sizes in nodes for O(h) | O(h + k) |
| rank of x (how many are smaller) | subtree sizes | O(h) |
| successor / predecessor | the next / previous in inorder | O(h) |

That's the reason to use a tree over a hash table: **order**.

## Validating a BST

A classic trap: checking only `left < node < right` at each node accepts this invalid tree, where 3 is in the right subtree of 5:

```text
    5
   / \
  4   6
     / \
    3   7
```

Correct approaches:

- pass down the allowed range: the left subtree gets `(min, node.Value)`, the right gets `(node.Value, max)`. Use `long` bounds so `int.MinValue` and `int.MaxValue` values work;
- or do an inorder walk and check that every value is greater than the previous one.

## The weakness: shape depends on insertion order

Insert sorted data (1, 2, 3, …) and every node becomes the right child of the previous one: a linked list, height n, everything O(n). Random insertion order gives an expected height of about 2.99 · log₂ n, but you can't rely on input being random. Balanced trees (next lecture) fix the height at O(log n) whatever the order.
