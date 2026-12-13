A **spanning tree** of a connected undirected graph is a subset of edges that connects all V vertices with no cycle: exactly V − 1 edges. A **minimum spanning tree** (MST) is the one with the smallest total weight: the cheapest way to connect every office with cable, every house with pipes, every point with roads.

## Kruskal: cheapest edges first

1. Sort all edges by weight.
2. Go through them; take an edge **unless** its endpoints are already connected (checked with union-find), which would make a cycle.
3. Stop after V − 1 edges.

```csharp
edges.Sort((x, y) => x.Weight.CompareTo(y.Weight));
var ds = new DisjointSets(n);
long total = 0;
foreach (var e in edges)
    if (ds.Union(e.A, e.B))          // false if a and b are already connected
    {
        total += e.Weight;
        if (ds.Count == 1) break;    // everything connected
    }
```

**O(E log E)** for the sort; the union-find part is almost linear. Simple and great for sparse graphs given as an edge list.

## Prim: grow one tree

Start from any vertex; repeatedly add the **cheapest edge that leaves the tree**, kept in a min-heap of `(weight, vertex)`. It looks like Dijkstra, but the key is the weight of one edge, not the distance from the source.

```text
inTree = { start }
heap = edges of start
while heap not empty:
    (w, v) = pop the cheapest
    if v in inTree: continue
    add v and w to the tree; push the edges of v to vertices not in the tree
```

**O(E log V)** with a heap, or **O(V²)** with a plain array scan, which is better for **dense** graphs, such as "connect all points", where every pair is an edge.

## Why greedy works here: the cut property

Split the vertices into any two groups. The cheapest edge crossing between the groups belongs to some MST. Both algorithms only ever add such an edge (Kruskal: the cheapest edge joining two different components; Prim: the cheapest edge leaving the current tree), so they never make a choice they would regret.

## MST vs shortest-path tree

They're different. The MST minimises the **sum of all edges**; Dijkstra's tree minimises each vertex's **distance from one source**. In a triangle with edges A–B = 2, B–C = 2, A–C = 3: the MST is A–B, B–C (total 4); the shortest-path tree from A uses A–C (distance 3 instead of 4).

## Interview variants

- **Connect all points** with Manhattan distance costs: a complete graph; Kruskal on all n² pairs or Prim with arrays.
- **Minimum cost to connect cities**, some roads given: Kruskal; if fewer than V − 1 edges get taken, the graph isn't connected (answer −1).
- **The critical and pseudo-critical edges** of an MST: re-run Kruskal excluding / forcing each edge.
- **Clustering into k groups:** run Kruskal and stop when k components remain; the next edge is the spacing between clusters.
