A **self-balancing** tree restructures itself after inserts and deletes so that its height stays O(log n). You don't need to code one in an interview, but you should know how they keep balance and where they're used.

## Rotations

The basic tool. A rotation changes the shape locally while keeping the BST order:

```text
      y                 x
     / \   right       / \
    x   C  ------>    A   y
   / \     rotation      / \
  A   B                 B   C
```

`A < x < B < y < C` before and after. Only three references change: O(1).

## AVL trees

Every node stores its height; the **balance factor** `height(left) − height(right)` must stay −1, 0 or 1. After an insert or delete, walk back up; where the factor becomes ±2, fix it with one or two rotations (the LL, RR, LR and RL cases).

- Height at most about 1.44 log₂ n: the most strictly balanced, so lookups are fastest.
- More rotations on updates. Good for read-heavy data.

## Red-black trees

Every node is red or black, with rules: the root is black, a red node has no red child, and every path from a node down to its leaves has the same number of black nodes. Together they guarantee the longest path is at most twice the shortest: height ≤ 2 log₂(n + 1).

- Fewer rotations than AVL (at most 2 per insert, 3 per delete); recolouring does most of the work.
- Used in .NET's `SortedSet<T>` and `SortedDictionary<,>`, Java's `TreeMap`, C++'s `std::map`, and the Linux kernel's scheduler.

## B-trees and B+ trees

A node holds **many** keys (hundreds) and has many children. All leaves are at the same depth; nodes split when full and merge when too empty.

- One node = one disk page (4–16 KB). With 500 keys per node, three levels index 125 million rows: a lookup reads three pages.
- **B+ trees** keep all values in the leaves and link the leaves in order, so a range scan (`WHERE date BETWEEN …`) walks the leaves sequentially.
- They're the index structure of SQL Server, PostgreSQL, MySQL (InnoDB), and file systems such as NTFS. The SQL Server index under a Dataverse table is a B+ tree, which is why a filter on an indexed column is fast and a `LIKE '%text'` is not.

## Other balanced structures worth naming

| Structure | Idea | Where |
| --- | --- | --- |
| Treap | a BST on keys + a heap on random priorities | simple randomized balancing |
| Splay tree | moves accessed nodes to the root | caches, amortized O(log n) |
| Skip list | linked lists with random "express lanes" | Redis sorted sets, concurrent maps |
| LSM tree | sorted runs merged in the background | Cassandra, RocksDB, write-heavy stores |

## What to say in an interview

"A plain BST degrades to O(n) on sorted input. Self-balancing trees like AVL or red-black trees rotate after updates to keep the height O(log n). In .NET I'd use `SortedSet` or `SortedDictionary`, which are red-black trees; databases use B+ trees because their wide nodes match disk pages."
