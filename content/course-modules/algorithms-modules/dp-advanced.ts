import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";
import { TREE_BUILD, TREE_NODE } from "./trees";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Grids ----------

const grid = (paths: string, minPath: string, square: string) =>
  program({
    members: `// Paths from the top-left to the bottom-right moving only right or down, avoiding '#' cells
static long CountPaths(string[] grid)
{
${paths}
}

// The smallest sum along a right/down path from the top-left to the bottom-right; also prints the moves (R/D)
static int MinPathSum(int[][] cost)
{
${minPath}
}

// The area of the largest square made only of '1' cells
static int LargestSquare(string[] grid)
{
${square}
}`,
    main: `Console.WriteLine(CountPaths(new[] { "...", "...", "..." }) + " " + CountPaths(new[] { "...", ".#.", "..." }) + " " + CountPaths(new[] { "#." }) + " " + CountPaths(new[] { "." }));
var wide = new string[17];
for (int i = 0; i < 17; i++) wide[i] = new string('.', 17);
Console.WriteLine(CountPaths(wide));

Console.WriteLine(MinPathSum(new[] { new[] { 1, 3, 1 }, new[] { 1, 5, 1 }, new[] { 4, 2, 1 } }));
Console.WriteLine(MinPathSum(new[] { new[] { 1, 2, 3 }, new[] { 4, 5, 6 } }));

Console.WriteLine(LargestSquare(new[] { "10100", "10111", "11111", "10010" }) + " " + LargestSquare(new[] { "01", "10" }) + " " + LargestSquare(new[] { "0" }) + " " + LargestSquare(new[] { "1111", "1111", "1111" }));`,
  });

// ---------- Strings ----------

const strings = (lcs: string, edit: string, palindrome: string) =>
  program({
    members: `// One longest common subsequence of a and b (when choices tie, prefer moving up in the table)
static string Lcs(string a, string b)
{
${lcs}
}

// The fewest single-character inserts, deletes or replacements that turn a into b
static int EditDistance(string a, string b)
{
${edit}
}

// The longest palindromic substring (the first one if several have the same length)
static string LongestPalindrome(string s)
{
${palindrome}
}`,
    main: `Console.WriteLine(Lcs("abcde", "ace") + " " + Lcs("AGGTAB", "GXTXAYB") + " [" + Lcs("abc", "def") + "]");
Console.WriteLine(Lcs("dynamics", "dataverse").Length);

Console.WriteLine(EditDistance("horse", "ros") + " " + EditDistance("intention", "execution") + " " + EditDistance("", "abc") + " " + EditDistance("same", "same"));
Console.WriteLine(EditDistance("kitten", "sitting") + " " + EditDistance("Contoso Ltd", "Contoso Limited"));

Console.WriteLine(LongestPalindrome("babad") + " " + LongestPalindrome("cbbd") + " " + LongestPalindrome("a") + " " + LongestPalindrome("forgeeksskeegfor"));
var longText = new string('a', 2000) + "b" + new string('a', 1999);
Console.WriteLine(LongestPalindrome(longText).Length);`,
  });

// ---------- Knapsack ----------

const knapsack = (best: string, partition: string, target: string) =>
  program({
    members: `// 0/1 knapsack: the largest total value of items whose total weight is at most capacity (each item used once)
static int Knapsack(int[] weights, int[] values, int capacity)
{
${best}
}

// Can the numbers be split into two groups with equal sums?
static bool CanPartition(int[] numbers)
{
${partition}
}

// In how many ways can you put + or - before every number so that the total equals target?
static int TargetSum(int[] numbers, int target)
{
${target}
}`,
    main: `Console.WriteLine(Knapsack(new[] { 1, 3, 4, 5 }, new[] { 1, 4, 5, 7 }, 7));
Console.WriteLine(Knapsack(new[] { 10, 20, 30 }, new[] { 60, 100, 120 }, 50) + " " + Knapsack(new[] { 5 }, new[] { 10 }, 4) + " " + Knapsack(new int[0], new int[0], 10));
var w = new int[100]; var v = new int[100];
for (int i = 0; i < 100; i++) { w[i] = 10 + i * 37 % 90; v[i] = 5 + i * 53 % 100; }
Console.WriteLine(Knapsack(w, v, 1000));

Console.WriteLine(CanPartition(new[] { 1, 5, 11, 5 }) + " " + CanPartition(new[] { 1, 2, 3, 5 }) + " " + CanPartition(new[] { 2, 2 }) + " " + CanPartition(new[] { 1 }));

Console.WriteLine(TargetSum(new[] { 1, 1, 1, 1, 1 }, 3) + " " + TargetSum(new[] { 1 }, 1) + " " + TargetSum(new[] { 1, 2, 3 }, 7) + " " + TargetSum(new[] { 0, 0, 1 }, 1));`,
  });

// ---------- DP on trees ----------

const treeDp = (rob: string, maxPath: string) =>
  program({
    types: TREE_NODE,
    members: `${TREE_BUILD}

// Houses form a tree; you can't rob a house and its direct parent together. The most money.
static int RobTree(TreeNode root)
{
${rob}
}

// The largest sum of any path between two nodes (a path goes up and down through parents, at least one node)
static int MaxPathSum(TreeNode root)
{
${maxPath}
}`,
    main: `Console.WriteLine(RobTree(Build(3, 2, 3, null, 3, null, 1)) + " " + RobTree(Build(3, 4, 5, 1, 3, null, 1)) + " " + RobTree(null));
Console.WriteLine(MaxPathSum(Build(1, 2, 3)) + " " + MaxPathSum(Build(-10, 9, 20, null, null, 15, 7)) + " " + MaxPathSum(Build(-3)) + " " + MaxPathSum(Build(2, -1, -2)));
Console.WriteLine(MaxPathSum(Build(5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1)));`,
  });

export const dpAdvancedModule: ModuleDef = {
  slug: "dp-advanced",
  title: L("Dynamic programming: grids, strings, knapsacks, trees", "Динамічне програмування: сітки, рядки, рюкзаки, дерева"),
  slides: [
    lecture("dp-grids", L("DP on grids", "ДП на сітках")),
    lecture("dp-strings", L("DP on two strings: LCS and edit distance", "ДП на двох рядках: LCS і відстань редагування")),
    lecture("knapsack", L("The knapsack family", "Родина задач про рюкзак")),
    lecture("dp-beyond", L("Beyond the basics: intervals, trees, bitmasks", "Поза основами: інтервали, дерева, бітові маски")),
    quiz("dp-advanced-quiz", L("Quiz: Advanced dynamic programming", "Квіз «Просунуте динамічне програмування»"), [
      q(
        "grid-paths",
        L("In a grid where you move only right or down, how many paths reach cell (i, j)?", "Скільки шляхів досягають клітинки (i, j) у сітці, де рухаються лише праворуч чи вниз?"),
        [
          L("i + j", "i + j"),
          L("paths(i − 1, j) + paths(i, j − 1)", "paths(i − 1, j) + paths(i, j − 1)"),
          L("i · j", "i · j"),
          L("2^(i + j)", "2^(i + j)"),
        ],
        "b",
        L("paths(i − 1, j) + paths(i, j − 1), with 0 for walls; the first row and column have 1", "paths(i − 1, j) + paths(i, j − 1), з 0 для стін; перший рядок і стовпець мають 1"),
      ),
      q(
        "lcs",
        L("For the LCS table, what is `dp[i][j]` when `a[i−1] == b[j−1]`?", "Чому дорівнює `dp[i][j]` у таблиці LCS, коли `a[i−1] == b[j−1]`?"),
        [L("`dp[i−1][j−1] + 1`", "`dp[i−1][j−1] + 1`"), L("`max(dp[i−1][j], dp[i][j−1])`", "`max(dp[i−1][j], dp[i][j−1])`"), L("`0`", "`0`"), L("`dp[i−1][j] + dp[i][j−1]`", "`dp[i−1][j] + dp[i][j−1]`")],
        "a",
      ),
      q(
        "edit",
        L("What does each of the three neighbours mean in the edit distance transition `1 + min(dp[i−1][j], dp[i][j−1], dp[i−1][j−1])`?", "Що означає кожен із трьох сусідів у переході відстані редагування `1 + min(dp[i−1][j], dp[i][j−1], dp[i−1][j−1])`?"),
        [
          L("Delete, insert, replace a character", "Видалити, вставити, замінити символ"),
          L("Three different alphabets", "Три різні алфавіти"),
          L("Left, right and middle of the string", "Ліво, право й середина рядка"),
          L("They mean nothing, it's just a formula", "Нічого не означають, це просто формула"),
        ],
        "a",
        L("Delete a character from a, insert a character of b, replace one character", "Видалити символ з a, вставити символ із b, замінити один символ"),
      ),
      q(
        "knapsack-reverse",
        L(
          "In the one-row 0/1 knapsack `for each item: for w from capacity down to weight: dp[w] = max(dp[w], dp[w − weight] + value)`, why does w go DOWN?",
          "Чому в однорядковому рюкзаку 0/1 `для кожного предмета: для w від capacity вниз до weight: dp[w] = max(dp[w], dp[w − weight] + value)` w іде ВНИЗ?",
        ),
        [
          L("To use each item once", "Щоб узяти предмет один раз"),
          L("It's faster", "Так швидше"),
          L("It doesn't matter", "Неважливо"),
          L("To avoid negative indexes", "Щоб уникнути від'ємних індексів"),
        ],
        "a",
        L(
            "Going down, `dp[w − weight]` still holds the value without the current item, so each item is used at most once; going up would let it be added again (the unbounded knapsack)",
            "Ідучи вниз, `dp[w − weight]` ще містить значення без поточного предмета, тож кожен предмет використано щонайбільше раз; ідучи вгору, його можна було б додати знову (необмежений рюкзак)",
          ),
      ),
      q(
        "partition",
        L("How does \"partition into two equal sums\" become a knapsack?", "Як «поділ на дві рівні суми» стає рюкзаком?"),
        [
          L("It can't", "Ніяк"),
          L("Look for a subset with half of the total", "Шукати підмножину з половиною суми"),
          L("Sort and split in the middle", "Відсортувати й поділити посередині"),
          L("Greedy: always add to the smaller group", "Жадібно: завжди додавати до меншої групи"),
        ],
        "b",
        L(
            "If the total is odd, no. Otherwise ask whether some subset sums to total / 2: a boolean subset-sum DP over sums",
            "Якщо загальна сума непарна — ні. Інакше питаємо, чи є підмножина із сумою total / 2: булеве ДП «сума підмножини» за сумами",
          ),
      ),
      q(
        "pseudo",
        L("The 0/1 knapsack DP is O(n · capacity). Why is it called pseudo-polynomial?", "ДП рюкзака 0/1 коштує O(n · capacity). Чому його називають псевдополіноміальним?"),
        [
          L("It grows with the capacity's value, not its length", "Росте зі значенням місткості, а не з її довжиною"),
          L("Because it uses floating point", "Бо використовує дробові числа"),
          L("Because it's actually exponential in n", "Бо насправді воно експоненційне за n"),
          L("It's just a name", "Це просто назва"),
        ],
        "a",
        L(
            "It's polynomial in the numeric value of the capacity, not in the size of its input (the number of digits); with a capacity of 10¹⁸ it's useless. The general knapsack is NP-hard",
            "Воно поліноміальне за числовим значенням місткості, а не за розміром її запису (кількістю цифр); за місткості 10¹⁸ воно марне. Загальна задача про рюкзак NP-складна",
          ),
      ),
      q(
        "tree-dp",
        L("For \"house robber on a tree\", what should each subtree return?", "Що має повертати кожне піддерево в «грабіжнику на дереві»?"),
        [
          L("Only the best total", "Лише найкращу суму"),
          L("Two results: with and without its root", "Два результати: з коренем і без нього"),
          L("The number of nodes", "Кількість вузлів"),
          L("The height", "Висоту"),
        ],
        "b",
        L(
            "Two numbers: the best total if this node is robbed, and the best if it isn't; the parent combines them",
            "Два числа: найкращу суму, якщо цей вузол пограбовано, і найкращу, якщо ні; батько їх поєднує",
          ),
      ),
      q(
        "bitmask",
        L("Bitmask DP over subsets is practical for about how many elements?", "Для приблизно скількох елементів практичне ДП на бітових масках підмножин?"),
        [L("Up to about 20", "Приблизно до 20"), L("Up to 1 000", "До 1 000"), L("Up to a million", "До мільйона"), L("Any number", "Будь-яка кількість")],
        "a",
        L("Up to about 20 (2²⁰ ≈ a million subsets)", "Приблизно до 20 (2²⁰ ≈ мільйон підмножин)"),
      ),
    ]),
    csPractice({
      slug: "grid-dp",
      title: L("Practice: Paths, path sums and squares in a grid", "Практика: Шляхи, суми шляхів і квадрати в сітці"),
      starter: grid(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: grid(
        `    int rows = grid.Length, cols = grid[0].Length;
    var dp = new long[rows, cols];
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
        {
            if (grid[r][c] == '#') continue;                       // stays 0
            if (r == 0 && c == 0) { dp[r, c] = 1; continue; }
            dp[r, c] = (r > 0 ? dp[r - 1, c] : 0) + (c > 0 ? dp[r, c - 1] : 0);
        }
    return dp[rows - 1, cols - 1];`,
        `    int rows = cost.Length, cols = cost[0].Length;
    var dp = new int[rows, cols];
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
        {
            int best;
            if (r == 0 && c == 0) best = 0;
            else if (r == 0) best = dp[r, c - 1];
            else if (c == 0) best = dp[r - 1, c];
            else best = Math.Min(dp[r - 1, c], dp[r, c - 1]);
            dp[r, c] = cost[r][c] + best;
        }
    // walk back from the end to print the moves
    var moves = new StringBuilder();
    for (int r = rows - 1, c = cols - 1; r > 0 || c > 0; )
    {
        if (r > 0 && (c == 0 || dp[r - 1, c] <= dp[r, c - 1])) { moves.Insert(0, 'D'); r--; }
        else { moves.Insert(0, 'R'); c--; }
    }
    Console.WriteLine("  moves: " + moves);
    return dp[rows - 1, cols - 1];`,
        `    int rows = grid.Length, cols = grid[0].Length, best = 0;
    var dp = new int[rows + 1, cols + 1];      // dp[r + 1, c + 1] = the side of the largest square ending at (r, c)
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (grid[r][c] == '1')
            {
                dp[r + 1, c + 1] = 1 + Math.Min(dp[r, c], Math.Min(dp[r, c + 1], dp[r + 1, c]));
                best = Math.Max(best, dp[r + 1, c + 1]);
            }
    return best * best;`,
      ),
      expectedOutput: "6 2 0 1\n601080390\n  moves: RRDD\n7\n  moves: RRD\n12\n4 1 0 9\n",
    }),
    csPractice({
      slug: "string-dp",
      title: L("Practice: LCS, edit distance, longest palindrome", "Практика: LCS, відстань редагування, найдовший паліндром"),
      starter: strings(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: strings(
        `    int n = a.Length, m = b.Length;
    var dp = new int[n + 1, m + 1];
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i, j] = a[i - 1] == b[j - 1] ? dp[i - 1, j - 1] + 1 : Math.Max(dp[i - 1, j], dp[i, j - 1]);
    var sb = new StringBuilder();
    for (int i = n, j = m; i > 0 && j > 0; )
    {
        if (a[i - 1] == b[j - 1]) { sb.Insert(0, a[i - 1]); i--; j--; }
        else if (dp[i - 1, j] >= dp[i, j - 1]) i--;
        else j--;
    }
    return sb.ToString();`,
        `    int n = a.Length, m = b.Length;
    var dp = new int[n + 1, m + 1];
    for (int i = 0; i <= n; i++) dp[i, 0] = i;          // delete everything
    for (int j = 0; j <= m; j++) dp[0, j] = j;          // insert everything
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i, j] = a[i - 1] == b[j - 1]
                ? dp[i - 1, j - 1]
                : 1 + Math.Min(dp[i - 1, j - 1], Math.Min(dp[i - 1, j], dp[i, j - 1]));
    return dp[n, m];`,
        `    // expand around every centre: a letter (odd length) or a gap between two letters (even length)
    int bestStart = 0, bestLength = s.Length == 0 ? 0 : 1;
    for (int centre = 0; centre < s.Length; centre++)
    {
        for (int odd = 0; odd < 2; odd++)
        {
            int lo = centre, hi = centre + odd;
            while (lo >= 0 && hi < s.Length && s[lo] == s[hi]) { lo--; hi++; }
            int length = hi - lo - 1;
            if (length > bestLength) { bestLength = length; bestStart = lo + 1; }
        }
    }
    return s.Substring(bestStart, bestLength);`,
      ),
      expectedOutput: "ace GTAB []\n3\n3 5 3 0\n3 4\nbab bb a geeksskeeg\n3999\n",
    }),
    csPractice({
      slug: "knapsack-practice",
      title: L("Practice: Knapsack, partition and target sum", "Практика: Рюкзак, поділ і цільова сума"),
      starter: knapsack(
        `    // greedy by value per weight: wrong for the 0/1 knapsack
    int total = 0;
    foreach (var i in Enumerable.Range(0, weights.Length).OrderByDescending(i => (double)values[i] / weights[i]))
        if (weights[i] <= capacity) { capacity -= weights[i]; total += values[i]; }
    return total;`,
        NOT_DONE,
        NOT_DONE,
      ),
      solution: knapsack(
        `    var dp = new int[capacity + 1];                   // dp[w] = the best value with weight at most w
    for (int i = 0; i < weights.Length; i++)
        for (int cap = capacity; cap >= weights[i]; cap--) // downwards: each item at most once
            dp[cap] = Math.Max(dp[cap], dp[cap - weights[i]] + values[i]);
    return dp[capacity];`,
        `    int total = numbers.Sum();
    if (total % 2 != 0) return false;
    var reachable = new bool[total / 2 + 1];          // reachable[s] = some subset sums to s
    reachable[0] = true;
    foreach (var x in numbers)
        for (int s = total / 2; s >= x; s--)
            if (reachable[s - x]) reachable[s] = true;
    return reachable[total / 2];`,
        `    // the numbers with + sum to P, with - to N: P - N = target and P + N = total, so P = (total + target) / 2
    int total = numbers.Sum();
    if (Math.Abs(target) > total || (total + target) % 2 != 0) return 0;
    int p = (total + target) / 2;
    var ways = new int[p + 1];                        // ways[s] = subsets that sum to s
    ways[0] = 1;
    foreach (var x in numbers)
        for (int s = p; s >= x; s--)
            ways[s] += ways[s - x];
    return ways[p];`,
      ),
      expectedOutput: "9\n220 0 0\n2639\nTrue False True False\n5 1 0 4\n",
    }),
    csPractice({
      slug: "tree-dp-practice",
      title: L("Practice: DP on trees", "Практика: ДП на деревах"),
      starter: treeDp(NOT_DONE, NOT_DONE),
      solution: treeDp(
        `    var r = Best(root);
    return Math.Max(r[0], r[1]);
}

// { the best if this node is robbed, the best if it isn't }
static int[] Best(TreeNode node)
{
    if (node == null) return new[] { 0, 0 };
    var left = Best(node.Left);
    var right = Best(node.Right);
    int robbed = node.Value + left[1] + right[1];                                   // children must be skipped
    int skipped = Math.Max(left[0], left[1]) + Math.Max(right[0], right[1]);        // children free to choose
    return new[] { robbed, skipped };`,
        `    int best = int.MinValue;
    Gain(root, ref best);
    return best;
}

// The best sum of a path going down from this node (never below 0 contribution for the children)
static int Gain(TreeNode node, ref int best)
{
    if (node == null) return 0;
    int left = Math.Max(0, Gain(node.Left, ref best));
    int right = Math.Max(0, Gain(node.Right, ref best));
    best = Math.Max(best, node.Value + left + right);       // the path that bends at this node
    return node.Value + Math.Max(left, right);`,
      ),
      expectedOutput: "7 9 0\n6 42 -3 2\n48\n",
    }),
  ],
};
