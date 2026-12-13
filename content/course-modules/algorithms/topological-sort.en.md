A **topological order** of a directed graph lists the vertices so that every edge `a → b` goes from earlier to later: every task comes after the tasks it depends on. It exists exactly when the graph is a **DAG** (no cycles).

Real uses: build systems and CI pipelines (compile a project after its references), package managers, course prerequisites, spreadsheet recalculation, the order to import Dataverse solutions or migrate tables with lookups (accounts before contacts before opportunities), database migrations.

## Kahn's algorithm (BFS on in-degrees)

1. Count each vertex's **in-degree** (how many edges point to it).
2. Put every vertex with in-degree 0 in a queue: nothing blocks them.
3. Take one out, append it to the order, and "remove" its outgoing edges: decrease the in-degree of each neighbour; any neighbour that reaches 0 joins the queue.
4. If the order has fewer than V vertices at the end, the rest are stuck on a **cycle**.

```csharp
var inDegree = new int[n];
foreach (var e in edges) inDegree[e[1]]++;
var queue = new Queue<int>();
for (int v = 0; v < n; v++) if (inDegree[v] == 0) queue.Enqueue(v);
var order = new List<int>();
while (queue.Count > 0)
{
    int v = queue.Dequeue();
    order.Add(v);
    foreach (var w in adj[v])
        if (--inDegree[w] == 0) queue.Enqueue(w);
}
bool hasCycle = order.Count < n;
```

O(V + E). Replace the queue with a min-heap (or `SortedSet`) to get the **lexicographically smallest** order. Processing the queue in rounds gives "levels" that can run **in parallel**: the minimum number of semesters to take all courses.

## DFS-based order

Run DFS; when a vertex **finishes** (all its descendants are done), push it onto a list. The reversed finishing order is a topological order. The same DFS detects cycles with **three colours**:

| State | Meaning |
| --- | --- |
| white (0) | not visited yet |
| grey (1) | on the current DFS path, still in progress |
| black (2) | finished; everything reachable from it is done |

An edge to a **grey** vertex goes back into the current path: a **cycle**. An edge to a black vertex is fine (another route to something already finished). Two states aren't enough: in a diamond `0→1, 0→2, 1→3, 2→3`, vertex 3 is reached twice without any cycle.

```csharp
static bool HasCycleFrom(int v, List<int>[] adj, int[] state)
{
    state[v] = 1;
    foreach (var w in adj[v])
    {
        if (state[w] == 1) return true;
        if (state[w] == 0 && HasCycleFrom(w, adj, state)) return true;
    }
    state[v] = 2;
    return false;
}
```

For deep graphs, simulate the recursion with a stack of `(vertex, next neighbour index)` pairs, as in this module's practice.

## Cycles in undirected graphs

There every edge is two-way, so "going back to the parent" isn't a cycle. A cycle exists if DFS reaches a visited vertex that isn't the parent, or, simpler, if **union-find** ever joins two vertices that are already connected (next module).

## Shortest and longest paths in a DAG

Process vertices in topological order and relax their outgoing edges once: shortest paths in O(V + E), even with negative weights. Flip the comparison and you get **longest paths**, which is the **critical path** of a project plan: the minimum total duration if independent tasks run in parallel.
