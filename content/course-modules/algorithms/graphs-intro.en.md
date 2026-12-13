A **graph** is a set of **vertices** (nodes) connected by **edges**. Trees and linked lists are special graphs; so are road maps, social networks, web links, package dependencies, a build pipeline, the relationships between Dataverse tables, and the states of a game.

## Kinds of graphs

| Kind | Meaning | Example |
| --- | --- | --- |
| undirected | an edge goes both ways | friendships, roads |
| directed | an edge `a → b` has a direction | follows, web links, "a depends on b" |
| weighted | edges carry a cost | distances, prices, latencies |
| cyclic / acyclic | has / has no cycle | a **DAG** (directed acyclic graph) models dependencies |
| connected | every vertex reachable from every other | one network vs isolated islands |
| dense / sparse | E close to V² / E close to V | most real graphs are sparse |

## Representations

**Adjacency list:** for every vertex, the list of its neighbours. O(V + E) memory; iterate a vertex's neighbours in O(degree). The default choice.

```csharp
var adj = new List<int>[n];
for (int i = 0; i < n; i++) adj[i] = new List<int>();
foreach (var e in edges)
{
    adj[e[0]].Add(e[1]);
    adj[e[1]].Add(e[0]);        // undirected: both directions
}
```

When vertices are strings or ids, use `Dictionary<string, List<string>>`. For weights, store pairs: `List<(int to, int weight)>[]`.

**Adjacency matrix:** `bool[n, n]` or `int[n, n]` with weights. O(V²) memory, O(1) "is there an edge a–b?". Good for small dense graphs and for Floyd–Warshall.

**Edge list:** just `int[][] edges`. That's how input usually arrives; Kruskal's algorithm and Bellman–Ford work on it directly.

| | Adjacency list | Matrix | Edge list |
| --- | --- | --- | --- |
| memory | O(V + E) | O(V²) | O(E) |
| is there an edge u–v? | O(degree) | O(1) | O(E) |
| all neighbours of u | O(degree) | O(V) | O(E) |
| best for | most algorithms | dense graphs, Floyd–Warshall | Kruskal, Bellman–Ford |

## Implicit graphs

Often there is no graph in the input at all, yet the problem is a graph problem:

- a **grid**: every cell is a vertex, neighbours are the 4 (or 8) adjacent cells;
- **word ladders**: words are vertices, an edge joins words that differ in one letter;
- **states**: a lock combination, a puzzle position, "the number of steps to reach n by ×2 and −1": each state is a vertex, each move an edge.

You don't build these graphs. You generate the neighbours on the fly while searching.

## Vocabulary for interviews

- **degree**: the number of edges at a vertex; in a directed graph, **in-degree** and **out-degree**.
- **path**: a sequence of vertices joined by edges; **simple** if no vertex repeats.
- **cycle**: a path that returns to its start.
- **connected component**: a maximal set of vertices reachable from each other.
- **strongly connected component**: the same for directed graphs (reachable both ways).
- **tree**: a connected acyclic undirected graph; it has exactly V − 1 edges.
