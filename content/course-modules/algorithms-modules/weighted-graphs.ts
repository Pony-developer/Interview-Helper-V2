import type { ModuleDef } from "../types";
import { HEAP } from "./heaps";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Dijkstra ----------

const dijkstra = (body: string, path: string) =>
  program({
    types: HEAP,
    members: `// Shortest distances from source over directed edges { from, to, weight } with weight >= 0; -1 for unreachable
static long[] Dijkstra(int n, int[][] edges, int source, out int[] parent)
{
${body}
}

// The vertices of the shortest path from the source to target (the source first), using parent; empty if unreachable
static List<int> PathTo(int[] parent, long[] dist, int target)
{
${path}
}`,
    main: `var roads = new[]
{
    new[] { 0, 1, 4 }, new[] { 0, 2, 1 }, new[] { 2, 1, 2 }, new[] { 1, 3, 1 },
    new[] { 2, 3, 5 }, new[] { 3, 4, 3 }, new[] { 5, 4, 1 },
};
int[] parent;
var dist = Dijkstra(6, roads, 0, out parent);
Console.WriteLine(string.Join(" ", dist));
Console.WriteLine(string.Join(" -> ", PathTo(parent, dist, 4)));
Console.WriteLine("[" + string.Join(" -> ", PathTo(parent, dist, 5)) + "]");

// a grid-like graph: 200 x 200 vertices, edges right and down with varying weights
int side = 200, n = side * side;
var edges = new List<int[]>();
for (int r = 0; r < side; r++)
    for (int c = 0; c < side; c++)
    {
        int v = r * side + c;
        if (c + 1 < side) edges.Add(new[] { v, v + 1, (r * 7 + c * 3) % 10 + 1 });
        if (r + 1 < side) edges.Add(new[] { v, v + side, (r * 5 + c * 11) % 10 + 1 });
    }
var far = Dijkstra(n, edges.ToArray(), 0, out parent);
Console.WriteLine(far[n - 1] + " " + PathTo(parent, far, n - 1).Count);`,
  });

// ---------- Union-find ----------

const unionFind = (find: string, union: string, redundant: string) =>
  program({
    types: `class DisjointSets
{
    private readonly int[] parent;
    private readonly int[] size;
    public int Count { get; private set; }   // the number of separate sets

    public DisjointSets(int n)
    {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        Count = n;
    }

    // The representative of x's set, with path compression
    public int Find(int x)
    {
${find}
    }

    // Joins the sets of a and b (the smaller under the larger); false if they were already one set
    public bool Union(int a, int b)
    {
${union}
    }

    public int SizeOf(int x) { return size[Find(x)]; }
}`,
    members: `// The first edge (in input order) whose endpoints are already connected: it closes a cycle
static int[] Redundant(int n, int[][] edges)
{
${redundant}
}`,
    main: `var ds = new DisjointSets(10);
ds.Union(0, 1); ds.Union(2, 3); ds.Union(1, 3); ds.Union(5, 6);
Console.WriteLine(ds.Count + " " + (ds.Find(0) == ds.Find(2)) + " " + (ds.Find(0) == ds.Find(5)) + " " + ds.SizeOf(3));
Console.WriteLine(ds.Union(0, 3) + " " + ds.Union(9, 0) + " " + ds.Count + " " + ds.SizeOf(9));

var r = Redundant(5, new[] { new[] { 0, 1 }, new[] { 1, 2 }, new[] { 2, 3 }, new[] { 1, 3 }, new[] { 1, 4 } });
Console.WriteLine(r[0] + "-" + r[1]);

// a million unions along a chain, then a million finds: near O(1) each
int n = 1000000;
var big = new DisjointSets(n);
for (int i = 1; i < n; i++) big.Union(i - 1, i);
long check = 0;
for (int i = 0; i < n; i++) check += big.Find(i) == big.Find(0) ? 1 : 0;
Console.WriteLine(big.Count + " " + check);`,
  });

// ---------- Minimum spanning tree ----------

const mst = (kruskal: string) =>
  program({
    members: `static int Find(int[] parent, int x)
{
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

// The minimum total cost to connect all points, where connecting two points costs their Manhattan distance;
// prints the chosen connections in the order they are added
static long ConnectAll(int[][] points)
{
${kruskal}
}`,
    main: `Console.WriteLine(ConnectAll(new[] { new[] { 0, 0 }, new[] { 2, 2 }, new[] { 3, 10 }, new[] { 5, 2 }, new[] { 7, 0 } }));
Console.WriteLine(ConnectAll(new[] { new[] { 3, 12 }, new[] { -2, 5 }, new[] { -4, 1 } }));
Console.WriteLine(ConnectAll(new[] { new[] { 0, 0 } }));`,
  });

export const weightedGraphsModule: ModuleDef = {
  slug: "weighted-graphs",
  title: L("Weighted graphs: shortest paths, union-find, spanning trees", "Зважені графи: найкоротші шляхи, union-find, кістякові дерева"),
  slides: [
    lecture("dijkstra", L("Dijkstra's algorithm", "Алгоритм Дейкстри")),
    lecture("shortest-paths-more", L("Bellman–Ford, Floyd–Warshall and A*", "Беллман–Форд, Флойд–Воршелл і A*")),
    lecture("union-find", L("Union-find (disjoint sets)", "Union-find (система неперетинних множин)")),
    lecture("spanning-trees", L("Minimum spanning trees: Kruskal and Prim", "Мінімальні кістякові дерева: Крускал і Прим")),
    quiz("weighted-graphs-quiz", L("Quiz: Weighted graphs", "Квіз «Зважені графи»"), [
      q(
        "dijkstra-negative",
        L("Why doesn't Dijkstra's algorithm work with negative edge weights?", "Чому алгоритм Дейкстри не працює з від'ємними вагами ребер?"),
        [
          L("A finalised vertex could still get closer", "Завершена вершина ще могла б стати ближчою"),
          L("Negative numbers can't be stored in a heap", "Від'ємні числа не можна зберігати в купі"),
          L("It does work with them", "Він з ними працює"),
          L("It overflows", "Він переповнюється"),
        ],
        "a",
        L(
            "It finalises the closest unvisited vertex, assuming no later path can be shorter; a negative edge found later can make it shorter",
            "Він фіксує найближчу невідвідану вершину, вважаючи, що жоден пізніший шлях не буде коротшим; від'ємне ребро, знайдене пізніше, може його скоротити",
          ),
      ),
      q(
        "dijkstra-cost",
        L("What is the complexity of Dijkstra with a binary heap?", "Яка складність Дейкстри з бінарною купою?"),
        [L("O(V²)", "O(V²)"), L("O((V + E) log V)", "O((V + E) log V)"), L("O(V · E)", "O(V · E)"), L("O(E)", "O(E)")],
        "b",
      ),
      q(
        "which",
        L("Match the problem with the algorithm: shortest paths with negative edges, from one source.", "Знайдіть алгоритм: найкоротші шляхи з від'ємними ребрами від одного джерела."),
        [L("BFS", "BFS"), L("Dijkstra", "Дейкстра"), L("Bellman–Ford", "Беллмана — Форда"), L("Kruskal", "Крускал")],
        "c",
        L("Bellman–Ford, which also detects negative cycles", "Беллман–Форд, який ще й виявляє від'ємні цикли"),
      ),
      q(
        "floyd",
        L("When is Floyd–Warshall a good choice?", "Коли Флойд–Воршелл — добрий вибір?"),
        [
          L("For a million vertices", "Для мільйона вершин"),
          L("For all pairs in a small graph", "Для всіх пар у малому графі"),
          L("For minimum spanning trees", "Для мінімальних кістякових дерев"),
          L("Only for trees", "Лише для дерев"),
        ],
        "b",
        L("For all-pairs shortest paths in a small graph (a few hundred vertices): O(V³) and three nested loops", "Для найкоротших шляхів між усіма парами в малому графі (кілька сотень вершин): O(V³) і три вкладені цикли"),
      ),
      q(
        "uf-ops",
        L("With path compression and union by size, what does a union-find operation cost?", "Скільки коштує операція union-find зі стисненням шляхів і об'єднанням за розміром?"),
        [
          L("O(n)", "O(n)"),
          L("O(log n) exactly", "Рівно O(log n)"),
          L("Amortized O(α(n)), the inverse Ackermann function", "Амортизовано O(α(n)), обернена функція Аккермана"),
          L("O(1) worst case for every single operation", "O(1) у найгіршому випадку для кожної окремої операції"),
        ],
        "c",
        L("Amortized O(α(n)), the inverse Ackermann function: at most 4 or 5 for any realistic n, effectively constant", "Амортизовано O(α(n)), обернена функція Аккермана: щонайбільше 4–5 для будь-якого реального n, фактично константа"),
      ),
      q(
        "uf-use",
        L("Which problems are a natural fit for union-find? Choose all that apply.", "Які задачі природно розв'язуються union-find? Оберіть усі правильні варіанти."),
        [
          L("Counting connected components as edges arrive", "Підрахунок компонент зв'язності, поки надходять ребра"),
          L("Detecting a cycle in an undirected graph", "Виявлення циклу в неорієнтованому графі"),
          L("Kruskal's minimum spanning tree", "Мінімальне кістякове дерево Крускала"),
          L("Shortest paths with weights", "Найкоротші шляхи з вагами"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "kruskal",
        L("How does Kruskal's algorithm build a minimum spanning tree?", "Як алгоритм Крускала будує мінімальне кістякове дерево?"),
        [
          L("Take light edges that close no cycle", "Брати легкі ребра, що не замикають цикл"),
          L("Run BFS from every vertex", "Запустити BFS з кожної вершини"),
          L("Take the V − 1 heaviest edges", "Узяти V − 1 найважчих ребер"),
          L("Run Dijkstra and keep the parent edges", "Запустити Дейкстру й лишити батьківські ребра"),
        ],
        "a",
        L(
            "Sort edges by weight; take each edge unless it connects two vertices already in the same component (checked with union-find); stop at V − 1 edges",
            "Відсортувати ребра за вагою; брати кожне ребро, якщо воно не з'єднує дві вершини, вже в одній компоненті (перевірка через union-find); зупинитися на V − 1 ребрі",
          ),
      ),
      q(
        "spt-vs-mst",
        L("Is the tree of shortest paths from a source the same as a minimum spanning tree?", "Чи дерево найкоротших шляхів від джерела те саме, що мінімальне кістякове дерево?"),
        [
          L("Yes, always", "Так, завжди"),
          L("No", "Ні"),
          L("Only for directed graphs", "Лише для орієнтованих графів"),
          L("Only if all weights are equal, never otherwise", "Лише якщо всі ваги рівні й ніколи інакше"),
        ],
        "b",
        L(
            "No: the MST minimises the total weight of all edges; the shortest-path tree minimises each vertex's distance from the source. They often differ",
            "Ні: MST мінімізує сумарну вагу всіх ребер; дерево найкоротших шляхів мінімізує відстань кожної вершини від джерела. Вони часто відрізняються",
          ),
      ),
    ]),
    csPractice({
      slug: "dijkstra-practice",
      title: L("Practice: Dijkstra with path reconstruction", "Практика: Дейкстра з відновленням шляху"),
      starter: dijkstra(`    parent = new int[n];
    ${NOT_DONE}`, NOT_DONE),
      solution: dijkstra(
        `    var adj = new List<int[]>[n];
    for (int i = 0; i < n; i++) adj[i] = new List<int[]>();
    foreach (var e in edges) adj[e[0]].Add(new[] { e[1], e[2] });

    var dist = new long[n];
    parent = new int[n];
    for (int i = 0; i < n; i++) { dist[i] = long.MaxValue; parent[i] = -1; }
    dist[source] = 0;
    var heap = new Heap<long[]>((a, b) => a[0].CompareTo(b[0]));   // { distance, vertex }
    heap.Push(new long[] { 0, source });
    while (heap.Count > 0)
    {
        var top = heap.Pop();
        int v = (int)top[1];
        if (top[0] > dist[v]) continue;                              // a stale entry: v was finalised earlier
        foreach (var e in adj[v])
        {
            long candidate = dist[v] + e[1];
            if (candidate < dist[e[0]])
            {
                dist[e[0]] = candidate;
                parent[e[0]] = v;
                heap.Push(new long[] { candidate, e[0] });
            }
        }
    }
    for (int i = 0; i < n; i++) if (dist[i] == long.MaxValue) dist[i] = -1;
    return dist;`,
        `    var path = new List<int>();
    if (dist[target] < 0) return path;
    for (int v = target; v != -1; v = parent[v]) path.Add(v);
    path.Reverse();
    return path;`,
      ),
      expectedOutput: "0 3 1 4 7 -1\n0 -> 2 -> 1 -> 3 -> 4\n[]\n1159 399\n",
    }),
    csPractice({
      slug: "union-find-practice",
      title: L("Practice: Union-find", "Практика: Union-find"),
      starter: unionFind(
        `        while (parent[x] != x) x = parent[x];   // no compression yet
        return x;`,
        `        int ra = Find(a), rb = Find(b);
        if (ra == rb) return false;
        parent[ra] = rb;                         // always hangs a under b: chains grow
        size[rb] += size[ra];
        Count--;
        return true;`,
        NOT_DONE,
      ),
      solution: unionFind(
        `        int root = x;
        while (parent[root] != root) root = parent[root];
        while (parent[x] != root) { int next = parent[x]; parent[x] = root; x = next; }   // compress
        return root;`,
        `        int ra = Find(a), rb = Find(b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;                         // the smaller tree goes under the larger one
        size[ra] += size[rb];
        Count--;
        return true;`,
        `    var ds = new DisjointSets(n);
    foreach (var e in edges)
        if (!ds.Union(e[0], e[1])) return e;
    return null;`,
      ),
      expectedOutput: "6 True False 4\nFalse True 5 5\n1-3\n1 1000000\n",
    }),
    csPractice({
      slug: "mst-practice",
      title: L("Practice: Connect all points (Kruskal)", "Практика: З'єднати всі точки (Крускал)"),
      starter: mst(NOT_DONE),
      solution: mst(
        `    int n = points.Length;
    var edges = new List<int[]>();                          // { cost, a, b }
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            edges.Add(new[] { Math.Abs(points[i][0] - points[j][0]) + Math.Abs(points[i][1] - points[j][1]), i, j });
    // by cost, then by the endpoints, so the order of equal-cost edges is fixed
    edges.Sort((x, y) => x[0] != y[0] ? x[0].CompareTo(y[0]) : x[1] != y[1] ? x[1].CompareTo(y[1]) : x[2].CompareTo(y[2]));
    var parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    long total = 0;
    int used = 0;
    foreach (var e in edges)
    {
        if (used == n - 1) break;
        int ra = Find(parent, e[1]), rb = Find(parent, e[2]);
        if (ra == rb) continue;                              // would close a cycle
        parent[ra] = rb;
        total += e[0];
        used++;
        Console.WriteLine("  " + e[1] + "-" + e[2] + " cost " + e[0]);
    }
    return total;`,
      ),
      expectedOutput: "  1-3 cost 3\n  0-1 cost 4\n  3-4 cost 4\n  1-2 cost 9\n20\n  1-2 cost 6\n  0-1 cost 12\n18\n0\n",
    }),
  ],
};
