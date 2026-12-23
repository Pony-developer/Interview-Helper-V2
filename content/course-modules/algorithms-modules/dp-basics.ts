import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- 1D DP ----------

const oneD = (stairs: string, robber: string, decode: string) =>
  program({
    members: `// The number of ways to climb n stairs taking 1, 2 or 3 steps at a time
static long Stairs(int n)
{
${stairs}
}

// Houses in a row with money; you can't rob two neighbours. The most money you can take.
static int Rob(int[] houses)
{
${robber}
}

// Letters are encoded as numbers 1..26 ('A' = 1 ... 'Z' = 26). In how many ways can the digits be decoded?
static long DecodeWays(string digits)
{
${decode}
}`,
    main: `Console.WriteLine(Stairs(0) + " " + Stairs(1) + " " + Stairs(3) + " " + Stairs(4) + " " + Stairs(10) + " " + Stairs(60));
Console.WriteLine(Rob(new[] { 1, 2, 3, 1 }) + " " + Rob(new[] { 2, 7, 9, 3, 1 }) + " " + Rob(new[] { 5 }) + " " + Rob(new int[0]) + " " + Rob(new[] { 2, 1, 1, 2 }));
foreach (var s in new[] { "12", "226", "06", "10", "100", "11106", "2611055971756562" })
    Console.Write(DecodeWays(s) + " ");
Console.WriteLine();
Console.WriteLine(DecodeWays(new string('1', 80)));`,
  });

// ---------- Coin change ----------

const coins = (minCoins: string, ways: string) =>
  program({
    members: `// The fewest coins that add up to amount (unlimited coins of each kind), or -1
static int MinCoins(int[] coins, int amount)
{
${minCoins}
}

// The number of different combinations of coins that add up to amount (order doesn't matter)
static long CountWays(int[] coins, int amount)
{
${ways}
}`,
    main: `Console.WriteLine(MinCoins(new[] { 1, 2, 5 }, 11) + " " + MinCoins(new[] { 2 }, 3) + " " + MinCoins(new[] { 1 }, 0) + " " + MinCoins(new[] { 1, 3, 4 }, 6) + " " + MinCoins(new[] { 4, 7 }, 8));
Console.WriteLine(MinCoins(new[] { 186, 419, 83, 408 }, 6249));
Console.WriteLine(CountWays(new[] { 1, 2, 5 }, 5) + " " + CountWays(new[] { 2 }, 3) + " " + CountWays(new[] { 10 }, 10) + " " + CountWays(new[] { 1, 2, 5 }, 0));
Console.WriteLine(CountWays(new[] { 1, 2, 5, 10, 20, 50, 100, 200 }, 200));
Console.WriteLine(CountWays(new[] { 1, 5, 10, 25, 50 }, 10000));`,
  });

// ---------- Longest increasing subsequence ----------

const lis = (quadratic: string, fast: string) =>
  program({
    members: `// The length of the longest strictly increasing subsequence, O(n²) DP. Also returns one such subsequence.
static List<int> LisQuadratic(int[] a)
{
${quadratic}
}

// The same length in O(n log n): tails[k] = the smallest tail of an increasing subsequence of length k + 1
static int LisLength(int[] a)
{
${fast}
}`,
    main: `var a = new[] { 10, 9, 2, 5, 3, 7, 101, 18 };
var seq = LisQuadratic(a);
Console.WriteLine(seq.Count + ": " + string.Join(" ", seq) + " | " + LisLength(a));
var b = new[] { 0, 1, 0, 3, 2, 3 };
Console.WriteLine(LisQuadratic(b).Count + " " + LisLength(b));
Console.WriteLine(LisQuadratic(new[] { 7, 7, 7, 7 }).Count + " " + LisLength(new[] { 7, 7, 7, 7 }) + " " + LisLength(new int[0]));

var big = new int[200000];
for (int i = 0; i < big.Length; i++) big[i] = (int)((long)i * 7919 % 200003);
Console.WriteLine(LisLength(big));`,
  });

export const dpBasicsModule: ModuleDef = {
  slug: "dp-basics",
  title: L("Dynamic programming: the foundations", "Динамічне програмування: основи"),
  slides: [
    lecture("dp-intro", L("From recursion to dynamic programming", "Від рекурсії до динамічного програмування")),
    lecture("dp-recipe", L("The five-step recipe", "Рецепт у п'ять кроків")),
    lecture("dp-1d-patterns", L("One-dimensional DP patterns", "Патерни одновимірного ДП")),
    quiz("dp-basics-quiz", L("Quiz: Dynamic programming", "Квіз «Динамічне програмування»"), [
      q(
        "when",
        L("Which two properties make a problem suitable for dynamic programming?", "Які дві властивості роблять задачу придатною для динамічного програмування?"),
        [
          L("Sorted input and no duplicates", "Відсортований вхід і відсутність дублікатів"),
          L("Overlapping subproblems and optimal substructure", "Підзадачі, що перекриваються, й оптимальна підструктура"),
          L("A graph and weights", "Граф і ваги"),
          L("Recursion and a loop", "Рекурсія й цикл"),
        ],
        "b",
        L(
            "Overlapping subproblems (the same subproblem is needed many times) and optimal substructure (the best answer is built from the best answers of subproblems)",
            "Підзадачі, що перекриваються (та сама підзадача потрібна багато разів), і оптимальна підструктура (найкраща відповідь будується з найкращих відповідей підзадач)",
          ),
      ),
      q(
        "memo-vs-tab",
        L("What's the difference between memoization and tabulation?", "Яка різниця між мемоізацією та табуляцією?"),
        [
          L("One is top-down, the other is bottom-up", "Перша йде згори вниз, друга — знизу вгору"),
          L("They give different answers", "Вони дають різні відповіді"),
          L("Tabulation is always slower", "Табуляція завжди повільніша"),
          L("Memoization doesn't use memory", "Мемоізація не використовує пам'яті"),
        ],
        "a",
        L(
            "Memoization is top-down recursion with a cache, computing only the states it needs; tabulation is bottom-up, filling a table from the smallest states in a loop, with no recursion depth problems",
            "Мемоізація — рекурсія зверху вниз із кешем, що обчислює лише потрібні стани; табуляція — знизу вгору, заповнення таблиці від найменших станів у циклі, без проблем із глибиною рекурсії",
          ),
      ),
      q(
        "complexity",
        L("How do you estimate the running time of a DP?", "Як оцінити час роботи ДП?"),
        [
          L("Count the recursive calls of the naive solution", "Порахувати рекурсивні виклики наївного розв'язку"),
          L("(number of states) × (work per state)", "(кількість станів) × (робота на один стан)"),
          L("It's always O(n²)", "Це завжди O(n²)"),
          L("It's always O(n)", "Це завжди O(n)"),
        ],
        "b",
      ),
      q(
        "coins-order",
        L(
          "Counting coin combinations with `dp[x] += dp[x - coin]`: why must the loop over coins be the OUTER loop?",
          "Підрахунок комбінацій монет через `dp[x] += dp[x - coin]`: чому цикл за монетами має бути ЗОВНІШНІМ?",
        ),
        [
          L("For speed only", "Лише заради швидкості"),
          L("To count 1+2 and 2+1 once", "Щоб рахувати 1+2 і 2+1 один раз"),
          L("It doesn't matter", "Неважливо"),
          L("To avoid overflow", "Щоб уникнути переповнення"),
        ],
        "b",
        L(
            "With coins outside, each combination is counted once in a fixed coin order; with amounts outside, 1+2 and 2+1 are counted separately (permutations, not combinations)",
            "Коли монети зовні, кожна комбінація рахується один раз у фіксованому порядку монет; коли зовні суми, 1+2 і 2+1 рахуються окремо (перестановки, а не комбінації)",
          ),
      ),
      q(
        "space",
        L("House robber needs `dp[i] = max(dp[i-1], dp[i-2] + a[i])`. How much memory does it really need?", "Грабіжнику будинків потрібно `dp[i] = max(dp[i-1], dp[i-2] + a[i])`. Скільки пам'яті насправді треба?"),
        [L("O(n²)", "O(n²)"), L("O(1)", "O(1)"), L("O(log n)", "O(log n)"), L("O(2ⁿ)", "O(2ⁿ)")],
        "b",
        L("O(n) for the table, but O(1) with two variables, since only the last two values are used", "O(n) на таблицю, але O(1) з двома змінними, бо використовуються лише два останні значення"),
      ),
      q(
        "lis",
        L("How does the O(n log n) longest increasing subsequence work?", "Як працює пошук найдовшої зростаючої підпослідовності за O(n log n)?"),
        [
          L("Keep the smallest tail for each length", "Тримати найменший хвіст для кожної довжини"),
          L("Sort the array and remove duplicates", "Відсортувати масив і прибрати дублікати"),
          L("Use a stack of all elements", "Використати стек усіх елементів"),
          L("It's impossible faster than O(n²)", "Швидше за O(n²) неможливо"),
        ],
        "a",
        L(
            "Keep `tails`, where tails[k] is the smallest possible tail of an increasing subsequence of length k + 1; for each number, binary search the first tail ≥ it and replace it (or append). The length of tails is the answer",
            "Тримати `tails`, де tails[k] — найменший можливий хвіст зростаючої підпослідовності довжини k + 1; для кожного числа бінарним пошуком знайти перший хвіст ≥ нього й замінити (або дописати). Довжина tails — відповідь",
          ),
      ),
      q(
        "greedy-vs-dp",
        L("Coins {1, 3, 4}, amount 6. Why does DP find 2 coins where greedy finds 3?", "Монети {1, 3, 4}, сума 6. Чому ДП знаходить 2 монети там, де жадібний підхід — 3?"),
        [
          L("DP tries every last coin", "DP пробує кожну останню монету"),
          L("DP sorts the coins differently", "ДП інакше сортує монети"),
          L("Greedy has a bug", "У жадібному підході помилка"),
          L("DP uses floating point", "ДП використовує дробові числа"),
        ],
        "a",
        L(
            "DP considers every last coin for every amount (`dp[6] = 1 + min(dp[5], dp[3], dp[2])`), so it never commits to a choice that only looks good locally",
            "ДП розглядає кожну останню монету для кожної суми (`dp[6] = 1 + min(dp[5], dp[3], dp[2])`), тож ніколи не прив'язується до вибору, що добрий лише локально",
          ),
      ),
    ]),
    csPractice({
      slug: "dp-1d",
      title: L("Practice: Stairs, a robber and decoding", "Практика: Сходи, грабіжник і декодування"),
      starter: oneD(
        `    if (n < 0) return 0;
    if (n == 0) return 1;
    return Stairs(n - 1) + Stairs(n - 2) + Stairs(n - 3);   // correct, but exponential: try n = 60`,
        NOT_DONE,
        NOT_DONE,
      ),
      solution: oneD(
        `    long a = 0, b = 0, c = 1;           // ways(i - 3), ways(i - 2), ways(i - 1); ways(0) = 1
    for (int i = 1; i <= n; i++)
    {
        long next = a + b + c;
        a = b; b = c; c = next;
    }
    return c;`,
        `    int skipPrev = 0, takePrevBest = 0;   // the best up to i - 2, the best up to i - 1
    foreach (var money in houses)
    {
        int best = Math.Max(takePrevBest, skipPrev + money);
        skipPrev = takePrevBest;
        takePrevBest = best;
    }
    return takePrevBest;`,
        `    // dp[i] = the number of ways to decode the first i digits
    var dp = new long[digits.Length + 1];
    dp[0] = 1;
    for (int i = 1; i <= digits.Length; i++)
    {
        if (digits[i - 1] != '0') dp[i] += dp[i - 1];                       // a one-digit letter
        if (i >= 2)
        {
            int two = (digits[i - 2] - '0') * 10 + (digits[i - 1] - '0');
            if (two >= 10 && two <= 26) dp[i] += dp[i - 2];                   // a two-digit letter
        }
    }
    return dp[digits.Length];`,
      ),
      expectedOutput: "1 1 4 7 274 4680045560037375\n4 12 5 0 4\n2 3 0 1 0 2 4\n37889062373143906\n",
    }),
    csPractice({
      slug: "coin-change",
      title: L("Practice: Coin change, two ways", "Практика: Розмін монет двома способами"),
      starter: coins(
        `    // greedy: the largest coin first. Wrong for some coin systems!
    int count = 0;
    foreach (var c in coins.OrderByDescending(c => c))
        while (amount >= c) { amount -= c; count++; }
    return amount == 0 ? count : -1;`,
        NOT_DONE,
      ),
      solution: coins(
        `    var dp = new int[amount + 1];               // dp[x] = the fewest coins for x
    for (int x = 1; x <= amount; x++)
    {
        dp[x] = int.MaxValue;
        foreach (var c in coins)
            if (c <= x && dp[x - c] != int.MaxValue)
                dp[x] = Math.Min(dp[x], dp[x - c] + 1);
    }
    return dp[amount] == int.MaxValue ? -1 : dp[amount];`,
        `    var dp = new long[amount + 1];              // dp[x] = combinations for x
    dp[0] = 1;
    foreach (var c in coins)                    // coins outside: each combination counted once
        for (int x = c; x <= amount; x++)
            dp[x] += dp[x - c];
    return dp[amount];`,
      ),
      expectedOutput: "3 -1 0 2 2\n20\n4 0 1 1\n73682\n6794128501\n",
    }),
    csPractice({
      slug: "lis-practice",
      title: L("Practice: The longest increasing subsequence", "Практика: Найдовша зростаюча підпослідовність"),
      starter: lis(NOT_DONE, NOT_DONE),
      solution: lis(
        `    int n = a.Length;
    if (n == 0) return new List<int>();
    var length = new int[n];                    // the longest increasing subsequence ending at i
    var prev = new int[n];                      // the previous index in it, to rebuild the sequence
    int bestEnd = 0;
    for (int i = 0; i < n; i++)
    {
        length[i] = 1; prev[i] = -1;
        for (int j = 0; j < i; j++)
            if (a[j] < a[i] && length[j] + 1 > length[i]) { length[i] = length[j] + 1; prev[i] = j; }
        if (length[i] > length[bestEnd]) bestEnd = i;
    }
    var result = new List<int>();
    for (int i = bestEnd; i != -1; i = prev[i]) result.Add(a[i]);
    result.Reverse();
    return result;`,
        `    var tails = new List<int>();
    foreach (var x in a)
    {
        int lo = 0, hi = tails.Count;           // the first tail >= x
        while (lo < hi)
        {
            int mid = (lo + hi) / 2;
            if (tails[mid] < x) lo = mid + 1; else hi = mid;
        }
        if (lo == tails.Count) tails.Add(x); else tails[lo] = x;
    }
    return tails.Count;`,
      ),
      expectedOutput: "4: 2 5 7 101 | 4\n4 4\n1 1 0\n294\n",
    }),
  ],
};
