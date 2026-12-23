import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Grids: BFS and flood fill ----------

const grids = (shortest: string, islands: string) =>
  program({
    members: `static readonly int[] Dr = { -1, 1, 0, 0 };
static readonly int[] Dc = { 0, 0, -1, 1 };

// The fewest steps from 'S' to 'E' moving up, down, left, right through '.' cells ('#' is a wall), or -1
static int ShortestPath(string[] maze)
{
${shortest}
}

// The number of islands: groups of '1' cells connected up, down, left or right
static int CountIslands(string[] map)
{
${islands}
}`,
    main: `var maze = new[]
{
    "S.#.....",
    ".##.###.",
    "....#...",
    "#.#...#E",
};
Console.WriteLine(ShortestPath(maze));
Console.WriteLine(ShortestPath(new[] { "S#E" }));
Console.WriteLine(ShortestPath(new[] { "SE" }));

var open = new string[300];
for (int i = 0; i < 300; i++) open[i] = new string('.', 300);
open[0] = "S" + open[0].Substring(1);
open[299] = open[299].Substring(0, 299) + "E";
Console.WriteLine(ShortestPath(open));

Console.WriteLine(CountIslands(new[] { "11110", "11010", "11000", "00000" }));
Console.WriteLine(CountIslands(new[] { "11000", "11000", "00100", "00011" }));
Console.WriteLine(CountIslands(new[] { "10101", "01010", "10101" }));
Console.WriteLine(CountIslands(new[] { "000" }));`,
  });

// ---------- Topological sort ----------

const topo = (order: string, hasCycle: string) =>
  program({
    members: `// A valid order of n tasks (0..n-1) where every [a, b] means "a before b", or null if impossible.
// Among the tasks that are ready at the same time, take the smallest number first.
static List<int> Order(int n, int[][] rules)
{
${order}
}

// Does the directed graph have a cycle? DFS with three colours.
static bool HasCycle(int n, int[][] edges)
{
${hasCycle}
}`,
    main: `var o = Order(6, new[] { new[] { 5, 2 }, new[] { 5, 0 }, new[] { 4, 0 }, new[] { 4, 1 }, new[] { 2, 3 }, new[] { 3, 1 } });
Console.WriteLine(o == null ? "impossible" : string.Join(" ", o));
var c = Order(3, new[] { new[] { 0, 1 }, new[] { 1, 2 }, new[] { 2, 0 } });
Console.WriteLine(c == null ? "impossible" : string.Join(" ", c));
Console.WriteLine(string.Join(" ", Order(4, new int[0][])));

Console.WriteLine(HasCycle(3, new[] { new[] { 0, 1 }, new[] { 1, 2 }, new[] { 2, 0 } }));
Console.WriteLine(HasCycle(4, new[] { new[] { 0, 1 }, new[] { 0, 2 }, new[] { 1, 3 }, new[] { 2, 3 } }));
Console.WriteLine(HasCycle(2, new[] { new[] { 1, 1 } }));

// a long chain 0 -> 1 -> ... -> 49999 and then back to 0
var chain = new int[50000][];
for (int i = 0; i < 49999; i++) chain[i] = new[] { i, i + 1 };
chain[49999] = new[] { 49999, 0 };
Console.WriteLine(HasCycle(50000, chain) + " " + HasCycle(50000, chain.Take(49999).ToArray()));`,
  });

// ---------- Components, bipartite, word ladder ----------

const components = (count: string, bipartite: string, ladder: string) =>
  program({
    members: `static List<int>[] Adjacency(int n, int[][] edges)
{
    var adj = new List<int>[n];
    for (int i = 0; i < n; i++) adj[i] = new List<int>();
    foreach (var e in edges) { adj[e[0]].Add(e[1]); adj[e[1]].Add(e[0]); }
    return adj;
}

// The number of connected components of an undirected graph
static int CountComponents(int n, int[][] edges)
{
${count}
}

// Can the vertices be coloured with two colours so that every edge joins different colours?
static bool IsBipartite(int n, int[][] edges)
{
${bipartite}
}

// The number of words in the shortest chain from begin to end, changing one letter at a time,
// where every word after begin must be in the list; 0 if there is no chain
static int Ladder(string begin, string end, string[] words)
{
${ladder}
}`,
    main: `Console.WriteLine(CountComponents(5, new[] { new[] { 0, 1 }, new[] { 1, 2 }, new[] { 3, 4 } }));
Console.WriteLine(CountComponents(5, new[] { new[] { 0, 1 }, new[] { 1, 2 }, new[] { 2, 3 }, new[] { 3, 4 } }));
Console.WriteLine(CountComponents(4, new int[0][]));

Console.WriteLine(IsBipartite(4, new[] { new[] { 0, 1 }, new[] { 1, 2 }, new[] { 2, 3 }, new[] { 3, 0 } }));
Console.WriteLine(IsBipartite(3, new[] { new[] { 0, 1 }, new[] { 1, 2 }, new[] { 2, 0 } }));
Console.WriteLine(IsBipartite(5, new[] { new[] { 0, 1 }, new[] { 2, 3 }, new[] { 3, 4 }, new[] { 4, 2 } }));

var words = new[] { "hot", "dot", "dog", "lot", "log", "cog" };
Console.WriteLine(Ladder("hit", "cog", words));
Console.WriteLine(Ladder("hit", "cog", new[] { "hot", "dot", "dog", "lot", "log" }));
Console.WriteLine(Ladder("cold", "warm", new[] { "cord", "card", "ward", "warm", "worm", "word", "wold", "cold" }));`,
  });

export const graphsModule: ModuleDef = {
  slug: "graphs",
  title: L("Graphs: BFS, DFS and topological sort", "Графи: BFS, DFS і топологічне сортування"),
  slides: [
    lecture("graphs-intro", L("Graphs and how to store them", "Графи та як їх зберігати")),
    lecture("bfs-dfs", L("Breadth-first and depth-first search", "Пошук у ширину та в глибину")),
    lecture("topological-sort", L("Directed graphs: topological sort and cycles", "Орієнтовані графи: топологічне сортування та цикли")),
    lecture("graph-patterns", L("Graph patterns: grids, components, bipartite, implicit graphs", "Патерни графів: сітки, компоненти, дводольність, неявні графи")),
    quiz("graphs-quiz", L("Quiz: Graphs", "Квіз «Графи»"), [
      q(
        "storage",
        L("For a sparse graph with V vertices and E edges, which representation is usually best?", "Яке подання зазвичай найкраще для розрідженого графа з V вершин і E ребер?"),
        [
          L("An adjacency matrix: O(V²) memory", "Матриця суміжності: O(V²) пам'яті"),
          L("Adjacency lists", "Списки суміжності"),
          L("A single list of vertices", "Один список вершин"),
          L("A binary search tree", "Бінарне дерево пошуку"),
        ],
        "b",
        L("Adjacency lists: O(V + E) memory, iterating a vertex's neighbours costs its degree", "Списки суміжності: O(V + E) пам'яті, перебір сусідів вершини коштує її степінь"),
      ),
      q(
        "bfs-shortest",
        L("Why does BFS find shortest paths in an unweighted graph?", "Чому BFS знаходить найкоротші шляхи в зваженому без ваг графі?"),
        [
          L("It visits vertices in order of distance", "Відвідує вершини за порядком відстані"),
          L("It tries every path", "Він перебирає кожен шлях"),
          L("It uses a stack", "Він використовує стек"),
          L("It sorts the edges", "Він сортує ребра"),
        ],
        "a",
        L(
            "It visits vertices in order of distance: all at distance 1, then all at distance 2, and so on, so the first time it reaches a vertex is via a shortest path",
            "Він відвідує вершини в порядку відстані: усі на відстані 1, потім усі на відстані 2 і так далі, тож уперше досягає вершини найкоротшим шляхом",
          ),
      ),
      q(
        "visited",
        L("When should a vertex be marked visited in BFS?", "Коли в BFS позначати вершину відвіданою?"),
        [
          L("When it's dequeued", "Коли її знімають з черги"),
          L("When it's enqueued", "Коли її ставлять у чергу"),
          L("Never; BFS doesn't need it", "Ніколи; BFS цього не потребує"),
          L("At the end", "Наприкінці"),
        ],
        "b",
        L("When it's enqueued: otherwise the same vertex can be added to the queue many times", "Коли її ставлять у чергу: інакше ту саму вершину можуть додати в чергу багато разів"),
      ),
      q(
        "complexity",
        L("What is the time complexity of BFS or DFS over the whole graph with adjacency lists?", "Яка часова складність BFS чи DFS по всьому графу зі списками суміжності?"),
        [L("O(V · E)", "O(V · E)"), L("O(V + E)", "O(V + E)"), L("O(V²) always", "Завжди O(V²)"), L("O(E log V)", "O(E log V)")],
        "b",
      ),
      q(
        "topo",
        L("Which graphs have a topological order?", "Які графи мають топологічний порядок?"),
        [
          L("Any directed graph", "Будь-який орієнтований граф"),
          L("Directed acyclic graphs", "Лише орієнтовані ациклічні графи"),
          L("Undirected trees", "Неорієнтовані дерева"),
          L("Complete graphs", "Повні графи"),
        ],
        "b",
        L("Directed acyclic graphs (DAGs) only; a cycle makes \"a before b before … before a\" impossible", "Лише орієнтовані ациклічні графи (DAG); цикл робить «a перед b перед … перед a» неможливим"),
      ),
      q(
        "kahn",
        L("In Kahn's algorithm, how do you know the graph had a cycle?", "Як в алгоритмі Кана дізнатися, що в графі був цикл?"),
        [
          L("The queue never empties", "Черга ніколи не порожніє"),
          L("Fewer than V vertices were output", "Виведено менше за V вершин"),
          L("An exception is thrown", "Кидається виняток"),
          L("The output is not sorted", "Вивід не відсортований"),
        ],
        "b",
        L("Fewer than V vertices were output: the vertices on a cycle never reach in-degree 0", "Виведено менше за V вершин: вершини на циклі ніколи не досягають вхідного степеня 0"),
      ),
      q(
        "colors",
        L("Why does cycle detection in a directed graph need three states (unvisited, in progress, done) and not just visited/unvisited?", "Чому виявлення циклу в орієнтованому графі потребує трьох станів (не відвідана, в процесі, завершена), а не лише відвідана/ні?"),
        [
          L("Reaching a vertex that is finished is fine", "Дійти до завершеної вершини нормально"),
          L("To save memory", "Щоб зекономити пам'ять"),
          L("Three states are only needed for undirected graphs", "Три стани потрібні лише для неорієнтованих графів"),
          L("They aren't needed", "Вони не потрібні"),
        ],
        "a",
        L(
            "Reaching a vertex that is finished is fine (another path to it); only reaching one that is still on the current DFS path (in progress) means a cycle",
            "Дійти до завершеної вершини нормально (інший шлях до неї); лише дійти до вершини, що ще на поточному шляху DFS (в процесі), означає цикл",
          ),
      ),
      q(
        "bipartite",
        L("A graph is bipartite exactly when…", "Граф дводольний саме тоді, коли…"),
        [L("it has no cycles", "у ньому немає циклів"), L("it has no odd-length cycle", "у ньому немає циклу непарної довжини"), L("it's connected", "він зв'язний"), L("it has an even number of vertices", "у ньому парна кількість вершин")],
        "b",
        L("it has no odd-length cycle; check by 2-colouring with BFS or DFS", "у ньому немає циклу непарної довжини; перевіряють розфарбуванням у 2 кольори через BFS чи DFS"),
      ),
    ]),
    csPractice({
      slug: "grid-bfs",
      title: L("Practice: A maze and islands", "Практика: Лабіринт та острови"),
      starter: grids(NOT_DONE, NOT_DONE),
      solution: grids(
        `    int rows = maze.Length, cols = maze[0].Length;
    var dist = new int[rows, cols];
    for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) dist[r, c] = -1;
    var queue = new Queue<int>();          // cells as r * cols + c
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (maze[r][c] == 'S') { dist[r, c] = 0; queue.Enqueue(r * cols + c); }
    while (queue.Count > 0)
    {
        int cell = queue.Dequeue(), r = cell / cols, c = cell % cols;
        if (maze[r][c] == 'E') return dist[r, c];
        for (int d = 0; d < 4; d++)
        {
            int nr = r + Dr[d], nc = c + Dc[d];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (maze[nr][nc] == '#' || dist[nr, nc] != -1) continue;
            dist[nr, nc] = dist[r, c] + 1;      // mark when enqueuing
            queue.Enqueue(nr * cols + nc);
        }
    }
    return -1;`,
        `    int rows = map.Length, cols = map[0].Length, islands = 0;
    var seen = new bool[rows, cols];
    var stack = new Stack<int>();
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
        {
            if (map[r][c] != '1' || seen[r, c]) continue;
            islands++;                               // a new island: flood it
            seen[r, c] = true;
            stack.Push(r * cols + c);
            while (stack.Count > 0)
            {
                int cell = stack.Pop(), cr = cell / cols, cc = cell % cols;
                for (int d = 0; d < 4; d++)
                {
                    int nr = cr + Dr[d], nc = cc + Dc[d];
                    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || map[nr][nc] != '1' || seen[nr, nc]) continue;
                    seen[nr, nc] = true;
                    stack.Push(nr * cols + nc);
                }
            }
        }
    return islands;`,
      ),
      expectedOutput: "12\n-1\n1\n598\n1\n3\n8\n0\n",
    }),
    csPractice({
      slug: "topological-practice",
      title: L("Practice: Task order and cycles", "Практика: Порядок задач і цикли"),
      starter: topo(
        `    var order = new List<int>();
    for (int i = 0; i < n; i++) order.Add(i);   // ignores the rules
    return order;`,
        NOT_DONE,
      ),
      solution: topo(
        `    var next = new List<int>[n];
    var inDegree = new int[n];
    for (int i = 0; i < n; i++) next[i] = new List<int>();
    foreach (var r in rules) { next[r[0]].Add(r[1]); inDegree[r[1]]++; }
    var ready = new SortedSet<int>();                    // smallest ready task first
    for (int i = 0; i < n; i++) if (inDegree[i] == 0) ready.Add(i);
    var order = new List<int>();
    while (ready.Count > 0)
    {
        int task = ready.Min;
        ready.Remove(task);
        order.Add(task);
        foreach (var t in next[task])
            if (--inDegree[t] == 0) ready.Add(t);
    }
    return order.Count == n ? order : null;             // tasks on a cycle never became ready`,
        `    var adj = new List<int>[n];
    for (int i = 0; i < n; i++) adj[i] = new List<int>();
    foreach (var e in edges) adj[e[0]].Add(e[1]);
    var state = new int[n];                              // 0 = new, 1 = on the current path, 2 = done
    var stack = new Stack<int[]>();                     // { vertex, index of the next neighbour }
    for (int s = 0; s < n; s++)
    {
        if (state[s] != 0) continue;
        state[s] = 1;
        stack.Push(new[] { s, 0 });
        while (stack.Count > 0)
        {
            var top = stack.Peek();
            int v = top[0];
            if (top[1] < adj[v].Count)
            {
                int w = adj[v][top[1]++];
                if (state[w] == 1) return true;          // back to the current path: a cycle
                if (state[w] == 0) { state[w] = 1; stack.Push(new[] { w, 0 }); }
            }
            else
            {
                state[v] = 2;
                stack.Pop();
            }
        }
    }
    return false;`,
      ),
      expectedOutput: "4 5 0 2 3 1\nimpossible\n0 1 2 3\nTrue\nFalse\nTrue\nTrue False\n",
    }),
    csPractice({
      slug: "components-bipartite-ladder",
      title: L("Practice: Components, two colours and a word ladder", "Практика: Компоненти, два кольори та драбина слів"),
      starter: components(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: components(
        `    var adj = Adjacency(n, edges);
    var seen = new bool[n];
    int count = 0;
    for (int s = 0; s < n; s++)
    {
        if (seen[s]) continue;
        count++;
        var stack = new Stack<int>();
        stack.Push(s);
        seen[s] = true;
        while (stack.Count > 0)
            foreach (var w in adj[stack.Pop()])
                if (!seen[w]) { seen[w] = true; stack.Push(w); }
    }
    return count;`,
        `    var adj = Adjacency(n, edges);
    var color = new int[n];                    // 0 = none, 1 and -1 = the two colours
    for (int s = 0; s < n; s++)
    {
        if (color[s] != 0) continue;
        color[s] = 1;
        var queue = new Queue<int>();
        queue.Enqueue(s);
        while (queue.Count > 0)
        {
            int v = queue.Dequeue();
            foreach (var w in adj[v])
            {
                if (color[w] == color[v]) return false;
                if (color[w] == 0) { color[w] = -color[v]; queue.Enqueue(w); }
            }
        }
    }
    return true;`,
        `    var dictionary = new HashSet<string>(words);
    if (!dictionary.Contains(end)) return 0;
    var queue = new Queue<string>();
    var steps = new Dictionary<string, int> { { begin, 1 } };
    queue.Enqueue(begin);
    while (queue.Count > 0)
    {
        var word = queue.Dequeue();
        if (word == end) return steps[word];
        var chars = word.ToCharArray();
        for (int i = 0; i < chars.Length; i++)
        {
            char original = chars[i];
            for (char ch = 'a'; ch <= 'z'; ch++)
            {
                if (ch == original) continue;
                chars[i] = ch;
                var next = new string(chars);
                if (dictionary.Contains(next) && !steps.ContainsKey(next))
                {
                    steps[next] = steps[word] + 1;
                    queue.Enqueue(next);
                }
            }
            chars[i] = original;
        }
    }
    return 0;`,
      ),
      expectedOutput: "2\n1\n4\nTrue\nFalse\nFalse\n5\n0\n5\n",
    }),
  ],
};
