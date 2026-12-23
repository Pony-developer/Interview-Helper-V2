import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Trie ----------

const trieTypes = (insert: string, find: string, collect: string) => `class TrieNode
{
    public readonly Dictionary<char, TrieNode> Children = new Dictionary<char, TrieNode>();
    public bool IsWord;
    public int Count;   // how many inserted words pass through this node
}

class Trie
{
    private readonly TrieNode root = new TrieNode();

    public void Insert(string word)
    {
${insert}
    }

    // The node at the end of the prefix, or null
    private TrieNode Find(string prefix)
    {
${find}
    }

    public bool Contains(string word) { var n = Find(word); return n != null && n.IsWord; }
    public int CountWithPrefix(string prefix) { var n = Find(prefix); return n == null ? 0 : n.Count; }

    // Up to limit words that start with the prefix, in alphabetical order
    public List<string> Suggest(string prefix, int limit)
    {
        var result = new List<string>();
        var node = Find(prefix);
        if (node != null) Collect(node, new StringBuilder(prefix), result, limit);
        return result;
    }

    private void Collect(TrieNode node, StringBuilder current, List<string> result, int limit)
    {
${collect}
    }
}`;

const trie = (insert: string, find: string, collect: string) =>
  program({
    types: trieTypes(insert, find, collect),
    members: "",
    main: `var trie = new Trie();
foreach (var w in new[] { "car", "card", "care", "careful", "cart", "cat", "dog", "do", "card" }) trie.Insert(w);
Console.WriteLine(trie.Contains("car") + " " + trie.Contains("ca") + " " + trie.Contains("careful") + " " + trie.Contains("dot"));
Console.WriteLine(trie.CountWithPrefix("car") + " " + trie.CountWithPrefix("ca") + " " + trie.CountWithPrefix("d") + " " + trie.CountWithPrefix("x") + " " + trie.CountWithPrefix(""));
Console.WriteLine(string.Join(",", trie.Suggest("car", 3)));
Console.WriteLine(string.Join(",", trie.Suggest("do", 10)));
Console.WriteLine("[" + string.Join(",", trie.Suggest("z", 5)) + "]");`,
  });

// ---------- Fenwick tree ----------

const fenwickTypes = (add: string, prefix: string) => `// A Fenwick (binary indexed) tree over positions 0..n-1: point updates and prefix sums in O(log n)
class Fenwick
{
    private readonly long[] tree;   // 1-based inside
    public Fenwick(int n) { tree = new long[n + 1]; }

    public void Add(int index, long delta)
    {
${add}
    }

    // The sum of positions 0..index
    public long PrefixSum(int index)
    {
${prefix}
    }

    public long RangeSum(int from, int to) { return PrefixSum(to) - (from > 0 ? PrefixSum(from - 1) : 0); }
}`;

const fenwick = (add: string, prefix: string, smaller: string) =>
  program({
    types: fenwickTypes(add, prefix),
    members: `// For every element, how many elements to its RIGHT are smaller. Values are 0..max.
static int[] SmallerToTheRight(int[] a, int max)
{
${smaller}
}`,
    main: `var f = new Fenwick(8);
var values = new[] { 5, 3, 7, 9, 6, 4, 1, 2 };
for (int i = 0; i < values.Length; i++) f.Add(i, values[i]);
Console.WriteLine(f.PrefixSum(0) + " " + f.PrefixSum(3) + " " + f.PrefixSum(7) + " " + f.RangeSum(2, 5));
f.Add(3, -9);   // position 3: 9 -> 0
Console.WriteLine(f.RangeSum(2, 5) + " " + f.PrefixSum(7));

Console.WriteLine(string.Join(" ", SmallerToTheRight(new[] { 5, 2, 6, 1 }, 10)));
Console.WriteLine(string.Join(" ", SmallerToTheRight(new[] { 1, 1, 1 }, 1)));

// 200 000 updates and queries
var big = new Fenwick(100000);
long check = 0;
for (int i = 0; i < 100000; i++) big.Add(i, i % 10);
for (int i = 0; i < 100000; i++) check += big.RangeSum(i / 2, i);
Console.WriteLine(check);`,
  });

// ---------- Segment tree ----------

const segmentTypes = (build: string, update: string, query: string) => `// A segment tree for range minimum queries with point updates
class SegmentTree
{
    private readonly int n;
    private readonly int[] tree;   // tree[1] is the root; children of i are 2i and 2i + 1

    public SegmentTree(int[] a)
    {
        n = a.Length;
        tree = new int[4 * Math.Max(1, n)];
        if (n > 0) Build(a, 1, 0, n - 1);
    }

    private void Build(int[] a, int node, int lo, int hi)
    {
${build}
    }

    public void Update(int index, int value) { Update(1, 0, n - 1, index, value); }

    private void Update(int node, int lo, int hi, int index, int value)
    {
${update}
    }

    // The minimum of a[from..to]
    public int Min(int from, int to) { return Min(1, 0, n - 1, from, to); }

    private int Min(int node, int lo, int hi, int from, int to)
    {
${query}
    }
}`;

const segment = (build: string, update: string, query: string) =>
  program({
    types: segmentTypes(build, update, query),
    members: "",
    main: `var a = new[] { 5, 2, 8, 6, 3, 7, 4, 1 };
var st = new SegmentTree(a);
Console.WriteLine(st.Min(0, 7) + " " + st.Min(2, 4) + " " + st.Min(5, 6) + " " + st.Min(3, 3));
st.Update(7, 9);
st.Update(1, 10);
Console.WriteLine(st.Min(0, 7) + " " + st.Min(0, 2) + " " + st.Min(6, 7));

var rnd = new Random(3);
var big = new int[100000];
for (int i = 0; i < big.Length; i++) big[i] = rnd.Next(1000000);
var tree = new SegmentTree(big);
int mismatches = 0;
for (int i = 0; i < 2000; i++)
{
    int lo = rnd.Next(big.Length), hi = Math.Min(big.Length - 1, lo + rnd.Next(300));
    if (i % 3 == 0) { int p = rnd.Next(big.Length), v = rnd.Next(1000000); big[p] = v; tree.Update(p, v); }
    int expected = int.MaxValue;
    for (int j = lo; j <= hi; j++) expected = Math.Min(expected, big[j]);
    if (tree.Min(lo, hi) != expected) mismatches++;
}
Console.WriteLine("mismatches: " + mismatches);`,
  });

export const advancedStructuresModule: ModuleDef = {
  slug: "advanced-structures",
  title: L("Tries, Fenwick trees and segment trees", "Префіксні дерева, дерева Фенвіка та дерева відрізків"),
  slides: [
    lecture("tries", L("Tries: prefix trees", "Trie: префіксні дерева")),
    lecture("range-queries", L("Range queries: Fenwick and segment trees", "Запити на діапазонах: дерева Фенвіка та відрізків")),
    lecture("probabilistic-structures", L("Bloom filters, skip lists and other structures to know by name", "Фільтри Блума, skip list та інші структури, які варто знати на ім'я")),
    quiz("advanced-structures-quiz", L("Quiz: Advanced structures", "Квіз «Просунуті структури»"), [
      q(
        "trie-cost",
        L("What does it cost to check whether a word of length L is in a trie of n words?", "Скільки коштує перевірити, чи є слово довжини L у префіксному дереві з n слів?"),
        [L("O(n)", "O(n)"), L("O(L)", "O(L)"), L("O(log n)", "O(log n)"), L("O(n · L)", "O(n · L)")],
        "b",
        L("O(L), independent of how many words are stored", "O(L), незалежно від кількості збережених слів"),
      ),
      q(
        "trie-vs-hash",
        L("What can a trie do that a `HashSet<string>` can't do efficiently?", "Що вміє префіксне дерево, чого `HashSet<string>` не робить ефективно?"),
        [
          L("Store words", "Зберігати слова"),
          L("Prefix queries", "Запити за префіксом"),
          L("Check exact membership", "Перевіряти точну наявність"),
          L("Use less memory in every case", "Використовувати менше пам'яті в будь-якому випадку"),
        ],
        "b",
        L("Prefix queries: \"all words starting with car\", counting them, autocomplete, longest common prefix", "Запити за префіксом: «усі слова, що починаються з car», їх підрахунок, автодоповнення, найдовший спільний префікс"),
      ),
      q(
        "prefix-vs-fenwick",
        L("When do you need a Fenwick tree instead of a plain prefix-sum array?", "Коли потрібне дерево Фенвіка замість звичайного масиву префіксних сум?"),
        [
          L("Never", "Ніколи"),
          L("When values change between queries", "Коли значення змінюються між запитами"),
          L("When the array is sorted", "Коли масив відсортовано"),
          L("When there are no updates", "Коли оновлень немає"),
        ],
        "b",
        L(
            "When values change between queries: a prefix array needs O(n) per update, a Fenwick tree O(log n) for both updates and queries",
            "Коли значення змінюються між запитами: масив префіксів потребує O(n) на оновлення, дерево Фенвіка — O(log n) і на оновлення, і на запити",
          ),
      ),
      q(
        "lowbit",
        L("In a Fenwick tree, what does `i & -i` give?", "Що дає `i & -i` у дереві Фенвіка?"),
        [
          L("The lowest set bit of i", "Наймолодший встановлений біт i"),
          L("Always zero", "Завжди нуль"),
          L("The parity of i", "Парність i"),
          L("The highest set bit", "Найстарший встановлений біт"),
        ],
        "a",
        L("The lowest set bit of i: the size of the range that tree[i] covers", "Наймолодший встановлений біт i: розмір діапазону, який покриває tree[i]"),
      ),
      q(
        "segment",
        L("What can a segment tree do that a Fenwick tree can't easily?", "Що вміє дерево відрізків, чого дерево Фенвіка не робить легко?"),
        [
          L("Range minimum/maximum", "Мінімум/максимум на діапазоні"),
          L("Prefix sums", "Префіксні суми"),
          L("Point updates", "Точкові оновлення"),
          L("Nothing", "Нічого"),
        ],
        "a",
        L(
            "Range minimum/maximum (and any associative operation) with updates, and range updates with lazy propagation",
            "Мінімум/максимум на діапазоні (та будь-яка асоціативна операція) з оновленнями, а також оновлення діапазонів із лінивим поширенням",
          ),
      ),
      q(
        "bloom",
        L("A Bloom filter says an item is present. What does that mean?", "Фільтр Блума каже, що елемент є. Що це означає?"),
        [
          L("It's definitely present", "Він точно є"),
          L("It's probably present", "Він, ймовірно, є"),
          L("It's definitely absent", "Його точно немає"),
          L("The filter is full", "Фільтр заповнений"),
        ],
        "b",
        L("It's probably present (false positives are possible); \"absent\" answers are always correct", "Він, ймовірно, є (хибнопозитивні відповіді можливі); відповіді «немає» завжди правильні"),
      ),
      q(
        "segment-size",
        L("Why is a segment tree array usually allocated with 4n elements?", "Чому масив дерева відрізків зазвичай виділяють на 4n елементів?"),
        [
          L("To store four values per position", "Щоб зберігати чотири значення на позицію"),
          L("Child indexes can reach almost 4n", "Індекси дітей можуть сягати майже 4n"),
          L("It's a .NET requirement", "Цього вимагає .NET"),
          L("For lazy deletion", "Для лінивого видалення"),
        ],
        "b",
        L(
            "With the 1-based layout (children of i at 2i and 2i + 1), indexes can reach almost 4n when n is not a power of two",
            "З нумерацією від 1 (діти i на 2i і 2i + 1) індекси можуть сягати майже 4n, коли n не є степенем двійки",
          ),
      ),
    ]),
    csPractice({
      slug: "trie-practice",
      title: L("Practice: A trie with autocomplete", "Практика: Префіксне дерево з автодоповненням"),
      starter: trie(`        ${NOT_DONE}`, `        ${NOT_DONE}`, `        ${NOT_DONE}`),
      solution: trie(
        `        if (Contains(word)) return;                 // count every word once
        var node = root;
        node.Count++;
        foreach (var c in word)
        {
            TrieNode next;
            if (!node.Children.TryGetValue(c, out next)) node.Children[c] = next = new TrieNode();
            node = next;
            node.Count++;
        }
        node.IsWord = true;`,
        `        var node = root;
        foreach (var c in prefix)
            if (!node.Children.TryGetValue(c, out node)) return null;
        return node;`,
        `        if (result.Count >= limit) return;
        if (node.IsWord) result.Add(current.ToString());
        foreach (var c in node.Children.Keys.OrderBy(k => k))
        {
            current.Append(c);
            Collect(node.Children[c], current, result, limit);
            current.Length--;
            if (result.Count >= limit) return;
        }`,
      ),
      expectedOutput: "True False True False\n5 6 2 0 8\ncar,card,care\ndo,dog\n[]\n",
    }),
    csPractice({
      slug: "fenwick-practice",
      title: L("Practice: A Fenwick tree", "Практика: Дерево Фенвіка"),
      starter: fenwick(`        ${NOT_DONE}`, `        ${NOT_DONE}`, NOT_DONE),
      solution: fenwick(
        `        for (int i = index + 1; i < tree.Length; i += i & -i) tree[i] += delta;`,
        `        long sum = 0;
        for (int i = index + 1; i > 0; i -= i & -i) sum += tree[i];
        return sum;`,
        `    var seen = new Fenwick(max + 1);           // how many of each value we've seen so far
    var result = new int[a.Length];
    for (int i = a.Length - 1; i >= 0; i--)      // walk from the right
    {
        result[i] = a[i] == 0 ? 0 : (int)seen.PrefixSum(a[i] - 1);
        seen.Add(a[i], 1);
    }
    return result;`,
      ),
      expectedOutput: "5 24 37 26\n17 28\n2 1 1 0\n0 0 0\n11250450000\n",
    }),
    csPractice({
      slug: "segment-tree-practice",
      title: L("Practice: A segment tree for range minimum", "Практика: Дерево відрізків для мінімуму на діапазоні"),
      starter: segment(`        ${NOT_DONE}`, `        ${NOT_DONE}`, `        ${NOT_DONE}`),
      solution: segment(
        `        if (lo == hi) { tree[node] = a[lo]; return; }
        int mid = (lo + hi) / 2;
        Build(a, 2 * node, lo, mid);
        Build(a, 2 * node + 1, mid + 1, hi);
        tree[node] = Math.Min(tree[2 * node], tree[2 * node + 1]);`,
        `        if (lo == hi) { tree[node] = value; return; }
        int mid = (lo + hi) / 2;
        if (index <= mid) Update(2 * node, lo, mid, index, value);
        else Update(2 * node + 1, mid + 1, hi, index, value);
        tree[node] = Math.Min(tree[2 * node], tree[2 * node + 1]);`,
        `        if (to < lo || hi < from) return int.MaxValue;        // no overlap
        if (from <= lo && hi <= to) return tree[node];         // fully inside
        int mid = (lo + hi) / 2;
        return Math.Min(Min(2 * node, lo, mid, from, to), Min(2 * node + 1, mid + 1, hi, from, to));`,
      ),
      expectedOutput: "1 3 4 6\n3 5 4\nmismatches: 0\n",
    }),
  ],
};
