import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Two pointers ----------

const twoPointers = (palindrome: string, dedupe: string, pairSorted: string) =>
  program({
    members: `// Letters and digits only, case-insensitive: "A man, a plan..." is a palindrome
static bool IsPalindrome(string s)
{
${palindrome}
}

// Removes duplicates from a SORTED array in place; returns how many unique values are now at the start
static int RemoveDuplicates(int[] a)
{
${dedupe}
}

// The positions of two numbers in a SORTED array that add up to target, or (-1, -1)
static int[] PairInSorted(int[] a, int target)
{
${pairSorted}
}`,
    main: `foreach (var s in new[] { "A man, a plan, a canal: Panama", "race a car", "", "No 'x' in Nixon", "ab" })
    Console.WriteLine("\\"" + s + "\\" -> " + IsPalindrome(s));

var a = new[] { 1, 1, 2, 3, 3, 3, 7, 9, 9 };
int k = RemoveDuplicates(a);
Console.WriteLine(k + ": " + string.Join(",", a.Take(k)));
Console.WriteLine(RemoveDuplicates(new int[0]) + " " + RemoveDuplicates(new[] { 5, 5, 5 }));

Console.WriteLine(string.Join(",", PairInSorted(new[] { 1, 2, 4, 7, 11, 15 }, 15)));
Console.WriteLine(string.Join(",", PairInSorted(new[] { -3, 0, 2, 5 }, -1)));
Console.WriteLine(string.Join(",", PairInSorted(new[] { 1, 2, 3 }, 100)));`,
  });

// ---------- Sliding window ----------

const slidingWindow = (maxSum: string, longestUnique: string, shortest: string) =>
  program({
    members: `// The largest sum of k consecutive numbers
static int MaxSumOfK(int[] a, int k)
{
${maxSum}
}

// The length of the longest substring without repeating characters
static int LongestUnique(string s)
{
${longestUnique}
}

// The length of the shortest subarray with a sum of at least target (positive numbers), or 0
static int ShortestWithSum(int[] a, int target)
{
${shortest}
}`,
    main: `Console.WriteLine(MaxSumOfK(new[] { 2, 1, 5, 1, 3, 2 }, 3));
Console.WriteLine(MaxSumOfK(new[] { -1, -2, -3, -4 }, 2));
Console.WriteLine(MaxSumOfK(new[] { 4, 4 }, 2));

foreach (var s in new[] { "abcabcbb", "bbbbb", "pwwkew", "", "abba", "dvdf" })
    Console.WriteLine("\\"" + s + "\\" -> " + LongestUnique(s));

Console.WriteLine(ShortestWithSum(new[] { 2, 3, 1, 2, 4, 3 }, 7));
Console.WriteLine(ShortestWithSum(new[] { 1, 4, 4 }, 4));
Console.WriteLine(ShortestWithSum(new[] { 1, 1, 1, 1 }, 11));`,
  });

// ---------- Prefix sums ----------

const prefixTypes = (ctor: string, sum: string) => `class RangeSums
{
    private readonly long[] prefix;

    public RangeSums(int[] a)
    {
${ctor}
    }

    // The sum of a[from..to], both ends included
    public long Sum(int from, int to)
    {
${sum}
    }
}`;

const prefixSums = (ctor: string, sum: string, countBody: string) =>
  program({
    types: prefixTypes(ctor, sum),
    members: `// How many subarrays (contiguous, non-empty) add up to exactly k? Numbers may be negative.
static int CountSubarrays(int[] a, int k)
{
${countBody}
}`,
    main: `var sums = new RangeSums(new[] { 3, -1, 4, 1, 5, 9, 2, 6 });
Console.WriteLine(sums.Sum(0, 7) + " " + sums.Sum(2, 4) + " " + sums.Sum(5, 5) + " " + sums.Sum(1, 2));

// one million queries over a long array: O(1) each
var big = new int[100000];
for (int i = 0; i < big.Length; i++) big[i] = i % 7;
var bigSums = new RangeSums(big);
long total = 0;
for (int i = 0; i < 1000000; i++) total += bigSums.Sum(i % 50000, 50000 + i % 50000);
Console.WriteLine(total);

Console.WriteLine(CountSubarrays(new[] { 1, 1, 1 }, 2));
Console.WriteLine(CountSubarrays(new[] { 1, 2, 3 }, 3));
Console.WriteLine(CountSubarrays(new[] { 3, 4, -7, 3, 1, 3, 1, -4, -2, -2 }, 0));`,
  });

// ---------- Kadane and rotation ----------

const kadaneRotate = (kadane: string, rotate: string) =>
  program({
    members: `// The largest sum of a non-empty contiguous subarray
static int MaxSubarray(int[] a)
{
${kadane}
}

// Rotates the array k steps to the right, in place, with O(1) extra memory
static void Rotate(int[] a, int k)
{
${rotate}
}

static void Reverse(int[] a, int from, int to)
{
    while (from < to)
    {
        int t = a[from]; a[from] = a[to]; a[to] = t;
        from++; to--;
    }
}`,
    main: `Console.WriteLine(MaxSubarray(new[] { -2, 1, -3, 4, -1, 2, 1, -5, 4 }));
Console.WriteLine(MaxSubarray(new[] { -3, -1, -2 }));
Console.WriteLine(MaxSubarray(new[] { 5, 4, -1, 7, 8 }));

var a = new[] { 1, 2, 3, 4, 5, 6, 7 };
Rotate(a, 3);
Console.WriteLine(string.Join(",", a));
var b = new[] { 1, 2, 3 };
Rotate(b, 10);
Console.WriteLine(string.Join(",", b));
var c = new int[0];
Rotate(c, 5);
Console.WriteLine(c.Length);`,
  });

export const arraysStringsModule: ModuleDef = {
  slug: "arrays-strings",
  title: L("Arrays and strings", "Масиви та рядки"),
  slides: [
    lecture("arrays-memory", L("Arrays, lists and strings in memory", "Масиви, списки й рядки в пам'яті")),
    lecture("two-pointers", L("The two-pointer technique", "Прийом двох вказівників")),
    lecture("sliding-window", L("The sliding window", "Ковзне вікно")),
    lecture("prefix-sums", L("Prefix sums and difference arrays", "Префіксні суми та масиви різниць")),
    quiz("arrays-quiz", L("Quiz: Arrays and strings", "Квіз «Масиви та рядки»"), [
      q(
        "insert-front",
        L("What does `list.Insert(0, x)` cost on a `List<int>` with n elements?", "Скільки коштує `list.Insert(0, x)` для `List<int>` з n елементів?"),
        [L("O(1)", "O(1)"), L("O(log n)", "O(log n)"), L("O(n)", "O(n)"), L("O(n²)", "O(n²)")],
        "c",
        L("O(n): every element moves one slot to the right", "O(n): кожен елемент зсувається на одну клітинку праворуч"),
      ),
      q(
        "string-concat",
        L(
          "Why is `s += word` in a loop over n words slow, and what fixes it?",
          "Чому `s += word` у циклі по n словах повільне і що це виправляє?",
        ),
        [
          L("Strings are immutable, so each `+=` copies the whole string so far", "Рядки незмінні, тож кожне `+=` копіює весь рядок, складений досі"),
          L("`+=` is slow because of the garbage collector; calling `GC.Collect()` fixes it", "`+=` повільне через збирач сміття; виклик `GC.Collect()` це виправить"),
          L("It isn't slow: the compiler always turns it into `StringBuilder`", "Воно не повільне: компілятор завжди перетворює його на `StringBuilder`"),
          L("Use `char[]` and `+=` on it instead", "Замість цього використати `char[]` і `+=` на ньому"),
        ],
        "a",
        L(
            "Strings are immutable, so each `+=` copies the whole string so far: O(n²) characters in total. `StringBuilder` or `string.Join` append into a growing buffer in O(n)",
            "Рядки незмінні, тож кожне `+=` копіює весь рядок, складений досі: разом O(n²) символів. `StringBuilder` або `string.Join` дописують у буфер, що росте, за O(n)",
          ),
      ),
      q(
        "two-pointers-when",
        L("When do two pointers moving towards each other work for \"find a pair with sum X\"?", "Коли два вказівники, що рухаються назустріч, працюють для «знайти пару із сумою X»?"),
        [
          L("Always, on any array", "Завжди, на будь-якому масиві"),
          L("When the array is sorted", "Коли масив відсортовано"),
          L("When all numbers are positive", "Коли всі числа додатні"),
          L("When the array has no duplicates", "Коли в масиві немає дублікатів"),
        ],
        "b",
        L(
            "When the array is sorted: if the sum is too small, only moving the left pointer can increase it, so no pair is skipped",
            "Коли масив відсортовано: якщо сума замала, збільшити її може лише зсув лівого вказівника, тож жодна пара не пропускається",
          ),
      ),
      q(
        "window-complexity",
        L(
          "A variable sliding window moves `right` from 0 to n−1 and sometimes moves `left` forward in an inner `while`. What is the complexity?",
          "Змінне ковзне вікно рухає `right` від 0 до n−1 і іноді зсуває `left` вперед у внутрішньому `while`. Яка складність?",
        ),
        [
          L("O(n²), because there is a loop inside a loop", "O(n²), бо є цикл у циклі"),
          L("O(n)", "O(n)"),
          L("O(n log n)", "O(n log n)"),
          L("O(k), the size of the window", "O(k), розмір вікна"),
        ],
        "b",
        L("O(n): each pointer only moves forward and at most n times in total", "O(n): кожен вказівник рухається лише вперед і загалом щонайбільше n разів"),
      ),
      q(
        "prefix",
        L(
          "With `prefix[i]` = the sum of the first i elements (`prefix[0] = 0`), what is the sum of `a[l..r]`, both ends included?",
          "Якщо `prefix[i]` — сума перших i елементів (`prefix[0] = 0`), чому дорівнює сума `a[l..r]` включно з обома кінцями?",
        ),
        [L("`prefix[r] - prefix[l]`", "`prefix[r] - prefix[l]`"), L("`prefix[r + 1] - prefix[l]`", "`prefix[r + 1] - prefix[l]`"), L("`prefix[r] - prefix[l - 1]`, always", "`prefix[r] - prefix[l - 1]`, завжди"), L("`prefix[r + 1] + prefix[l]`", "`prefix[r + 1] + prefix[l]`")],
        "b",
      ),
      q(
        "negative-window",
        L(
          "\"Count subarrays with sum exactly k\" where numbers may be negative. Why doesn't a sliding window work, and what does?",
          "«Порахувати підмасиви із сумою рівно k», числа можуть бути від'ємні. Чому ковзне вікно не працює і що працює?",
        ),
        [
          L("Growing may lower the sum; use prefix sums", "Розширення може зменшити суму; візьміть префіксні суми"),
          L("It works fine; negatives don't matter", "Вікно працює, від'ємні числа нічого не змінюють"),
          L("Sort the array first, then use the window", "Спершу відсортувати масив, потім вікно"),
          L("Only an O(n³) brute force works", "Працює лише перебір за O(n³)"),
        ],
        "a",
        L(
            "With negatives, growing the window can decrease the sum, so you can't tell which pointer to move. Prefix sums plus a dictionary of how often each prefix sum occurred solve it in O(n)",
            "З від'ємними числами розширення вікна може зменшити суму, тож незрозуміло, який вказівник рухати. Префіксні суми плюс словник, скільки разів траплялась кожна префіксна сума, розв'язують це за O(n)",
          ),
      ),
      q(
        "kadane",
        L("What is the idea of Kadane's algorithm for the maximum subarray sum?", "У чому ідея алгоритму Кадана для максимальної суми підмасиву?"),
        [
          L("Extend the previous best sum or start fresh", "Продовжити попередню найкращу суму чи почати нову"),
          L("Sort the array and take the positive numbers", "Відсортувати масив і взяти додатні числа"),
          L("Try every pair of start and end", "Перебрати кожну пару початку й кінця"),
          L("Binary search on the answer", "Бінарний пошук за відповіддю"),
        ],
        "a",
        L(
            "For each position keep the best sum of a subarray that ends exactly here: either extend the previous one or start fresh, whichever is larger",
            "Для кожної позиції тримати найкращу суму підмасиву, що закінчується саме тут: або продовжити попередній, або почати заново — що більше",
          ),
      ),
      q(
        "difference",
        L(
          "You must add `v` to every element in a range `[l, r]`, for a million ranges, and print the array at the end. What's efficient?",
          "Треба додати `v` до кожного елемента в діапазоні `[l, r]` для мільйона діапазонів і наприкінці надрукувати масив. Що ефективно?",
        ),
        [
          L("Loop over every range: O(total length of all ranges)", "Цикл по кожному діапазону: O(сумарна довжина діапазонів)"),
          L("A difference array", "Масив різниць"),
          L("Sort the ranges", "Відсортувати діапазони"),
          L("Use a `Dictionary<int, int>` per element", "Окремий `Dictionary<int, int>` на кожен елемент"),
        ],
        "b",
        L(
            "A difference array: `diff[l] += v; diff[r + 1] -= v` per range in O(1), then one prefix-sum pass rebuilds the array",
            "Масив різниць: `diff[l] += v; diff[r + 1] -= v` на кожен діапазон за O(1), потім один прохід префіксних сум відновлює масив",
          ),
      ),
    ]),
    csPractice({
      slug: "two-pointers-practice",
      title: L("Practice: Two pointers", "Практика: Два вказівники"),
      starter: twoPointers(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: twoPointers(
        `    int i = 0, j = s.Length - 1;
    while (i < j)
    {
        if (!char.IsLetterOrDigit(s[i])) { i++; continue; }
        if (!char.IsLetterOrDigit(s[j])) { j--; continue; }
        if (char.ToLowerInvariant(s[i]) != char.ToLowerInvariant(s[j])) return false;
        i++; j--;
    }
    return true;`,
        `    if (a.Length == 0) return 0;
    int write = 1;
    for (int read = 1; read < a.Length; read++)
        if (a[read] != a[write - 1]) a[write++] = a[read];
    return write;`,
        `    int i = 0, j = a.Length - 1;
    while (i < j)
    {
        int sum = a[i] + a[j];
        if (sum == target) return new[] { i, j };
        if (sum < target) i++; else j--;
    }
    return new[] { -1, -1 };`,
      ),
      expectedOutput: "\"A man, a plan, a canal: Panama\" -> True\n\"race a car\" -> False\n\"\" -> True\n\"No 'x' in Nixon\" -> True\n\"ab\" -> False\n5: 1,2,3,7,9\n0 1\n2,4\n0,2\n-1,-1\n",
    }),
    csPractice({
      slug: "sliding-window-practice",
      title: L("Practice: Sliding window", "Практика: Ковзне вікно"),
      starter: slidingWindow(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: slidingWindow(
        `    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int i = k; i < a.Length; i++)
    {
        sum += a[i] - a[i - k];
        best = Math.Max(best, sum);
    }
    return best;`,
        `    var last = new Dictionary<char, int>();
    int left = 0, best = 0;
    for (int right = 0; right < s.Length; right++)
    {
        int seen;
        if (last.TryGetValue(s[right], out seen) && seen >= left) left = seen + 1;
        last[s[right]] = right;
        best = Math.Max(best, right - left + 1);
    }
    return best;`,
        `    int left = 0, sum = 0, best = int.MaxValue;
    for (int right = 0; right < a.Length; right++)
    {
        sum += a[right];
        while (sum >= target)
        {
            best = Math.Min(best, right - left + 1);
            sum -= a[left++];
        }
    }
    return best == int.MaxValue ? 0 : best;`,
      ),
      expectedOutput: "9\n-3\n8\n\"abcabcbb\" -> 3\n\"bbbbb\" -> 1\n\"pwwkew\" -> 3\n\"\" -> 0\n\"abba\" -> 2\n\"dvdf\" -> 3\n2\n1\n0\n",
    }),
    csPractice({
      slug: "prefix-sums-practice",
      title: L("Practice: Prefix sums", "Практика: Префіксні суми"),
      starter: prefixSums(
        `        prefix = new long[0];
        // keep the array itself? Then every Sum is O(n)...`,
        `        ${NOT_DONE}`,
        NOT_DONE,
      ),
      solution: prefixSums(
        `        prefix = new long[a.Length + 1];
        for (int i = 0; i < a.Length; i++) prefix[i + 1] = prefix[i] + a[i];`,
        `        return prefix[to + 1] - prefix[from];`,
        `    // how many times each prefix sum has occurred so far; the empty prefix has sum 0
    var seen = new Dictionary<int, int> { { 0, 1 } };
    int sum = 0, count = 0;
    foreach (var x in a)
    {
        sum += x;
        int times;
        if (seen.TryGetValue(sum - k, out times)) count += times;
        seen.TryGetValue(sum, out times);
        seen[sum] = times + 1;
    }
    return count;`,
      ),
      expectedOutput: "29 10 9 3\n150003000000\n2\n2\n6\n",
    }),
    csPractice({
      slug: "kadane-rotate",
      title: L("Practice: Maximum subarray and rotation", "Практика: Максимальний підмасив і поворот"),
      starter: kadaneRotate(NOT_DONE, "    // move the elements here"),
      solution: kadaneRotate(
        `    int best = a[0], endingHere = a[0];
    for (int i = 1; i < a.Length; i++)
    {
        endingHere = Math.Max(a[i], endingHere + a[i]);
        best = Math.Max(best, endingHere);
    }
    return best;`,
        `    if (a.Length == 0) return;
    k %= a.Length;
    Reverse(a, 0, a.Length - 1);
    Reverse(a, 0, k - 1);
    Reverse(a, k, a.Length - 1);`,
      ),
      expectedOutput: "6\n-1\n23\n5,6,7,1,2,3,4\n3,1,2\n0\n",
    }),
  ],
};
