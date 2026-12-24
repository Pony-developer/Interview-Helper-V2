## Bellman–Ford: negative weights

Relax **every edge**, V − 1 times. After round k, every shortest path that uses at most k edges is correct; a shortest path has at most V − 1 edges, so V − 1 rounds suffice.

```csharp
var dist = new long[n];
for (int i = 0; i < n; i++) dist[i] = long.MaxValue;
dist[source] = 0;
for (int round = 0; round < n - 1; round++)
    foreach (var e in edges)
        if (dist[e[0]] != long.MaxValue && dist[e[0]] + e[2] < dist[e[1]])
            dist[e[1]] = dist[e[0]] + e[2];

// one more round: if anything still improves, there is a negative cycle
bool negativeCycle = edges.Any(e => dist[e[0]] != long.MaxValue && dist[e[0]] + e[2] < dist[e[1]]);
```

- **O(V · E)**: much slower than Dijkstra, but handles negative weights and **detects negative cycles** (where "shortest" has no meaning: you could loop forever getting cheaper). Currency arbitrage is a negative cycle in the graph of `−log(rate)`.
- **At most k edges:** run only k rounds, copying `dist` before each round so a round can't use edges relaxed in the same round. That's "the cheapest flight with at most k stops".

## Floyd–Warshall: all pairs

The distance between **every** pair of vertices, for small graphs:

```csharp
// dist[i, j] starts as the edge weight, 0 on the diagonal, "infinity" otherwise
for (int k = 0; k < n; k++)           // allow k as an intermediate vertex
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (dist[i, k] + dist[k, j] < dist[i, j])
                dist[i, j] = dist[i, k] + dist[k, j];
```

- **O(V³)** time, **O(V²)** memory: fine for a few hundred vertices.
- The order of the loops matters: `k` must be outermost.
- Handles negative edges; a negative value on the diagonal afterwards means a negative cycle.
- Also answers **reachability** (transitive closure) with booleans: "can a reach b through any chain".

## A*: Dijkstra with a sense of direction

When you search for one target in a big space (a map, a game grid), add a **heuristic** `h(v)`, an estimate of the remaining distance, and order the queue by `dist[v] + h(v)`. If `h` never overestimates (straight-line or Manhattan distance on a grid), A* still finds the shortest path but explores far fewer vertices. Route planners and game AI use it.

## Is Dijkstra the best possible?

For decades it looked so, because Dijkstra effectively sorts the vertices by distance. In 2025 a team led by Ran Duan showed a deterministic algorithm for directed graphs in O(E · log^(2/3) V), which beats the sorting bound on sparse graphs (a best paper of the STOC 2025 conference). It's a theoretical result with heavy constants: in interviews and in production the answer is still Dijkstra with a heap.

## Choosing

| Situation | Algorithm | Cost |
| --- | --- | --- |
| unweighted | BFS | O(V + E) |
| weights 0/1 | 0–1 BFS | O(V + E) |
| non-negative weights, one source | Dijkstra | O((V + E) log V) |
| one target in a large geometric space | A* | depends on the heuristic |
| negative weights, or at most k edges | Bellman–Ford | O(V · E) |
| DAG, any weights | topological order + relax | O(V + E) |
| all pairs, small V | Floyd–Warshall | O(V³) |
