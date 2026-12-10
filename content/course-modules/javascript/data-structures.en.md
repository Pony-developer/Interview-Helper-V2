| Structure | Idea | In JavaScript |
| --- | --- | --- |
| Stack | last in, first out | `push` / `pop` |
| Queue | first in, first out | `push` / `shift` (small), a linked list (large) |
| Hash table | key → value in O(1) | `Map`, `Set` |
| Linked list | nodes with references | write your own |
| Tree | a node and its children | the DOM, JSON |
| Heap | the smallest always on top | write your own |
| Graph | nodes and connections | `Map` of neighbours |

## Trees: depth and breadth

```js
const tree = { v: 1, kids: [{ v: 2, kids: [{ v: 4, kids: [] }] }, { v: 3, kids: [] }] };

// depth first: down to the end, then back (a stack or recursion)
const dfs = (node) => [node.v, ...node.kids.flatMap(dfs)];
console.log(dfs(tree)); // [ 1, 2, 4, 3 ]

// breadth first: level by level (a queue)
function bfs(root) {
  const out = [], queue = [root];
  for (const node of queue) {       // the array grows while we walk it
    out.push(node.v);
    queue.push(...node.kids);
  }
  return out;
}
console.log(bfs(tree)); // [ 1, 2, 3, 4 ]
```

Breadth-first search finds the **shortest path** in a graph where all steps are equal. The difference from a tree: a graph may have cycles, so remember where you have been in a `Set`.

## A binary search tree

On the left are smaller values, on the right larger ones. Search, insertion and deletion take O(log n), if the tree is balanced. Add sorted data to a naive one, and it becomes a list: O(n).

## Sorting

Know the idea of at least one fast sort.

- **Merge sort**: split in half, sort both, merge two sorted halves. Always O(n log n), stable, needs extra memory.
- **Quick sort**: choose a pivot, smaller to the left, larger to the right, repeat. O(n log n) on average, O(n²) at worst.

The built-in `sort` uses TimSort: stable and O(n log n).

## Dynamic programming

If subproblems repeat, remember their answers. Either recursion with a cache (from the top) or filling in a table (from the bottom). Signs of such a task: "how many ways", "the minimum number", "the longest".

```js
const ways = (n) => {          // how many ways to climb n steps by 1 or 2
  let [a, b] = [1, 1];
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
};
console.log(ways(10)); // 89
```
