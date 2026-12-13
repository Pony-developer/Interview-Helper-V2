**Union-find** (a disjoint-set union, DSU) keeps track of elements split into groups and supports two operations, both almost O(1):

- `Find(x)`: which group is x in? Returns the group's **representative** (root).
- `Union(a, b)`: merge the groups of a and b.

It answers "are a and b connected?" while connections keep being added, which DFS can't do without starting over each time.

## A forest of parent pointers

Every element points to a parent; a root points to itself. Two elements are in the same group if they have the same root.

```csharp
int[] parent = new int[n];
for (int i = 0; i < n; i++) parent[i] = i;      // everyone alone

int Find(int x)
{
    while (parent[x] != x) x = parent[x];
    return x;
}

bool Union(int a, int b)
{
    int ra = Find(a), rb = Find(b);
    if (ra == rb) return false;                  // already together
    parent[ra] = rb;
    return true;
}
```

Naively, trees can become long chains and `Find` O(n). Two tricks fix that.

## Trick 1: union by size (or rank)

Hang the **smaller** tree under the root of the **larger** one. A tree's height then stays O(log n): an element's depth grows only when its tree is merged into one at least as big, which can happen at most log n times.

```csharp
if (size[ra] < size[rb]) { var t = ra; ra = rb; rb = t; }
parent[rb] = ra;
size[ra] += size[rb];
```

## Trick 2: path compression

While finding the root, point every visited element **directly at the root**, so the next search is one step:

```csharp
int Find(int x)
{
    int root = x;
    while (parent[root] != root) root = parent[root];
    while (parent[x] != root) { int next = parent[x]; parent[x] = root; x = next; }
    return root;
}
```

(The recursive one-liner `return parent[x] == x ? x : parent[x] = Find(parent[x]);` is neat, but deep recursion on a long chain can overflow the stack.)

With both tricks, a sequence of m operations costs O(m · α(n)), where α is the inverse Ackermann function: below 5 for any n that fits in the universe. Treat it as **constant**.

## What it solves

- **Number of connected components** as edges arrive: start with `Count = n`, decrease it on every successful union.
- **Cycle detection in an undirected graph:** an edge whose endpoints already have the same root closes a cycle ("redundant connection").
- **Kruskal's minimum spanning tree** (next lecture).
- **Grouping by equivalence:** accounts that share an email belong to one person; synonyms; "a == b" equations; pixels of the same colour region.
- **Dynamic connectivity in grids:** "number of islands II", where land cells are added one by one.

## Extras

- **Size of a group:** keep `size[root]`.
- **Map arbitrary keys** (strings, Guids) to indexes with a `Dictionary` first, or make `parent` a `Dictionary<T, T>`.
- Union-find can't **split** groups. If edges are deleted, process them in reverse (add instead of delete), or use another structure.
