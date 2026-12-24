import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";
import { TREE_BUILD, TREE_NODE } from "./trees";

const NOT_DONE = "throw new NotImplementedException();";

const INORDER = `static string Inorder(TreeNode node)
{
    var parts = new List<string>();
    var stack = new Stack<TreeNode>();
    while (node != null || stack.Count > 0)
    {
        while (node != null) { stack.Push(node); node = node.Left; }
        node = stack.Pop();
        parts.Add(node.Value.ToString());
        node = node.Right;
    }
    return string.Join(" ", parts);
}`;

// ---------- Insert, search, delete ----------

const operations = (insert: string, contains: string, delete_: string) =>
  program({
    types: TREE_NODE,
    members: `${INORDER}

// Returns the root of the tree with value inserted (duplicates are ignored)
static TreeNode Insert(TreeNode node, int value)
{
${insert}
}

static bool Contains(TreeNode node, int value)
{
${contains}
}

// Returns the root of the tree with value removed (if it was there)
static TreeNode Delete(TreeNode node, int value)
{
${delete_}
}

static int Height(TreeNode n) { return n == null ? 0 : 1 + Math.Max(Height(n.Left), Height(n.Right)); }`,
    main: `TreeNode root = null;
foreach (var v in new[] { 50, 30, 70, 20, 40, 60, 80, 35, 45, 65 }) root = Insert(root, v);
root = Insert(root, 40);
Console.WriteLine(Inorder(root));
Console.WriteLine(Contains(root, 45) + " " + Contains(root, 55) + " " + Contains(null, 1));

root = Delete(root, 20);   // a leaf
Console.WriteLine(Inorder(root));
root = Delete(root, 30);   // one child (40) since 20 is gone
Console.WriteLine(Inorder(root) + " | root=" + root.Value + " left=" + root.Left.Value);
root = Delete(root, 50);   // the root, with two children
Console.WriteLine(Inorder(root) + " | root=" + root.Value);
root = Delete(root, 99);   // absent
Console.WriteLine(Inorder(root));

// sorted inserts make a chain; shuffled inserts keep it shallow
TreeNode sorted = null, shuffled = null;
for (int i = 0; i < 1000; i++) sorted = Insert(sorted, i);
for (int i = 0; i < 1000; i++) shuffled = Insert(shuffled, (int)((long)i * 7919 % 1000));
Console.WriteLine("height after sorted inserts: " + Height(sorted) + ", after shuffled: " + Height(shuffled));`,
  });

// ---------- BST queries ----------

const queries = (valid: string, kth: string, floor: string, rangeSum: string) =>
  program({
    types: TREE_NODE,
    members: `${TREE_BUILD}

static bool IsValidBst(TreeNode root)
{
${valid}
}

// The k-th smallest value (k = 1 is the minimum)
static int KthSmallest(TreeNode root, int k)
{
${kth}
}

// The largest value <= x, or null
static int? Floor(TreeNode node, int x)
{
${floor}
}

// The sum of all values in [lo, hi]; skip subtrees that can't contain any
static long RangeSum(TreeNode node, int lo, int hi)
{
${rangeSum}
}`,
    main: `Console.WriteLine(IsValidBst(Build(2, 1, 3)) + " " + IsValidBst(Build(5, 1, 4, null, null, 3, 6)) + " " + IsValidBst(Build(5, 4, 6, null, null, 3, 7)));
Console.WriteLine(IsValidBst(Build(2147483647)) + " " + IsValidBst(Build(-2147483648, null, 2147483647)) + " " + IsValidBst(Build(1, 1)));

//          8
//       /     \\
//      4       12
//     / \\     /  \\
//    2   6   10   14
var t = Build(8, 4, 12, 2, 6, 10, 14);
Console.WriteLine(KthSmallest(t, 1) + " " + KthSmallest(t, 4) + " " + KthSmallest(t, 7));
foreach (var x in new[] { 9, 8, 1, 100, 5 })
{
    var f = Floor(t, x);
    Console.Write((f.HasValue ? f.Value.ToString() : "none") + " ");
}
Console.WriteLine();
Console.WriteLine(RangeSum(t, 5, 11) + " " + RangeSum(t, 0, 100) + " " + RangeSum(t, 15, 20));`,
  });

// ---------- Sorted collections ----------

const sortedCollections = (book: string, nearby: string) =>
  program({
    types: `class Calendar
{
    // start -> end of every booking; a booking is [start, end)
    private readonly SortedDictionary<int, int> bookings = new SortedDictionary<int, int>();
    private readonly SortedSet<int> starts = new SortedSet<int>();

    // A sentinel: an empty booking before all others, so a search always finds something
    public Calendar()
    {
        starts.Add(int.MinValue);
        bookings[int.MinValue] = int.MinValue;
    }

    // Books [start, end) if it doesn't overlap an existing booking. O(log n) lookups with the sorted set.
    public bool Book(int start, int end)
    {
${book}
    }
}`,
    members: `// Are there two different indexes i, j with |i - j| <= k and |a[i] - a[j]| <= t?
static bool NearbyAlmostDuplicate(int[] a, int k, int t)
{
${nearby}
}`,
    main: `var cal = new Calendar();
foreach (var b in new[] { new[] { 10, 20 }, new[] { 15, 25 }, new[] { 20, 30 }, new[] { 5, 10 }, new[] { 5, 15 }, new[] { 30, 31 }, new[] { 0, 5 }, new[] { 1, 2 } })
    Console.Write(cal.Book(b[0], b[1]) + " ");
Console.WriteLine();

Console.WriteLine(NearbyAlmostDuplicate(new[] { 1, 2, 3, 1 }, 3, 0));
Console.WriteLine(NearbyAlmostDuplicate(new[] { 1, 5, 9, 1, 5, 9 }, 2, 3));
Console.WriteLine(NearbyAlmostDuplicate(new[] { 1, 0, 1, 1 }, 1, 2));
Console.WriteLine(NearbyAlmostDuplicate(new[] { -2147483648, 2147483647 }, 1, 1));
var big = new int[50000];
for (int i = 0; i < big.Length; i++) big[i] = i * 10;
Console.WriteLine(NearbyAlmostDuplicate(big, 1000, 9) + " " + NearbyAlmostDuplicate(big, 1000, 10));`,
  });

export const bstModule: ModuleDef = {
  slug: "bst",
  title: L("Binary search trees and balanced trees", "Дерева пошуку та збалансовані дерева"),
  slides: [
    lecture("bst-basics", L("Binary search trees", "Бінарні дерева пошуку")),
    lecture("balanced-trees", L("Balanced trees: AVL, red-black, B-trees", "Збалансовані дерева: AVL, червоно-чорні, B-дерева")),
    lecture("sorted-collections", L("SortedSet and SortedDictionary in practice", "SortedSet і SortedDictionary на практиці")),
    quiz("bst-quiz", L("Quiz: Search trees", "Квіз «Дерева пошуку»"), [
      q(
        "property",
        L("What is the binary search tree property?", "Яка властивість бінарного дерева пошуку?"),
        [
          L("Every node is smaller than its children", "Кожен вузол менший за своїх дітей"),
          L(
            "For every node, all values in its left subtree are smaller and all values in its right subtree are larger",
            "Для кожного вузла всі значення в лівому піддереві менші, а всі значення в правому — більші",
          ),
          L("Each node's left child is smaller and right child larger (checking only the children is enough)", "Ліва дитина кожного вузла менша, а права більша (досить перевірити лише дітей)"),
          L("The tree is complete", "Дерево завершене"),
        ],
        "b",
      ),
      q(
        "inorder-sorted",
        L("Which traversal of a BST lists its values in sorted order?", "Який обхід дерева пошуку дає значення у відсортованому порядку?"),
        [L("Preorder", "Прямий"), L("Inorder", "Симетричний"), L("Postorder", "Зворотний"), L("Level order", "За рівнями")],
        "b",
      ),
      q(
        "degenerate",
        L("You insert 1, 2, 3, …, n into a plain (unbalanced) BST. What happens?", "Ви вставляєте 1, 2, 3, …, n у звичайне (незбалансоване) дерево пошуку. Що станеться?"),
        [
          L("It stays balanced automatically", "Воно автоматично лишається збалансованим"),
          L("It becomes a chain of height n", "Воно стає ланцюжком висоти n"),
          L("Insertion throws an exception", "Вставка кидає виняток"),
          L("Its height becomes log n", "Його висота стає log n"),
        ],
        "b",
        L("It becomes a chain of height n: search, insert and delete degrade to O(n)", "Воно стає ланцюжком висоти n: пошук, вставка й видалення деградують до O(n)"),
      ),
      q(
        "delete-two",
        L("How do you delete a node that has two children?", "Як видалити вузол, що має двох дітей?"),
        [
          L("Replace it with its in-order successor", "Замінити його наступником за порядком"),
          L("Delete the whole subtree", "Видалити все піддерево"),
          L("It's impossible", "Це неможливо"),
          L("Swap it with the root", "Переставити його з коренем"),
        ],
        "a",
        L(
            "Replace its value with its in-order successor (the minimum of the right subtree) and delete that successor, which has at most one child",
            "Замінити його значення наступником у симетричному порядку (мінімумом правого піддерева) і видалити цього наступника, у якого щонайбільше одна дитина",
          ),
      ),
      q(
        "validate",
        L("Why is checking `left.Value < node.Value < right.Value` at every node not enough to validate a BST?", "Чому перевірки `left.Value < node.Value < right.Value` у кожному вузлі недостатньо, щоб перевірити дерево пошуку?"),
        [
          L("A deeper value may break an ancestor's limit", "Глибше значення може порушити межу предка"),
          L("It is enough", "Цього достатньо"),
          L("Because of integer overflow only", "Лише через переповнення цілих"),
          L("Because leaves have no children", "Бо листки не мають дітей"),
        ],
        "a",
        L(
            "A value deep in the left subtree may still be larger than an ancestor. Pass the allowed (min, max) range down, or check that the inorder sequence is strictly increasing",
            "Значення глибоко в лівому піддереві все одно може бути більшим за предка. Передавайте вниз допустимий діапазон (min, max) або перевіряйте, що симетричний обхід строго зростає",
          ),
      ),
      q(
        "red-black",
        L("Which balanced tree is used inside `SortedSet<T>` and `SortedDictionary<,>`?", "Яке збалансоване дерево використовується всередині `SortedSet<T>` і `SortedDictionary<,>`?"),
        [L("AVL tree", "AVL-дерево"), L("Red-black tree", "Червоно-чорне дерево"), L("B+ tree", "B+-дерево"), L("Splay tree", "Розширюване (splay) дерево")],
        "b",
      ),
      q(
        "btree",
        L("Why do databases index with B-trees (B+ trees) rather than binary trees?", "Чому бази даних будують індекси на B-деревах (B+), а не на бінарних?"),
        [
          L("They are shallow, so few pages are read", "Вони неглибокі, тож читається мало сторінок"),
          L("B-trees use less CPU per comparison", "B-дерева витрачають менше процесора на порівняння"),
          L("Binary trees can't store strings", "Бінарні дерева не можуть зберігати рядки"),
          L("B-trees are always unbalanced", "B-дерева завжди незбалансовані"),
        ],
        "a",
        L(
            "A node holds hundreds of keys and fills a whole disk page, so the tree is only 3–4 levels deep: few page reads per lookup. Leaves are linked for fast range scans",
            "Вузол тримає сотні ключів і займає цілу сторінку диска, тож дерево має лише 3–4 рівні: мало читань сторінок на пошук. Листки зв'язані для швидкого перегляду діапазонів",
          ),
      ),
      q(
        "sorted-vs-hash",
        L("When should you choose `SortedDictionary` over `Dictionary`?", "Коли варто обрати `SortedDictionary` замість `Dictionary`?"),
        [
          L("Always: it's faster", "Завжди: він швидший"),
          L("When you need keys in order", "Коли ключі потрібні за порядком"),
          L("When keys are strings", "Коли ключі — рядки"),
          L("Never", "Ніколи"),
        ],
        "b",
        L(
            "When you need keys in order, min/max, or \"the nearest key to x\"; you pay O(log n) per operation instead of O(1)",
            "Коли потрібні ключі по порядку, мінімум/максимум чи «найближчий до x ключ»; платите O(log n) на операцію замість O(1)",
          ),
      ),
      q(
        "view-count",
        L(
          "`set` is a `SortedSet<int>` with a million elements. Which call is O(n), not O(log n), on modern .NET?",
          "`set` — це `SortedSet<int>` на мільйон елементів. Який виклик у сучасному .NET коштує O(n), а не O(log n)?",
        ),
        [
          L("`set.GetViewBetween(0, x).Max`", "`set.GetViewBetween(0, x).Max`"),
          L("`set.Contains(x)`", "`set.Contains(x)`"),
          L("`set.Remove(x)`", "`set.Remove(x)`"),
          L("`set.GetViewBetween(0, x).Count`", "`set.GetViewBetween(0, x).Count`"),
        ],
        "d",
        L(
          "`Count` of a view walks every element in the range, and LINQ's `Any()` calls it too. Use `Min` / `Max` with a sentinel instead",
          "`Count` подання перебирає всі елементи діапазону, і LINQ-метод `Any()` теж його викликає. Натомість беріть `Min` / `Max` із вартовим",
        ),
      ),
    ]),
    csPractice({
      slug: "bst-operations",
      title: L("Practice: Insert, search and delete in a BST", "Практика: Вставка, пошук і видалення в дереві пошуку"),
      starter: operations(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: operations(
        `    if (node == null) return new TreeNode(value);
    if (value < node.Value) node.Left = Insert(node.Left, value);
    else if (value > node.Value) node.Right = Insert(node.Right, value);
    return node;`,
        `    while (node != null)
    {
        if (value == node.Value) return true;
        node = value < node.Value ? node.Left : node.Right;
    }
    return false;`,
        `    if (node == null) return null;
    if (value < node.Value) node.Left = Delete(node.Left, value);
    else if (value > node.Value) node.Right = Delete(node.Right, value);
    else
    {
        if (node.Left == null) return node.Right;    // zero or one child: lift the other one up
        if (node.Right == null) return node.Left;
        var successor = node.Right;                  // two children: the smallest value on the right
        while (successor.Left != null) successor = successor.Left;
        node.Value = successor.Value;
        node.Right = Delete(node.Right, successor.Value);
    }
    return node;`,
      ),
      expectedOutput: "20 30 35 40 45 50 60 65 70 80\nTrue False False\n30 35 40 45 50 60 65 70 80\n35 40 45 50 60 65 70 80 | root=50 left=40\n35 40 45 60 65 70 80 | root=60\n35 40 45 60 65 70 80\nheight after sorted inserts: 1000, after shuffled: 26\n",
    }),
    csPractice({
      slug: "bst-queries",
      title: L("Practice: Validate, k-th smallest, floor, range sum", "Практика: Перевірка, k-тий найменший, floor, сума діапазону"),
      starter: queries(
        `    // only compares each node with its children: not enough!
    var stack = new Stack<TreeNode>();
    if (root != null) stack.Push(root);
    while (stack.Count > 0)
    {
        var n = stack.Pop();
        if (n.Left != null) { if (n.Left.Value >= n.Value) return false; stack.Push(n.Left); }
        if (n.Right != null) { if (n.Right.Value <= n.Value) return false; stack.Push(n.Right); }
    }
    return true;`,
        NOT_DONE,
        NOT_DONE,
        NOT_DONE,
      ),
      solution: queries(
        `    return Valid(root, long.MinValue, long.MaxValue);
}

// every value in this subtree must be strictly between min and max
static bool Valid(TreeNode node, long min, long max)
{
    if (node == null) return true;
    if (node.Value <= min || node.Value >= max) return false;
    return Valid(node.Left, min, node.Value) && Valid(node.Right, node.Value, max);`,
        `    var stack = new Stack<TreeNode>();
    var node = root;
    while (true)
    {
        while (node != null) { stack.Push(node); node = node.Left; }
        node = stack.Pop();
        if (--k == 0) return node.Value;
        node = node.Right;
    }`,
        `    int? best = null;
    while (node != null)
    {
        if (node.Value == x) return x;
        if (node.Value < x) { best = node.Value; node = node.Right; }   // a candidate; maybe a bigger one on the right
        else node = node.Left;
    }
    return best;`,
        `    if (node == null) return 0;
    if (node.Value < lo) return RangeSum(node.Right, lo, hi);     // everything on the left is even smaller
    if (node.Value > hi) return RangeSum(node.Left, lo, hi);
    return node.Value + RangeSum(node.Left, lo, hi) + RangeSum(node.Right, lo, hi);`,
      ),
      expectedOutput: "True False False\nTrue True False\n2 8 14\n8 8 none 14 4\n24 56 0\n",
    }),
    csPractice({
      slug: "sorted-collections-practice",
      title: L("Practice: A booking calendar and nearby duplicates", "Практика: Календар бронювань і близькі дублікати"),
      starter: sortedCollections(
        `        bookings[start] = end;
        starts.Add(start);
        return true;`,
        `    for (int i = 0; i < a.Length; i++)
        for (int j = i + 1; j <= i + k && j < a.Length; j++)
            if (Math.Abs((long)a[i] - a[j]) <= t) return true;
    return false;`,
      ),
      solution: sortedCollections(
        `        // the last booking that starts before end must end at or before start
        int previous = starts.GetViewBetween(int.MinValue, end - 1).Max;
        if (bookings[previous] > start) return false;
        bookings[start] = end;
        starts.Add(start);
        return true;`,
        `    // the last k values, sorted; for each new value look for one within [x - t, x + t]
    var window = new SortedSet<long>();
    for (int i = 0; i < a.Length; i++)
    {
        long x = a[i];
        if (window.GetViewBetween(x - t, x + t).Count > 0) return true;
        window.Add(x);
        if (i >= k) window.Remove(a[i - k]);
    }
    return false;`,
      ),
      expectedOutput: "True False True True False True True False\nTrue\nFalse\nTrue\nFalse\nFalse True\n",
    }),
  ],
};
