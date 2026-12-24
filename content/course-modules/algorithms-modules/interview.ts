import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Mock 1: matrices and products ----------

const mockArrays = (product: string, spiral: string, rotate: string) =>
  program({
    members: `// result[i] = the product of all numbers except a[i], in O(n) and without division
static long[] ProductExceptSelf(int[] a)
{
${product}
}

// The elements of the matrix in clockwise spiral order, starting at the top-left
static List<int> Spiral(int[][] m)
{
${spiral}
}

// Rotates a square matrix 90 degrees clockwise, in place
static void Rotate(int[][] m)
{
${rotate}
}

static string Show(int[][] m) { return string.Join(" / ", m.Select(r => string.Join(" ", r))); }`,
    main: `Console.WriteLine(string.Join(" ", ProductExceptSelf(new[] { 1, 2, 3, 4 })) + " | " + string.Join(" ", ProductExceptSelf(new[] { -1, 1, 0, -3, 3 })) + " | " + string.Join(" ", ProductExceptSelf(new[] { 0, 0, 5 })));
Console.WriteLine(string.Join(" ", Spiral(new[] { new[] { 1, 2, 3 }, new[] { 4, 5, 6 }, new[] { 7, 8, 9 } })));
Console.WriteLine(string.Join(" ", Spiral(new[] { new[] { 1, 2, 3, 4 }, new[] { 5, 6, 7, 8 }, new[] { 9, 10, 11, 12 } })));
Console.WriteLine(string.Join(" ", Spiral(new[] { new[] { 1 }, new[] { 2 }, new[] { 3 } })) + " | " + Spiral(new int[0][]).Count);
var sq = new[] { new[] { 1, 2, 3 }, new[] { 4, 5, 6 }, new[] { 7, 8, 9 } };
Rotate(sq);
Console.WriteLine(Show(sq));
var four = new[] { new[] { 5, 1, 9, 11 }, new[] { 2, 4, 8, 10 }, new[] { 13, 3, 6, 7 }, new[] { 15, 14, 12, 16 } };
Rotate(four);
Console.WriteLine(Show(four));`,
  });

// ---------- Mock 2: design ----------

const mockDesign = (set: string, get: string, hit: string, hits: string) =>
  program({
    types: `// A key-value store that keeps every version: Get returns the value set at the latest timestamp <= the given one
class TimeMap
{
    private readonly Dictionary<string, List<KeyValuePair<int, string>>> versions =
        new Dictionary<string, List<KeyValuePair<int, string>>>();

    // Timestamps for one key always increase
    public void Set(string key, string value, int timestamp)
    {
${set}
    }

    public string Get(string key, int timestamp)
    {
${get}
    }
}

// Counts hits in the last 300 seconds (timestamps never decrease)
class HitCounter
{
    private readonly Queue<int> times = new Queue<int>();

    public void Hit(int timestamp)
    {
${hit}
    }

    public int Hits(int timestamp)
    {
${hits}
    }
}`,
    members: "",
    main: `var tm = new TimeMap();
tm.Set("price", "100", 1);
tm.Set("price", "120", 4);
tm.Set("price", "90", 10);
tm.Set("stock", "7", 3);
Console.WriteLine(tm.Get("price", 0) + "|" + tm.Get("price", 1) + "|" + tm.Get("price", 5) + "|" + tm.Get("price", 10) + "|" + tm.Get("price", 99) + "|" + tm.Get("stock", 2) + "|" + tm.Get("none", 5));

var hc = new HitCounter();
foreach (var t in new[] { 1, 2, 3, 300, 300, 301 }) hc.Hit(t);
Console.WriteLine(hc.Hits(300) + " " + hc.Hits(301) + " " + hc.Hits(302) + " " + hc.Hits(600) + " " + hc.Hits(601));

var big = new TimeMap();
for (int t = 1; t <= 200000; t++) big.Set("k", "v" + t, t * 2);
long found = 0;
for (int t = 0; t < 200000; t++) { var v = big.Get("k", t * 2 + 1); if (v != null) found += v.Length; }
Console.WriteLine(found);`,
  });

// ---------- Mock 3: merging duplicate contacts ----------

const mockMerge = (merge: string) =>
  program({
    types: `class Contact
{
    public string Name;
    public string[] Emails;
    public Contact(string name, params string[] emails) { Name = name; Emails = emails; }
}`,
    members: `// Contacts that share any email (case-insensitive) belong to the same person, also through chains of contacts.
// Returns one line per person: the name of the person's first contact, then all their emails lower-cased, sorted and
// without duplicates; the people in the order of their first contact.
static List<string> MergeContacts(List<Contact> contacts)
{
${merge}
}

static int Find(int[] parent, int x)
{
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}`,
    main: `var contacts = new List<Contact>
{
    new Contact("Olena Koval", "olena@contoso.com", "o.koval@gmail.com"),
    new Contact("Taras Bondar", "taras@fabrikam.com"),
    new Contact("O. Koval", "O.Koval@gmail.com", "olena.k@outlook.com"),
    new Contact("Iryna Melnyk", "iryna@contoso.com"),
    new Contact("Olena K.", "olena.k@outlook.com"),
    new Contact("T. Bondar", "taras.b@gmail.com", "TARAS@fabrikam.com"),
    new Contact("Petro Shevchenko"),
};
foreach (var line in MergeContacts(contacts)) Console.WriteLine(line);

// ten thousand contacts linked in a chain by shared emails: one person
var chain = new List<Contact>();
for (int i = 0; i < 10000; i++) chain.Add(new Contact("C" + i, "e" + i + "@x.com", "e" + (i + 1) + "@x.com"));
var merged = MergeContacts(chain);
Console.WriteLine(merged.Count + " " + merged[0].Split(' ').Length);`,
  });

export const interviewModule: ModuleDef = {
  slug: "interview",
  title: L("The algorithm interview", "Алгоритмічна співбесіда"),
  slides: [
    lecture("interview-framework", L("A step-by-step framework for any problem", "Покроковий алгоритм для будь-якої задачі")),
    lecture("interview-formats", L("Interview formats: live coding, take-home, AI-assisted rounds", "Формати співбесід: лайвкодинг, домашнє завдання, раунди з ШІ")),
    lecture("pattern-map", L("The pattern map: from the problem to the technique", "Карта патернів: від задачі до прийому")),
    lecture("complexity-cheat-sheet", L("Cheat sheet: complexities of structures and algorithms", "Шпаргалка: складність структур і алгоритмів")),
    lecture("dotnet-collections", L("Cheat sheet: .NET collections for algorithms", "Шпаргалка: колекції .NET для алгоритмів")),
    lecture("interview-mistakes", L("Common mistakes and how to test your code", "Типові помилки та як тестувати свій код")),
    quiz("interview-quiz", L("Final quiz: Which technique?", "Підсумковий квіз: Який прийом?"), [
      q(
        "first-step",
        L("The interviewer finishes reading the problem. What should you do first?", "Інтерв'юер дочитав задачу. Що зробити спершу?"),
        [
          L("Start typing the optimal solution immediately", "Одразу набирати оптимальний розв'язок"),
          L("Restate it and ask about edge cases", "Переказати її й запитати про крайні випадки"),
          L("Ask for the answer", "Попросити відповідь"),
          L("Say it's impossible", "Сказати, що це неможливо"),
        ],
        "b",
        L("Restate the problem, ask about input sizes and edge cases, and walk through an example", "Переказати задачу, спитати про розміри входу й крайні випадки та пройти приклад"),
      ),
      q(
        "kth",
        L("\"Return the k most frequent elements\" with n up to 10⁵.", "«Повернути k найчастіших елементів», n до 10⁵."),
        [L("Backtracking", "Перебір із поверненням"), L("A dictionary and a heap", "Словник і купа"), L("Binary search", "Бінарний пошук"), L("Union-find", "Union-find")],
        "b",
        L("Count with a dictionary, then a heap of size k or bucket by frequency", "Порахувати словником, потім купа розміру k або кошики за частотою"),
      ),
      q(
        "subarray",
        L("\"The longest substring with at most two distinct characters.\"", "«Найдовший підрядок щонайбільше з двома різними символами»."),
        [L("Sliding window", "Ковзне вікно"), L("Dijkstra", "Дейкстра"), L("Sorting", "Сортування"), L("Trie", "Префіксне дерево")],
        "a",
        L("Sliding window with character counts", "Ковзне вікно з лічильниками символів"),
      ),
      q(
        "minsteps",
        L("\"The minimum number of moves for a knight to reach a square on an infinite board.\"", "«Мінімальна кількість ходів коня до клітинки на нескінченній дошці»."),
        [L("DFS", "DFS"), L("BFS over positions", "BFS за позиціями"), L("Greedy: always jump towards the target", "Жадібно: завжди стрибати в бік цілі"), L("Sorting", "Сортування")],
        "b",
      ),
      q(
        "ways",
        L("\"In how many ways can you climb a staircase with steps of 1, 3 or 5?\"", "«Скількома способами можна піднятися сходами кроками 1, 3 чи 5?»"),
        [L("Dynamic programming", "Динамічне програмування"), L("Binary search", "Бінарний пошук"), L("A heap", "Купа"), L("Two pointers", "Два вказівники")],
        "a",
        L("Dynamic programming: ways[i] = ways[i−1] + ways[i−3] + ways[i−5]", "Динамічне програмування: ways[i] = ways[i−1] + ways[i−3] + ways[i−5]"),
      ),
      q(
        "order",
        L("\"Given which projects depend on which, return an order to build them.\"", "«Відомо, які проєкти від яких залежать; поверніть порядок їх збирання»."),
        [L("Topological sort", "Топологічне сортування"), L("Merge sort", "Сортування злиттям"), L("A min-heap of names", "Мін-купа назв"), L("Kadane's algorithm", "Алгоритм Кадана")],
        "a",
        L("Topological sort (and report a cycle if there is one)", "Топологічне сортування (і повідомити про цикл, якщо він є)"),
      ),
      q(
        "sorted-pair",
        L("\"In a sorted array, find two numbers that add up to a target, with O(1) extra memory.\"", "«У відсортованому масиві знайти два числа із заданою сумою з O(1) додаткової пам'яті»."),
        [L("A hash set", "Хеш-множина"), L("Two pointers", "Два вказівники"), L("Backtracking", "Перебір із поверненням"), L("A trie", "Префіксне дерево")],
        "b",
        L("Two pointers from both ends", "Два вказівники з обох кінців"),
      ),
      q(
        "all-combos",
        L("\"Return all ways to split a string into palindromes.\"", "«Повернути всі способи розбити рядок на паліндроми»."),
        [L("Backtracking", "Перебір із поверненням"), L("A heap", "Купа"), L("Union-find", "Union-find"), L("Binary search", "Бінарний пошук")],
        "a",
        L("Backtracking (optionally with a precomputed palindrome table)", "Перебір із поверненням (за бажанням із заздалегідь обчисленою таблицею паліндромів)"),
      ),
      q(
        "merge-accounts",
        L("\"Merge customer records that share an email, phone or tax ID, possibly through chains.\"", "«Об'єднати записи клієнтів зі спільною поштою, телефоном чи ІПН, можливо, через ланцюжки»."),
        [L("Sorting by name", "Сортування за ім'ям"), L("Union-find", "Union-find"), L("Edit distance between all pairs", "Відстань редагування між усіма парами"), L("A stack", "Стек")],
        "b",
        L("Union-find (or DFS) over records connected by shared values", "Union-find (або DFS) над записами, з'єднаними спільними значеннями"),
      ),
      q(
        "median-stream",
        L("\"Report the median after each of a million incoming numbers.\"", "«Повідомляти медіану після кожного з мільйона вхідних чисел»."),
        [L("Sort after every number", "Сортувати після кожного числа"), L("Two heaps", "Дві купи"), L("A queue", "Черга"), L("A hash map", "Хеш-таблиця")],
        "b",
        L("Two heaps (a max-heap and a min-heap)", "Дві купи (max-купа й мін-купа)"),
      ),
      q(
        "minmax",
        L("\"Split the array into k parts to minimise the largest part's sum.\"", "«Поділити масив на k частин, мінімізуючи найбільшу суму частини»."),
        [L("Binary search on the answer", "Двійковий пошук за відповіддю"), L("Breadth-first search", "Пошук у ширину"), L("Bit manipulation", "Бітові операції"), L("A trie", "Префіксне дерево")],
        "a",
        L("Binary search on the answer with a greedy check", "Бінарний пошук за відповіддю з жадібною перевіркою"),
      ),
      q(
        "complexity-say",
        L("Your solution sorts the input and then does one pass with a hash set. What do you say about its complexity?", "Ваш розв'язок сортує вхід, а потім робить один прохід із хеш-множиною. Що ви скажете про його складність?"),
        [
          L("O(n) time, O(1) memory", "O(n) часу, O(1) пам'яті"),
          L("O(n log n) time, O(n) memory", "O(n log n) часу, O(n) пам'яті"),
          L("O(n²)", "O(n²)"),
          L("It depends on the language only", "Залежить лише від мови"),
        ],
        "b",
        L("O(n log n) time because of the sort, O(n) extra memory for the set (plus the sort's memory)", "O(n log n) часу через сортування, O(n) додаткової пам'яті на множину (плюс пам'ять сортування)"),
      ),
      q(
        "ai-round",
        L(
          "The round allows an AI assistant. It returns a neat solution that passes the given example. What do you do next?",
          "У раунді дозволено ШІ-помічника. Він повертає акуратний розв'язок, що проходить наданий приклад. Що далі?",
        ),
        [
          L("Submit it: the example passes, so it's correct", "Здаю: приклад проходить, отже, він правильний"),
          L("Ask the assistant whether its own code is correct", "Питаю помічника, чи правильний його код"),
          L("Delete it and write everything by hand", "Видаляю й пишу все вручну"),
          L("Read it, name its complexity, test edge cases", "Читаю, називаю складність, перевіряю крайні випадки"),
        ],
        "d",
        L(
          "You answer for the code whoever typed it. These rounds judge how you check and explain it: read it line by line, state the complexity, run the edge cases, and fix what's wrong",
          "За код відповідаєте ви, хто б його не набрав. Такі раунди оцінюють, як ви його перевіряєте й пояснюєте: прочитайте рядок за рядком, назвіть складність, проженіть крайні випадки й виправте хиби",
        ),
      ),
    ]),
    csPractice({
      slug: "mock-arrays",
      title: L("Mock interview: Products and matrices", "Пробна співбесіда: Добутки й матриці"),
      starter: mockArrays(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: mockArrays(
        `    var result = new long[a.Length];
    long left = 1;
    for (int i = 0; i < a.Length; i++) { result[i] = left; left *= a[i]; }       // the product of everything before i
    long right = 1;
    for (int i = a.Length - 1; i >= 0; i--) { result[i] *= right; right *= a[i]; } // times everything after i
    return result;`,
        `    var result = new List<int>();
    if (m.Length == 0) return result;
    int top = 0, bottom = m.Length - 1, left = 0, right = m[0].Length - 1;
    while (top <= bottom && left <= right)
    {
        for (int c = left; c <= right; c++) result.Add(m[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) result.Add(m[r][right]);
        right--;
        if (top <= bottom) { for (int c = right; c >= left; c--) result.Add(m[bottom][c]); bottom--; }
        if (left <= right) { for (int r = bottom; r >= top; r--) result.Add(m[r][left]); left++; }
    }
    return result;`,
        `    int n = m.Length;
    for (int i = 0; i < n; i++)                 // transpose
        for (int j = i + 1; j < n; j++)
        {
            int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;
        }
    foreach (var row in m) Array.Reverse(row);   // then mirror every row`,
      ),
      expectedOutput: "24 12 8 6 | 0 0 9 0 0 | 0 0 0\n1 2 3 6 9 8 7 4 5\n1 2 3 4 8 12 11 10 9 5 6 7\n1 2 3 | 0\n7 4 1 / 8 5 2 / 9 6 3\n15 13 2 5 / 14 3 4 1 / 12 6 8 9 / 16 7 10 11\n",
    }),
    csPractice({
      slug: "mock-design",
      title: L("Mock interview: A versioned store and a hit counter", "Пробна співбесіда: Сховище з версіями та лічильник звернень"),
      starter: mockDesign(
        `        List<KeyValuePair<int, string>> list;
        if (!versions.TryGetValue(key, out list)) versions[key] = list = new List<KeyValuePair<int, string>>();
        list.Add(new KeyValuePair<int, string>(timestamp, value));`,
        `        List<KeyValuePair<int, string>> list;
        if (!versions.TryGetValue(key, out list)) return null;
        string result = null;
        foreach (var kv in list) if (kv.Key <= timestamp) result = kv.Value;   // O(n) per call
        return result;`,
        `        ${NOT_DONE}`,
        `        ${NOT_DONE}`,
      ),
      solution: mockDesign(
        `        List<KeyValuePair<int, string>> list;
        if (!versions.TryGetValue(key, out list)) versions[key] = list = new List<KeyValuePair<int, string>>();
        list.Add(new KeyValuePair<int, string>(timestamp, value));`,
        `        List<KeyValuePair<int, string>> list;
        if (!versions.TryGetValue(key, out list)) return null;
        // the first version with a timestamp > the given one; the answer is just before it
        int lo = 0, hi = list.Count;
        while (lo < hi)
        {
            int mid = lo + (hi - lo) / 2;
            if (list[mid].Key <= timestamp) lo = mid + 1; else hi = mid;
        }
        return lo == 0 ? null : list[lo - 1].Value;`,
        `        times.Enqueue(timestamp);`,
        `        while (times.Count > 0 && times.Peek() <= timestamp - 300) times.Dequeue();   // older than 5 minutes
        return times.Count;`,
      ),
      expectedOutput: "|100|120|90|90||\n6 5 4 1 0\n1288888\n",
    }),
    csPractice({
      slug: "mock-merge-contacts",
      title: L("Mock interview: Merging duplicate CRM contacts", "Пробна співбесіда: Злиття дублікатів контактів у CRM"),
      starter: mockMerge(
        `    // treats every contact as a separate person
    return contacts.Select(c => c.Name + " " + string.Join(" ", c.Emails.Select(e => e.ToLowerInvariant()).Distinct().OrderBy(e => e, StringComparer.Ordinal))).ToList();`,
      ),
      solution: mockMerge(
        `    int n = contacts.Count;
    var parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    var owner = new Dictionary<string, int>();            // email -> the first contact that has it
    for (int i = 0; i < n; i++)
        foreach (var raw in contacts[i].Emails)
        {
            var email = raw.ToLowerInvariant();
            int other;
            if (owner.TryGetValue(email, out other))
            {
                int a = Find(parent, i), b = Find(parent, other);
                if (a != b) parent[Math.Max(a, b)] = Math.Min(a, b);   // the earlier contact stays the root
            }
            else owner[email] = i;
        }
    var groups = new SortedDictionary<int, SortedSet<string>>();   // root (the first contact) -> emails
    for (int i = 0; i < n; i++)
    {
        int root = Find(parent, i);
        SortedSet<string> emails;
        if (!groups.TryGetValue(root, out emails)) groups[root] = emails = new SortedSet<string>(StringComparer.Ordinal);
        foreach (var e in contacts[i].Emails) emails.Add(e.ToLowerInvariant());
    }
    return groups.Select(g => (contacts[g.Key].Name + " " + string.Join(" ", g.Value)).TrimEnd()).ToList();`,
      ),
      expectedOutput: "Olena Koval o.koval@gmail.com olena.k@outlook.com olena@contoso.com\nTaras Bondar taras.b@gmail.com taras@fabrikam.com\nIryna Melnyk iryna@contoso.com\nPetro Shevchenko\n1 10002\n",
    }),
  ],
};
