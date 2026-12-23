import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Bounds ----------

const bounds = (lower: string, upper: string, sqrt: string) =>
  program({
    members: `// The first index whose value is >= target (a.Length if there is none)
static int LowerBound(int[] a, int target)
{
${lower}
}

// The first index whose value is > target (a.Length if there is none)
static int UpperBound(int[] a, int target)
{
${upper}
}

// The integer square root: the largest r with r * r <= n
static int Sqrt(int n)
{
${sqrt}
}`,
    main: `var a = new[] { 1, 2, 2, 2, 5, 7, 7, 9 };
foreach (var t in new[] { 2, 7, 6, 0, 10, 9 })
{
    int lo = LowerBound(a, t), hi = UpperBound(a, t);
    Console.WriteLine(t + ": first>=" + lo + " first>" + hi + " count=" + (hi - lo) + (hi > lo ? " range=[" + lo + "," + (hi - 1) + "]" : " absent"));
}
Console.WriteLine(LowerBound(new int[0], 3) + " " + UpperBound(new int[0], 3));
Console.WriteLine(Sqrt(0) + " " + Sqrt(1) + " " + Sqrt(8) + " " + Sqrt(16) + " " + Sqrt(2147395599) + " " + Sqrt(int.MaxValue));`,
  });

// ---------- Rotated array and peak ----------

const rotated = (search: string, min: string, peak: string) =>
  program({
    members: `// a was sorted ascending (distinct values) and then rotated; the index of target, or -1. O(log n).
static int SearchRotated(int[] a, int target)
{
${search}
}

// The minimum of a rotated sorted array of distinct values. O(log n).
static int MinRotated(int[] a)
{
${min}
}

// The index of any element greater than both neighbours (outside the array counts as -infinity). O(log n).
static int Peak(int[] a)
{
${peak}
}`,
    main: `var a = new[] { 15, 18, 22, 3, 4, 6, 9, 12 };
foreach (var t in new[] { 3, 15, 12, 22, 5, 100 }) Console.Write(SearchRotated(a, t) + " ");
Console.WriteLine();
Console.WriteLine(SearchRotated(new[] { 1 }, 1) + " " + SearchRotated(new[] { 2, 1 }, 1) + " " + SearchRotated(new[] { 1, 2, 3 }, 3));
Console.WriteLine(MinRotated(a) + " " + MinRotated(new[] { 1, 2, 3, 4 }) + " " + MinRotated(new[] { 2, 1 }) + " " + MinRotated(new[] { 7 }));
foreach (var p in new[] { new[] { 1, 2, 3, 1 }, new[] { 1, 3, 2, 4, 5, 7, 6 }, new[] { 5, 4, 3 }, new[] { 1, 2, 3 } })
{
    int i = Peak(p);
    bool ok = (i == 0 || p[i] > p[i - 1]) && (i == p.Length - 1 || p[i] > p[i + 1]);
    Console.Write((ok ? "peak" : "NOT a peak") + " ");
}
Console.WriteLine();`,
  });

// ---------- Binary search on the answer ----------

const onAnswer = (ship: string, split: string) =>
  program({
    members: `// The smallest ship capacity that delivers all packages, in order, within the given number of days
static int ShipWithinDays(int[] weights, int days)
{
${ship}
}

// Split the array into k non-empty contiguous parts so that the largest part sum is as small as possible; return that sum
static long MinLargestSum(int[] a, int k)
{
${split}
}

// How many days a ship of this capacity needs (packages go in order; a day ends when the next package doesn't fit)
static int DaysNeeded(int[] weights, int capacity)
{
    int days = 1, load = 0;
    foreach (var w in weights)
    {
        if (load + w > capacity) { days++; load = 0; }
        load += w;
    }
    return days;
}`,
    main: `Console.WriteLine(ShipWithinDays(new[] { 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 }, 5));
Console.WriteLine(ShipWithinDays(new[] { 3, 2, 2, 4, 1, 4 }, 3));
Console.WriteLine(ShipWithinDays(new[] { 1, 2, 3, 1, 1 }, 4));
Console.WriteLine(ShipWithinDays(new[] { 10, 50, 20 }, 1));

Console.WriteLine(MinLargestSum(new[] { 7, 2, 5, 10, 8 }, 2));
Console.WriteLine(MinLargestSum(new[] { 1, 2, 3, 4, 5 }, 2));
Console.WriteLine(MinLargestSum(new[] { 1, 4, 4 }, 3));
var big = new int[100000];
for (int i = 0; i < big.Length; i++) big[i] = 1000000 - i % 1000;
Console.WriteLine(MinLargestSum(big, 7));`,
  });

export const binarySearchModule: ModuleDef = {
  slug: "binary-search",
  title: L("Binary search", "Бінарний пошук"),
  slides: [
    lecture("binary-search-template", L("Binary search without off-by-one errors", "Бінарний пошук без помилок на одиницю")),
    lecture("binary-search-variants", L("Variants: rotated arrays, peaks, matrices", "Варіанти: повернуті масиви, піки, матриці")),
    lecture("binary-search-answer", L("Binary search on the answer", "Бінарний пошук за відповіддю")),
    quiz("binary-search-quiz", L("Quiz: Binary search", "Квіз «Бінарний пошук»"), [
      q(
        "steps",
        L("About how many steps does binary search need for a sorted array of one billion elements?", "Приблизно скільки кроків потрібно бінарному пошуку для відсортованого масиву з мільярда елементів?"),
        [L("About 30", "Близько 30"), L("About 1 000", "Близько 1 000"), L("About 500 million", "Близько 500 мільйонів"), L("About 1 million", "Близько 1 мільйона")],
        "a",
      ),
      q(
        "overflow",
        L("Why write `mid = lo + (hi - lo) / 2` instead of `(lo + hi) / 2`?", "Навіщо писати `mid = lo + (hi - lo) / 2` замість `(lo + hi) / 2`?"),
        [
          L("It's faster", "Так швидше"),
          L("`lo + hi` can overflow `int`", "`lo + hi` може переповнити `int`"),
          L("It rounds up instead of down", "Воно округлює вгору, а не вниз"),
          L("There's no difference", "Різниці немає"),
        ],
        "b",
        L("`lo + hi` can overflow `int` for large indexes or values, becoming negative", "`lo + hi` може переповнити `int` для великих індексів чи значень і стати від'ємним"),
      ),
      q(
        "lower-bound",
        L("In `[1, 2, 2, 2, 5]`, what are the lower bound and the upper bound of 2?", "Які в `[1, 2, 2, 2, 5]` нижня й верхня межі для 2?"),
        [
          L("Lower 1, upper 4", "Нижня 1, верхня 4"),
          L("Lower 0, upper 5", "Нижня 0, верхня 5"),
          L("Lower 1, upper 3", "Нижня 1, верхня 3"),
          L("Lower 2, upper 2", "Нижня 2, верхня 2"),
        ],
        "a",
        L("Lower bound 1 (the first ≥ 2), upper bound 4 (the first > 2): 2 occurs 4 − 1 = 3 times", "Нижня межа 1 (перший ≥ 2), верхня 4 (перший > 2): 2 трапляється 4 − 1 = 3 рази"),
      ),
      q(
        "array-binarysearch",
        L("`Array.BinarySearch(a, x)` returns a negative number. What does it mean?", "`Array.BinarySearch(a, x)` повернув від'ємне число. Що це означає?"),
        [
          L("The array isn't sorted", "Масив не відсортовано"),
          L("`x` is absent; `~result` is its place", "`x` немає; `~result` — його місце"),
          L("An error occurred", "Сталася помилка"),
          L("`x` is at the index `-result`", "`x` стоїть на індексі `-result`"),
        ],
        "b",
        L("`x` is absent, and `~result` is the index where it would be inserted to keep the array sorted", "`x` відсутній, а `~result` — індекс, куди його треба вставити, щоб масив лишився відсортованим"),
      ),
      q(
        "monotonic",
        L("What property does \"binary search on the answer\" need?", "Якої властивості потребує «бінарний пошук за відповіддю»?"),
        [
          L("The input must be sorted", "Вхід мусить бути відсортованим"),
          L("A monotonic yes/no check", "Монотонної перевірки «так/ні»"),
          L("The answer must be a power of two", "Відповідь мусить бути степенем двійки"),
          L("The array must have no duplicates", "У масиві не має бути дублікатів"),
        ],
        "b",
        L(
            "A monotonic yes/no check: if capacity c works, every capacity above c works too. Then search for the smallest c that works",
            "Монотонної перевірки «так/ні»: якщо місткість c підходить, підходить і будь-яка більша. Тоді шукаємо найменшу c, що підходить",
          ),
      ),
      q(
        "rotated",
        L("In a rotated sorted array like `[15, 18, 22, 3, 4, 6]`, what does each step of binary search rely on?", "На що спирається кожен крок бінарного пошуку в повернутому відсортованому масиві, як-от `[15, 18, 22, 3, 4, 6]`?"),
        [
          L("Nothing, you must scan linearly", "Ні на що, треба переглядати лінійно"),
          L("At least one half around `mid` is sorted", "Принаймні одна половина довкола `mid` відсортована"),
          L("The first element is always the minimum", "Перший елемент завжди мінімум"),
          L("Sort it first", "Спершу відсортувати"),
        ],
        "b",
        L(
            "At least one half around `mid` is sorted; check whether the target lies within that half's range to decide where to go",
            "Принаймні одна половина довкола `mid` відсортована; перевірте, чи ціль у діапазоні цієї половини, щоб вирішити, куди йти",
          ),
      ),
      q(
        "loop",
        L(
          "With `while (lo < hi)` and `mid = (lo + hi) / 2`, which update can loop forever?",
          "Яке оновлення з `while (lo < hi)` і `mid = (lo + hi) / 2` може зациклитися?",
        ),
        [
          L("`hi = mid`", "`hi = mid`"),
          L("`lo = mid`", "`lo = mid`"),
          L("`lo = mid + 1`", "`lo = mid + 1`"),
          L("`return mid`", "`return mid`"),
        ],
        "b",
        L("`lo = mid` (when hi = lo + 1, mid equals lo and nothing changes)", "`lo = mid` (коли hi = lo + 1, mid дорівнює lo, і нічого не змінюється)"),
      ),
    ]),
    csPractice({
      slug: "bounds-practice",
      title: L("Practice: Lower bound, upper bound, square root", "Практика: Нижня межа, верхня межа, квадратний корінь"),
      starter: bounds(
        `    for (int i = 0; i < a.Length; i++) if (a[i] >= target) return i;
    return a.Length;`,
        NOT_DONE,
        `    return (int)Math.Sqrt(n);   // no floating point, please: write a binary search`,
      ),
      solution: bounds(
        `    int lo = 0, hi = a.Length;           // the answer is in [lo, hi]
    while (lo < hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1; else hi = mid;
    }
    return lo;`,
        `    int lo = 0, hi = a.Length;
    while (lo < hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] <= target) lo = mid + 1; else hi = mid;
    }
    return lo;`,
        `    // the first r with r * r > n, minus one
    long lo = 0, hi = (long)n + 1;
    while (lo < hi)
    {
        long mid = lo + (hi - lo) / 2;
        if (mid * mid <= n) lo = mid + 1; else hi = mid;
    }
    return (int)(lo - 1);`,
      ),
      expectedOutput: "2: first>=1 first>4 count=3 range=[1,3]\n7: first>=5 first>7 count=2 range=[5,6]\n6: first>=5 first>5 count=0 absent\n0: first>=0 first>0 count=0 absent\n10: first>=8 first>8 count=0 absent\n9: first>=7 first>8 count=1 range=[7,7]\n0 0\n0 1 2 4 46339 46340\n",
    }),
    csPractice({
      slug: "rotated-peak",
      title: L("Practice: Rotated arrays and peaks", "Практика: Повернуті масиви та піки"),
      starter: rotated(`    return Array.IndexOf(a, target);`, `    return a.Min();`, NOT_DONE),
      solution: rotated(
        `    int lo = 0, hi = a.Length - 1;
    while (lo <= hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[lo] <= a[mid])                       // the left half is sorted
        {
            if (a[lo] <= target && target < a[mid]) hi = mid - 1; else lo = mid + 1;
        }
        else                                       // the right half is sorted
        {
            if (a[mid] < target && target <= a[hi]) lo = mid + 1; else hi = mid - 1;
        }
    }
    return -1;`,
        `    int lo = 0, hi = a.Length - 1;
    while (lo < hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[hi]) lo = mid + 1;          // the minimum is to the right of mid
        else hi = mid;                             // mid may be the minimum
    }
    return a[lo];`,
        `    int lo = 0, hi = a.Length - 1;
    while (lo < hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;     // uphill to the right: a peak is there
        else hi = mid;
    }
    return lo;`,
      ),
      expectedOutput: "3 0 7 2 -1 -1\n0 1 2\n3 1 1 7\npeak peak peak peak\n",
    }),
    csPractice({
      slug: "search-on-answer",
      title: L("Practice: Binary search on the answer", "Практика: Бінарний пошук за відповіддю"),
      starter: onAnswer(
        `    // try every capacity from the heaviest package up: correct, but slow for big weights
    for (int c = weights.Max(); ; c++) if (DaysNeeded(weights, c) <= days) return c;`,
        NOT_DONE,
      ),
      solution: onAnswer(
        `    int lo = weights.Max(), hi = weights.Sum();   // one package a day .. everything in one day
    while (lo < hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (DaysNeeded(weights, mid) <= days) hi = mid; else lo = mid + 1;
    }
    return lo;`,
        `    long lo = a.Max(), hi = 0;
    foreach (var x in a) hi += x;
    while (lo < hi)
    {
        long mid = lo + (hi - lo) / 2;
        // greedy: how many parts do we need if no part may exceed mid?
        int parts = 1;
        long sum = 0;
        foreach (var x in a)
        {
            if (sum + x > mid) { parts++; sum = 0; }
            sum += x;
        }
        if (parts <= k) hi = mid; else lo = mid + 1;
    }
    return lo;`,
      ),
      expectedOutput: "15\n6\n3\n80\n18\n9\n4\n14278884735\n",
    }),
  ],
};
