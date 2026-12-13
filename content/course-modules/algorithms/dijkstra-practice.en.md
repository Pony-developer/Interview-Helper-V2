Implement Dijkstra's algorithm with a priority queue, and rebuild the actual shortest path. A generic min-heap `Heap<T>` is provided.

1. `Dijkstra(n, edges, source, out parent)`: edges are directed `{ from, to, weight }` with non-negative weights.
   - Build adjacency lists. Set every distance to `long.MaxValue` and every parent to −1; the source gets distance 0.
   - Push `{ distance, vertex }` pairs (as `long[]`) into the heap ordered by distance. Pop the closest; if its distance is bigger than the vertex's current `dist`, it's a stale entry: skip it. Otherwise relax every outgoing edge: when `dist[v] + weight` is smaller than the neighbour's distance, update the distance and the parent and push the neighbour.
   - At the end, replace `long.MaxValue` with −1 for unreachable vertices.
2. `PathTo(parent, dist, target)`: follow `parent` back from the target to the source, then reverse. Return an empty list for an unreachable target.

The last test runs on a 200 × 200 grid graph with 40 000 vertices.

## Expected output

```text
0 3 1 4 7 -1
0 -> 2 -> 1 -> 3 -> 4
[]
1159 399
```
