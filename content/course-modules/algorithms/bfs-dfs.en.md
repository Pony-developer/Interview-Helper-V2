Two ways to explore a graph from a start vertex. Both visit every reachable vertex and edge once: **O(V + E)**. Both need a **visited** set, because unlike a tree, a graph can lead you back to where you've been.

## Breadth-first search (BFS)

Explore in **rings**: the start, then everything one edge away, then everything two edges away… A **queue** keeps the order.

```csharp
var dist = new Dictionary<int, int> { { start, 0 } };   // doubles as "visited"
var queue = new Queue<int>();
queue.Enqueue(start);
while (queue.Count > 0)
{
    int v = queue.Dequeue();
    foreach (var w in adj[v])
    {
        if (dist.ContainsKey(w)) continue;
        dist[w] = dist[v] + 1;          // mark when you ENQUEUE, not when you dequeue
        queue.Enqueue(w);
    }
}
```

**BFS finds shortest paths in unweighted graphs**: the first time it reaches a vertex is along a shortest path. To print the path, record `parent[w] = v` and walk back from the target.

Variants:

- **multi-source BFS**: put several starts in the queue at distance 0 ("how far is every cell from the nearest exit", "rotting oranges").
- **level by level**: process `queue.Count` items per round to know the level.
- **0–1 BFS**: edges of weight 0 or 1, use a deque (weight 0 to the front, 1 to the back).
- **bidirectional BFS**: search from both ends and stop when they meet; much smaller frontiers for word ladders.

## Depth-first search (DFS)

Go as **deep** as possible along one path, then back up and try the next branch. Recursion (or an explicit stack) keeps the order.

```csharp
static void Dfs(int v, List<int>[] adj, bool[] seen)
{
    seen[v] = true;
    foreach (var w in adj[v])
        if (!seen[w]) Dfs(w, adj, seen);
}
```

DFS doesn't give shortest paths, but it's the natural tool for:

- **connected components** and flood fill;
- **cycle detection** and **topological sort** (next lecture);
- **paths and backtracking**: "print all paths from a to b";
- structural algorithms: bridges, articulation points, strongly connected components (Tarjan, Kosaraju).

**Mind the depth.** A recursive DFS on a 100 000-vertex chain overflows the stack. For flood fill and components, an explicit `Stack<int>` works the same; when the order of finishing matters (topological sort, cycle colours), push `(vertex, next neighbour index)` pairs.

## BFS or DFS?

| Question | Use |
| --- | --- |
| shortest path / minimum steps, unweighted | **BFS** |
| is b reachable from a? | either |
| count components / flood fill | either (DFS is shorter to write) |
| detect a cycle, topological order | **DFS** (or Kahn's BFS for topo) |
| all paths, all configurations | **DFS** with backtracking |
| very deep graph | BFS or iterative DFS |
| shortest path with weights | neither: Dijkstra (next modules) |

## Common mistakes

- Marking visited on dequeue in BFS: the same vertex enters the queue many times.
- Forgetting that the graph may be **disconnected**: loop over all vertices and start a search from each unvisited one.
- Building the adjacency list for an undirected graph in one direction only.
- Using recursion for huge inputs.
