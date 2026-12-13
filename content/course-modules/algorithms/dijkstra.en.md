When edges have **weights** (distances, prices, latencies), BFS no longer finds the shortest path: a path with more edges can be cheaper. **Dijkstra's algorithm** solves single-source shortest paths when all weights are **non-negative**.

## The idea

Grow a set of vertices whose shortest distance is **final**. At each step, take the not-yet-final vertex with the **smallest known distance**: no other route can beat it, because every other route would go through a vertex that is already at least as far away, and weights can't be negative. Then **relax** its edges: if going through it gives a neighbour a shorter distance, update that neighbour.

```text
dist[source] = 0, every other dist = ∞
repeat:
    v = the unfinished vertex with the smallest dist
    mark v finished
    for each edge v → w with weight c:
        if dist[v] + c < dist[w]: dist[w] = dist[v] + c; parent[w] = v
```

## With a priority queue

"The unfinished vertex with the smallest distance" is a min-heap of `(distance, vertex)` pairs. A heap can't decrease a key, so push a **new** entry when a distance improves and skip entries that are out of date when you pop them:

```csharp
var dist = Enumerable.Repeat(long.MaxValue, n).ToArray();
dist[source] = 0;
var pq = new PriorityQueue<int, long>();      // .NET 6+; in the practice, a hand-written heap
pq.Enqueue(source, 0);
while (pq.TryDequeue(out int v, out long d))
{
    if (d > dist[v]) continue;                // stale: v was already finalised with a smaller distance
    foreach (var (w, cost) in adj[v])
    {
        long candidate = d + cost;
        if (candidate < dist[w])
        {
            dist[w] = candidate;
            parent[w] = v;
            pq.Enqueue(w, candidate);
        }
    }
}
```

**O((V + E) log V)** with a binary heap. Use `long` for distances: sums of many weights overflow `int`.

## Reconstructing the path

Keep `parent[w] = v` whenever you improve `w`. Then walk back from the target to the source and reverse:

```csharp
var path = new List<int>();
for (int v = target; v != -1; v = parent[v]) path.Add(v);
path.Reverse();
```

## Variations seen in interviews

- **Network delay:** the time for a signal to reach all nodes is the **maximum** of the shortest distances.
- **Stop early:** if you only need the distance to one target, return when you pop it.
- **Grids with costs:** cells are vertices, the cost to enter a cell is the edge weight.
- **The minimum effort path:** the cost of a path is its **largest** single step; relax with `max(dist[v], step)` instead of a sum. Dijkstra still works because the cost never decreases along a path.
- **Probabilities:** the most reliable path maximises a product of probabilities ≤ 1; flip to a max-heap.
- **States with extra dimensions:** "cheapest flight with at most k stops" makes the state `(city, stops used)`.

## When not to use it

- Negative weights: use Bellman–Ford (next lecture).
- All weights equal: plain BFS is simpler and O(V + E).
- Weights 0 or 1 only: 0–1 BFS with a deque.
- A DAG: relax in topological order, O(V + E), negative weights allowed.
