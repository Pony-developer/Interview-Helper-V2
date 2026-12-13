## Depth-first: three orders

Visit the node, its left subtree and its right subtree, in some order:

| Order | Sequence | Typical use |
| --- | --- | --- |
| **preorder** | node, left, right | copy or serialize a tree, print a folder structure |
| **inorder** | left, node, right | a BST in sorted order |
| **postorder** | left, right, node | delete a tree, compute sizes and heights (children first) |

```csharp
static void Inorder(TreeNode node, List<int> output)
{
    if (node == null) return;
    Inorder(node.Left, output);
    output.Add(node.Value);
    Inorder(node.Right, output);
}
```

```text
      1
     / \        preorder:  1 2 4 5 3
    2   3       inorder:   4 2 5 1 3
   / \          postorder: 4 5 2 3 1
  4   5         levels:    1 | 2 3 | 4 5
```

Time O(n), extra memory O(h) for the recursion, where h is the height.

## Iterative depth-first

Recursion depth equals the tree height: a 100 000-node degenerate tree overflows the stack. With an explicit `Stack<T>`:

```csharp
// Inorder: go left as far as possible, then visit, then turn right
var stack = new Stack<TreeNode>();
var node = root;
while (node != null || stack.Count > 0)
{
    while (node != null) { stack.Push(node); node = node.Left; }
    node = stack.Pop();
    Visit(node);
    node = node.Right;
}
```

Preorder is even simpler: pop, visit, push the right child, then the left one. Postorder can be done as "preorder with left and right swapped, then reversed".

## Breadth-first (level order)

Visit the tree level by level with a **queue**. To know where one level ends, take the queue's size at the start of each level:

```csharp
var queue = new Queue<TreeNode>();
queue.Enqueue(root);
while (queue.Count > 0)
{
    int size = queue.Count;                 // the nodes of this level
    for (int i = 0; i < size; i++)
    {
        var n = queue.Dequeue();
        Visit(n);
        if (n.Left != null) queue.Enqueue(n.Left);
        if (n.Right != null) queue.Enqueue(n.Right);
    }
    // a level is complete here
}
```

Level order answers: the **minimum depth** (the first leaf you meet), the **right side view** (the last node of each level), **zigzag** order (reverse every second level), the **average** per level, connecting nodes on the same level.

## Which traversal for which question

- Needs information from the **children** before deciding about the node (height, size, balance, diameter, sums)? **Postorder.**
- Passes information **down** from the parent (the depth, the path so far, the allowed value range)? **Preorder** with parameters.
- Needs **sorted** order from a BST? **Inorder.**
- Talks about **levels**, "nearest", "minimum depth", "view from the side"? **Breadth-first.**

## Morris traversal (bonus)

Inorder with O(1) extra memory: temporarily point the rightmost node of each left subtree back to the current node, use it as a "return address", then remove the link. Elegant, rarely needed, a nice thing to mention if asked "can you do it without a stack?".
