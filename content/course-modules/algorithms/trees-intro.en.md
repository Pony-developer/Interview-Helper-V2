A **tree** is a hierarchy: one **root**, and every other node has exactly one **parent**. Trees are everywhere: the file system, the DOM, JSON, an organisation chart, a Dataverse business unit hierarchy, the expression `2 + 3 * x` inside a compiler, the index of a database.

## Vocabulary

| Term | Meaning |
| --- | --- |
| root | the only node without a parent |
| leaf | a node without children |
| edge | a parent–child link; a tree with n nodes has n − 1 edges |
| depth of a node | edges from the root to it (the root has depth 0) |
| height of a tree | the largest depth of a leaf (some books count nodes instead) |
| subtree | a node with all its descendants |
| ancestor / descendant | above / below on the same root path |

## Binary trees

Every node has at most two children, `Left` and `Right`:

```csharp
class TreeNode
{
    public int Value;
    public TreeNode Left, Right;
    public TreeNode(int value) { Value = value; }
}
```

Shapes that come up:

- **Full:** every node has 0 or 2 children.
- **Complete:** every level is full except possibly the last, which is filled from the left. Heaps are complete trees, which is why they fit in an array.
- **Perfect:** all levels full: 2ʰ⁺¹ − 1 nodes for height h.
- **Balanced:** the heights of the left and right subtrees differ by at most 1 everywhere, so the height is O(log n).
- **Degenerate:** every node has one child: it's a linked list, height n − 1.

The height decides the cost of most tree operations, so "is it balanced?" is always the first question.

## How interviewers write trees

LeetCode-style problems describe a tree as a **level-order array** with `null` for missing children: `[3, 9, 20, null, null, 15, 7]` is

```text
    3
   / \
  9   20
     /  \
    15   7
```

The practices in this course use a `Build(params int?[] values)` helper that reads exactly this format.

## General trees

A node can have any number of children: `List<TreeNode> Children`. Folder trees, menus, comment threads. All the traversal ideas from the next lecture work the same way, with a loop over the children instead of `Left` and `Right`.

```csharp
class Folder
{
    public string Name;
    public List<Folder> Children = new List<Folder>();
}

static int CountFolders(Folder f) => 1 + f.Children.Sum(CountFolders);
```

## Trees stored as rows

In a database, a tree is usually a table with a `ParentId` column (Dataverse: `parentaccountid`, `parentbusinessunitid`). To work with it in code, load the rows once and build a `Dictionary<Guid, List<Row>>` from parent to children, then traverse. Querying the database once per node (the "N+1" problem) is the classic performance bug.
