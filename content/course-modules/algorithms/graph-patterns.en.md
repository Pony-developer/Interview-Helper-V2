## Grids are graphs

A grid problem is a graph problem where the neighbours are computed, not stored. Encode a cell as one integer `r * cols + c` (or use a `(int, int)` tuple) and keep a `bool[rows, cols]` for visited cells.

```csharp
static readonly int[] Dr = { -1, 1, 0, 0 };
static readonly int[] Dc = { 0, 0, -1, 1 };
for (int d = 0; d < 4; d++)
{
    int nr = r + Dr[d], nc = c + Dc[d];
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;   // off the grid
    if (grid[nr][nc] == '#' || seen[nr, nc]) continue;              // wall or visited
    ...
}
```

| Grid problem | Technique |
| --- | --- |
| number of islands, area of the largest island | flood fill (DFS/BFS) from every unvisited land cell |
| shortest path in a maze | BFS |
| distance of every cell to the nearest X | multi-source BFS from all X cells |
| regions surrounded by water | flood fill from the border first, everything not reached is surrounded |
| "rotting oranges", spreading fire | multi-source BFS by rounds |
| path with the minimum maximum height | Dijkstra or binary search + BFS |

## Connected components

Run a DFS/BFS from every vertex not yet visited; each run discovers one component. Count them, label them (`component[v] = id`) or measure their sizes. Union-find (next module) does the same incrementally as edges arrive.

## Two-colouring (bipartite graphs)

Colour the start vertex 1, its neighbours −1, their neighbours 1… If an edge ever joins two vertices of the same colour, the graph has an odd cycle and isn't bipartite. Uses: splitting people into two teams with no conflicts inside a team, scheduling on two machines, matching problems.

## Implicit state graphs and BFS

When a problem asks for **the minimum number of moves** to transform one state into another, think BFS over states:

- **word ladder:** a word's neighbours are the dictionary words that differ by one letter. Generate them by trying 26 letters at each position (26 · L candidates per word) instead of comparing with every word.
- **open the lock:** a 4-digit combination; each move turns one wheel up or down; some combinations are forbidden.
- **minimum knight moves**, sliding puzzles, "the fewest operations to reach n".

Keep a `HashSet` or `Dictionary` of visited states, and make sure the state space is small enough: 10 000 lock combinations, fine; all permutations of 20 items, not fine.

## Cloning and copying graphs

To deep-copy a graph with cycles, keep a `Dictionary<Node, Node>` from original to copy; create the copy the first time you see a node and reuse it afterwards. The same "visited map" idea copies linked lists with random pointers.

## Reading the problem

| Words in the task | Think |
| --- | --- |
| "minimum steps / moves / transformations" | BFS |
| "connected", "groups", "islands", "provinces" | components: DFS, BFS or union-find |
| "prerequisites", "order", "dependencies", "build" | topological sort |
| "is it possible to finish", "deadlock" | cycle detection |
| "two groups", "conflicts" | bipartite check |
| "cheapest", "fastest", weights on edges | Dijkstra, Bellman–Ford (next module) |
