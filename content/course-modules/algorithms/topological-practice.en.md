Directed graphs: dependencies and cycles.

1. `Order(n, rules)`: tasks `0..n−1`, and every rule `[a, b]` means "a before b". Return a valid order, or `null` if the rules contain a cycle. Use **Kahn's algorithm**: count the in-degree of every task, start with the tasks whose in-degree is 0, and every time you output a task, decrease the in-degree of the tasks that wait for it. To make the answer unique, keep the ready tasks in a `SortedSet<int>` and always take its `Min`. If fewer than `n` tasks come out, return `null`.
2. `HasCycle(n, edges)`: DFS with three states: 0 = not visited, 1 = on the current path, 2 = finished. Meeting a vertex in state 1 means a cycle. The last test is a chain of 50 000 vertices, too deep for recursion: keep your own stack of `{ vertex, index of the next neighbour to try }` and mark a vertex 2 when all its neighbours are done.

## Expected output

```text
4 5 0 2 3 1
impossible
0 1 2 3
True
False
True
True False
```
