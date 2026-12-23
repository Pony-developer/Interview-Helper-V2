import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

export const TREE_NODE = `class TreeNode
{
    public int Value;
    public TreeNode Left, Right;
    public TreeNode(int value) { Value = value; }
}`;

/** Builds a tree from a level-order array with nulls for missing children, like "[3,9,20,null,null,15,7]". */
export const TREE_BUILD = `static TreeNode Build(params int?[] values)
{
    if (values.Length == 0 || values[0] == null) return null;
    var root = new TreeNode(values[0].Value);
    var queue = new Queue<TreeNode>();
    queue.Enqueue(root);
    int i = 1;
    while (i < values.Length)
    {
        var node = queue.Dequeue();
        if (i < values.Length && values[i] != null) { node.Left = new TreeNode(values[i].Value); queue.Enqueue(node.Left); }
        i++;
        if (i < values.Length && values[i] != null) { node.Right = new TreeNode(values[i].Value); queue.Enqueue(node.Right); }
        i++;
    }
    return root;
}`;

// ---------- Traversals ----------

const traversals = (pre: string, inorder: string, post: string, levels: string) =>
  program({
    types: TREE_NODE,
    members: `${TREE_BUILD}

// Recursive: node, left, right
static void Preorder(TreeNode node, List<int> output)
{
${pre}
}

// Iterative, with an explicit stack: left, node, right
static List<int> InorderIterative(TreeNode root)
{
${inorder}
}

// Recursive: left, right, node
static void Postorder(TreeNode node, List<int> output)
{
${post}
}

// Breadth-first: one list per level, top to bottom, left to right
static List<List<int>> Levels(TreeNode root)
{
${levels}
}`,
    main: `//        1
//      /   \\
//     2     3
//    / \\     \\
//   4   5     6
//      /
//     7
var root = Build(1, 2, 3, 4, 5, null, 6, null, null, 7);
var pre = new List<int>(); Preorder(root, pre);
var post = new List<int>(); Postorder(root, post);
Console.WriteLine("pre:  " + string.Join(" ", pre));
Console.WriteLine("in:   " + string.Join(" ", InorderIterative(root)));
Console.WriteLine("post: " + string.Join(" ", post));
Console.WriteLine("levels: " + string.Join(" | ", Levels(root).Select(l => string.Join(" ", l))));
Console.WriteLine("empty: " + InorderIterative(null).Count + " " + Levels(null).Count);

// a "tree" that is really a 100 000-node chain: recursion this deep may overflow the stack, the explicit stack won't
TreeNode chain = null;
for (int i = 100000; i >= 1; i--) { var n = new TreeNode(i); n.Left = chain; chain = n; }
var order = InorderIterative(chain);
Console.WriteLine("chain: " + order.Count + " first=" + order[0] + " last=" + order[order.Count - 1]);`,
  });

// ---------- Properties ----------

const properties = (depth: string, balanced: string, diameter: string, symmetric: string, pathSum: string) =>
  program({
    types: TREE_NODE,
    members: `${TREE_BUILD}

static int MaxDepth(TreeNode node)
{
${depth}
}

// Balanced: at every node, the heights of the two subtrees differ by at most 1. O(n), not O(n²).
static bool IsBalanced(TreeNode root)
{
${balanced}
}

// The number of edges on the longest path between any two nodes
static int Diameter(TreeNode root)
{
${diameter}
}

// Is the tree a mirror image of itself?
static bool IsSymmetric(TreeNode root)
{
${symmetric}
}

// Is there a root-to-leaf path whose values add up to target?
static bool HasPathSum(TreeNode node, int target)
{
${pathSum}
}`,
    main: `var a = Build(3, 9, 20, null, null, 15, 7);
var b = Build(1, 2, 2, 3, 3, null, null, 4, 4);
var c = Build(1, 2, 3, 4, 5);
var mirror = Build(1, 2, 2, 3, 4, 4, 3);
var notMirror = Build(1, 2, 2, null, 3, null, 3);
Console.WriteLine("depth: " + MaxDepth(a) + " " + MaxDepth(b) + " " + MaxDepth(null));
Console.WriteLine("balanced: " + IsBalanced(a) + " " + IsBalanced(b) + " " + IsBalanced(null));
Console.WriteLine("diameter: " + Diameter(c) + " " + Diameter(b) + " " + Diameter(Build(1)));
Console.WriteLine("symmetric: " + IsSymmetric(mirror) + " " + IsSymmetric(notMirror) + " " + IsSymmetric(null));
var p = Build(5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1);
Console.WriteLine("path sum: " + HasPathSum(p, 22) + " " + HasPathSum(p, 26) + " " + HasPathSum(p, 18) + " " + HasPathSum(p, 9) + " " + HasPathSum(null, 0));`,
  });

// ---------- Serialize and LCA ----------

const serializeLca = (serialize: string, deserialize: string, lca: string) =>
  program({
    types: TREE_NODE,
    members: `${TREE_BUILD}

// Preorder with "#" for a missing child, comma-separated: the tree [1,2,3,null,null,4,5] is "1,2,#,#,3,4,#,#,5,#,#"
static string Serialize(TreeNode root)
{
    var sb = new StringBuilder();
    Write(root, sb);
    return sb.ToString().TrimEnd(',');
}

static void Write(TreeNode node, StringBuilder sb)
{
${serialize}
}

static TreeNode Deserialize(string data)
{
    var tokens = new Queue<string>(data.Split(','));
    return Read(tokens);
}

static TreeNode Read(Queue<string> tokens)
{
${deserialize}
}

// The lowest node that has both p and q as descendants (a node is a descendant of itself); both are in the tree
static TreeNode Lca(TreeNode node, int p, int q)
{
${lca}
}`,
    main: `var root = Build(1, 2, 3, null, null, 4, 5);
var text = Serialize(root);
Console.WriteLine(text);
Console.WriteLine(Serialize(Deserialize(text)) == text);
Console.WriteLine("[" + Serialize(null) + "] " + (Deserialize(Serialize(null)) == null));
var big = Build(-10, 20, 30, null, -40, 50);
Console.WriteLine(Serialize(Deserialize(Serialize(big))));

var t = Build(3, 5, 1, 6, 2, 0, 8, null, null, 7, 4);
Console.WriteLine(Lca(t, 5, 1).Value + " " + Lca(t, 5, 4).Value + " " + Lca(t, 6, 4).Value + " " + Lca(t, 7, 8).Value + " " + Lca(t, 0, 0).Value);`,
  });

export const treesModule: ModuleDef = {
  slug: "trees",
  title: L("Binary trees", "Бінарні дерева"),
  slides: [
    lecture("trees-intro", L("Trees and their vocabulary", "Дерева та їхній словник")),
    lecture("tree-traversals", L("Traversals: depth-first and breadth-first", "Обходи: у глибину й у ширину")),
    lecture("tree-recursion", L("Solving tree problems recursively", "Задачі на дерева рекурсією")),
    quiz("trees-quiz", L("Quiz: Binary trees", "Квіз «Бінарні дерева»"), [
      q(
        "height",
        L("What is the height of a balanced binary tree with n nodes, and of a degenerate one?", "Яка висота збалансованого бінарного дерева з n вузлів і виродженого?"),
        [L("Both O(n)", "Обидва O(n)"), L("O(log n) and O(n)", "O(log n) і O(n)"), L("Both O(log n)", "Обидва O(log n)"), L("Balanced O(√n)", "Збалансоване O(√n)")],
        "b",
        L("Balanced O(log n); degenerate (a chain) O(n)", "Збалансоване O(log n); вироджене (ланцюжок) O(n)"),
      ),
      q(
        "inorder",
        L("For the tree with root 1, left child 2 and right child 3, what are the preorder, inorder and postorder?", "Для дерева з коренем 1, лівим нащадком 2 і правим 3 — які прямий, симетричний і зворотний обходи?"),
        [L("1 2 3 / 2 1 3 / 2 3 1", "1 2 3 / 2 1 3 / 2 3 1"), L("1 2 3 / 1 2 3 / 1 2 3", "1 2 3 / 1 2 3 / 1 2 3"), L("2 1 3 / 1 2 3 / 3 2 1", "2 1 3 / 1 2 3 / 3 2 1"), L("1 3 2 / 2 1 3 / 3 1 2", "1 3 2 / 2 1 3 / 3 1 2")],
        "a",
      ),
      q(
        "bfs",
        L("Which structure does a level-order (breadth-first) traversal use?", "Яку структуру використовує обхід за рівнями (у ширину)?"),
        [L("A stack", "Стек"), L("A queue", "Черга"), L("A heap", "Купа"), L("A hash set", "Хеш-множина")],
        "b",
      ),
      q(
        "balanced-n2",
        L(
          "`IsBalanced` calls `Height(left)` and `Height(right)` at every node, and `Height` recurses all the way down. Why is it slow and how is it fixed?",
          "`IsBalanced` викликає `Height(left)` і `Height(right)` у кожному вузлі, а `Height` рекурсує до самого низу. Чому це повільно і як виправити?",
        ),
        [
          L("Heights are recomputed for every ancestor: O(n²) on a chain", "Висоти перераховуються для кожного предка: O(n²) на ланцюжку"),
          L("It's fine, it's O(n log n) always", "Усе гаразд, це завжди O(n log n)"),
          L("Use a level-order traversal instead", "Замінити на обхід за рівнями"),
          L("Cache heights in a static `Dictionary<int, int>` keyed by value", "Кешувати висоти в статичному `Dictionary<int, int>` за значенням"),
        ],
        "a",
        L(
            "Heights are recomputed for every ancestor: O(n²) on a chain. Compute height and balance in one post-order pass, returning −1 for \"unbalanced\": O(n)",
            "Висоти перераховуються для кожного предка: O(n²) на ланцюжку. Рахуйте висоту й збалансованість за один зворотний обхід, повертаючи −1 для «незбалансоване»: O(n)",
          ),
      ),
      q(
        "diameter",
        L("Does the diameter (longest path between two nodes) always pass through the root?", "Чи завжди діаметр (найдовший шлях між двома вузлами) проходить через корінь?"),
        [
          L("Yes, by definition", "Так, за означенням"),
          L("No: it may lie entirely in one subtree", "Ні: він може лежати повністю в одному піддереві"),
          L("Only in balanced trees", "Лише в збалансованих деревах"),
          L("Only if the tree has an even number of nodes", "Лише якщо в дереві парна кількість вузлів"),
        ],
        "b",
        L(
            "No: it may lie entirely in one subtree. At every node compute `leftHeight + rightHeight` and keep the maximum",
            "Ні: він може лежати повністю в одному піддереві. У кожному вузлі рахуйте `leftHeight + rightHeight` і зберігайте максимум",
          ),
      ),
      q(
        "serialize",
        L("Why does serializing a tree as a plain preorder list `1,2,3` not work, and what fixes it?", "Чому серіалізація дерева простим прямим обходом `1,2,3` не працює і що це виправляє?"),
        [
          L("Different trees share the same preorder", "Різні дерева мають однаковий прямий обхід"),
          L("Numbers can't be separated by commas", "Числа не можна розділяти комами"),
          L("Preorder loses the values", "Прямий обхід втрачає значення"),
          L("It works fine", "Усе працює"),
        ],
        "a",
        L(
            "Different trees share the same preorder (3 could be a child of 2 or of 1). Writing a marker like `#` for every missing child makes it unambiguous",
            "Різні дерева мають однаковий прямий обхід (3 може бути нащадком 2 або 1). Маркер на кшталт `#` для кожного відсутнього нащадка робить запис однозначним",
          ),
      ),
      q(
        "dotnet",
        L("Which .NET collections are trees inside? Choose all that apply.", "Які колекції .NET усередині є деревами? Оберіть усі правильні варіанти."),
        [L("`SortedSet<T>`", "`SortedSet<T>`"), L("`SortedDictionary<TKey, TValue>`", "`SortedDictionary<TKey, TValue>`"), L("`Dictionary<TKey, TValue>`", "`Dictionary<TKey, TValue>`"), L("`List<T>`", "`List<T>`")],
        ["a", "b"],
      ),
    ]),
    csPractice({
      slug: "tree-traversals-practice",
      title: L("Practice: Four traversals", "Практика: Чотири обходи"),
      starter: traversals(NOT_DONE, NOT_DONE, NOT_DONE, NOT_DONE),
      solution: traversals(
        `    if (node == null) return;
    output.Add(node.Value);
    Preorder(node.Left, output);
    Preorder(node.Right, output);`,
        `    var result = new List<int>();
    var stack = new Stack<TreeNode>();
    var node = root;
    while (node != null || stack.Count > 0)
    {
        while (node != null) { stack.Push(node); node = node.Left; }   // go as far left as possible
        node = stack.Pop();
        result.Add(node.Value);
        node = node.Right;
    }
    return result;`,
        `    if (node == null) return;
    Postorder(node.Left, output);
    Postorder(node.Right, output);
    output.Add(node.Value);`,
        `    var levels = new List<List<int>>();
    if (root == null) return levels;
    var queue = new Queue<TreeNode>();
    queue.Enqueue(root);
    while (queue.Count > 0)
    {
        int size = queue.Count;              // exactly the nodes of the current level
        var level = new List<int>();
        for (int i = 0; i < size; i++)
        {
            var node = queue.Dequeue();
            level.Add(node.Value);
            if (node.Left != null) queue.Enqueue(node.Left);
            if (node.Right != null) queue.Enqueue(node.Right);
        }
        levels.Add(level);
    }
    return levels;`,
      ),
      expectedOutput: "pre:  1 2 4 5 7 3 6\nin:   4 2 7 5 1 3 6\npost: 4 7 5 2 6 3 1\nlevels: 1 | 2 3 | 4 5 6 | 7\nempty: 0 0\nchain: 100000 first=100000 last=1\n",
    }),
    csPractice({
      slug: "tree-properties",
      title: L("Practice: Depth, balance, diameter, symmetry, path sum", "Практика: Глибина, баланс, діаметр, симетрія, сума шляху"),
      starter: properties(NOT_DONE, NOT_DONE, NOT_DONE, NOT_DONE, NOT_DONE),
      solution: properties(
        `    return node == null ? 0 : 1 + Math.Max(MaxDepth(node.Left), MaxDepth(node.Right));`,
        `    return CheckedHeight(root) >= 0;
}

// The height, or -1 if the subtree is not balanced
static int CheckedHeight(TreeNode node)
{
    if (node == null) return 0;
    int left = CheckedHeight(node.Left);
    if (left < 0) return -1;
    int right = CheckedHeight(node.Right);
    if (right < 0 || Math.Abs(left - right) > 1) return -1;
    return 1 + Math.Max(left, right);`,
        `    int best = 0;
    Height(root, ref best);
    return best;
}

static int Height(TreeNode node, ref int best)
{
    if (node == null) return 0;
    int left = Height(node.Left, ref best), right = Height(node.Right, ref best);
    best = Math.Max(best, left + right);      // the longest path that bends at this node
    return 1 + Math.Max(left, right);`,
        `    return root == null || Mirror(root.Left, root.Right);
}

static bool Mirror(TreeNode a, TreeNode b)
{
    if (a == null || b == null) return a == b;
    return a.Value == b.Value && Mirror(a.Left, b.Right) && Mirror(a.Right, b.Left);`,
        `    if (node == null) return false;
    if (node.Left == null && node.Right == null) return node.Value == target;
    return HasPathSum(node.Left, target - node.Value) || HasPathSum(node.Right, target - node.Value);`,
      ),
      expectedOutput: "depth: 3 4 0\nbalanced: True False True\ndiameter: 3 4 0\nsymmetric: True False True\npath sum: True True True False False\n",
    }),
    csPractice({
      slug: "serialize-lca",
      title: L("Practice: Serialize a tree, find the lowest common ancestor", "Практика: Серіалізація дерева і найнижчий спільний предок"),
      starter: serializeLca(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: serializeLca(
        `    if (node == null) { sb.Append("#,"); return; }
    sb.Append(node.Value).Append(',');
    Write(node.Left, sb);
    Write(node.Right, sb);`,
        `    var token = tokens.Dequeue();
    if (token == "#") return null;
    var node = new TreeNode(int.Parse(token));
    node.Left = Read(tokens);
    node.Right = Read(tokens);
    return node;`,
        `    if (node == null || node.Value == p || node.Value == q) return node;
    var left = Lca(node.Left, p, q);
    var right = Lca(node.Right, p, q);
    if (left != null && right != null) return node;   // p and q are on different sides
    return left ?? right;`,
      ),
      expectedOutput: "1,2,#,#,3,4,#,#,5,#,#\nTrue\n[#] True\n-10,20,#,-40,#,#,30,50,#,#,#\n3 5 5 3 0\n",
    }),
  ],
};
