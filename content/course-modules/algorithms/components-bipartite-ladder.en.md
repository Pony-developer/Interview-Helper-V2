Three undirected-graph problems. `Adjacency(n, edges)` builds the neighbour lists for you.

1. `CountComponents(n, edges)`: start a DFS (or BFS) from every vertex that hasn't been seen; each start is a new component.
2. `IsBipartite(n, edges)`: colour every component with BFS: the start gets 1, each neighbour the opposite colour of its vertex (`-color[v]`). If an edge joins two vertices of the same colour, return `false`. Don't forget vertices in other components.
3. `Ladder(begin, end, words)`: the length (in words, counting both ends) of the shortest chain from `begin` to `end` where each step changes exactly one letter and every word after `begin` is in `words`; 0 if `end` can't be reached. BFS over words: for the word you dequeue, try every letter `a`–`z` at every position and enqueue the dictionary words you haven't reached yet, with their step count.

## Expected output

```text
2
1
4
True
False
False
5
0
5
```
