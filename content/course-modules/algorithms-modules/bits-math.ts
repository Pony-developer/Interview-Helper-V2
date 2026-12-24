import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Bit tricks ----------

const bits = (single: string, popcount: string, power: string, missing: string, subsets: string) =>
  program({
    members: `// Every number appears twice except one: find it in O(n) time and O(1) memory
static int SingleNumber(int[] a)
{
${single}
}

// The number of 1 bits, without Convert.ToString or loops over all 32 bits
static int PopCount(uint x)
{
${popcount}
}

static bool IsPowerOfTwo(long x)
{
${power}
}

// The numbers 0..n with one missing, in any order: find it without sorting or extra memory
static int Missing(int[] a)
{
${missing}
}

// All subsets of items, by counting a bitmask from 0 to 2^n - 1
static List<string> Subsets(char[] items)
{
${subsets}
}`,
    main: `Console.WriteLine(SingleNumber(new[] { 4, 1, 2, 1, 2 }) + " " + SingleNumber(new[] { 7 }) + " " + SingleNumber(new[] { -3, 5, 5 }));
Console.WriteLine(PopCount(0) + " " + PopCount(11) + " " + PopCount(128) + " " + PopCount(uint.MaxValue));
Console.WriteLine(IsPowerOfTwo(1) + " " + IsPowerOfTwo(64) + " " + IsPowerOfTwo(96) + " " + IsPowerOfTwo(0) + " " + IsPowerOfTwo(-8) + " " + IsPowerOfTwo(1L << 62));
Console.WriteLine(Missing(new[] { 3, 0, 1 }) + " " + Missing(new[] { 0, 1 }) + " " + Missing(new[] { 9, 6, 4, 2, 3, 5, 7, 0, 1 }) + " " + Missing(new[] { 1 }));
Console.WriteLine(string.Join(" ", Subsets("abc".ToCharArray()).Select(s => "{" + s + "}")));`,
  });

// ---------- Number theory ----------

const numbers = (gcd: string, sieve: string, powMod: string) =>
  program({
    members: `static long Gcd(long a, long b)
{
${gcd}
}

static long Lcm(long a, long b) { return a / Gcd(a, b) * b; }

// The number of primes up to n (inclusive), with the sieve of Eratosthenes
static int CountPrimes(int n)
{
${sieve}
}

// (b ^ e) % m without overflow, in O(log e)
static long PowMod(long b, long e, long m)
{
${powMod}
}`,
    main: `Console.WriteLine(Gcd(48, 18) + " " + Gcd(17, 5) + " " + Gcd(0, 9) + " " + Lcm(4, 6) + " " + Lcm(21, 6));
// the smallest number divisible by every number from 1 to 20
long l = 1;
for (int i = 1; i <= 20; i++) l = Lcm(l, i);
Console.WriteLine(l);

Console.WriteLine(CountPrimes(10) + " " + CountPrimes(1) + " " + CountPrimes(2) + " " + CountPrimes(100) + " " + CountPrimes(10000000));

Console.WriteLine(PowMod(2, 10, 1000) + " " + PowMod(3, 200, 1000000007) + " " + PowMod(7, 0, 13) + " " + PowMod(123456789, 987654321, 1000000007));
// Fermat: for a prime p and a not divisible by p, a^(p-1) % p == 1
Console.WriteLine(PowMod(5, 1000000006, 1000000007));`,
  });

// ---------- Integer puzzles ----------

const puzzles = (reverse: string, column: string, roman: string) =>
  program({
    members: `// Reverses the digits; returns 0 if the result doesn't fit in an int
static int ReverseDigits(int x)
{
${reverse}
}

// Spreadsheet column titles: 1 -> A, 26 -> Z, 27 -> AA, 28 -> AB, 702 -> ZZ, 703 -> AAA
static string ColumnTitle(int n)
{
${column}
}

// Roman numerals to int: "MCMXCIV" -> 1994
static int RomanToInt(string s)
{
${roman}
}`,
    main: `Console.WriteLine(ReverseDigits(123) + " " + ReverseDigits(-120) + " " + ReverseDigits(0) + " " + ReverseDigits(1534236469) + " " + ReverseDigits(-2147483412) + " " + ReverseDigits(int.MinValue));
Console.WriteLine(string.Join(" ", new[] { 1, 26, 27, 28, 52, 701, 702, 703, 16384 }.Select(ColumnTitle)));
Console.WriteLine(string.Join(" ", new[] { "III", "LVIII", "MCMXCIV", "IV", "XLII", "MMMCMXCIX" }.Select(RomanToInt)));`,
  });

// ---------- Shuffling, sampling, O(1) memory ----------

const onePass = (majority: string, shuffle: string, sample: string, missing: string) =>
  program({
    members: `// A small random generator, so that the output is the same on every run
static ulong state = 88172645463325252UL;
static int Next(int bound)                  // 0 .. bound - 1
{
    state ^= state << 13; state ^= state >> 7; state ^= state << 17;
    return (int)(state % (ulong)bound);
}

// The value that occurs more than a.Length / 2 times, or -1. O(n) time, O(1) memory
static int Majority(int[] a)
{
${majority}
}

// Shuffles in place: every order must be equally likely
static void Shuffle(int[] a)
{
${shuffle}
}

// k elements of a stream of unknown length, each with the same probability. O(k) memory
static List<int> Sample(IEnumerable<int> stream, int k)
{
${sample}
}

// The smallest positive integer that isn't in the array. O(n) time, O(1) memory, a may be changed
static int FirstMissingPositive(int[] a)
{
${missing}
}

static bool AllNear(IEnumerable<int> counts, double expected)
{
    return counts.All(c => Math.Abs(c - expected) < expected * 0.05);
}`,
    main: `Console.WriteLine(Majority(new[] { 3, 3, 4, 2, 3, 3, 5 }) + " " + Majority(new[] { 1, 2, 3 }) + " " + Majority(new[] { 2 }) + " " + Majority(new int[0]) + " " + Majority(new[] { 1, 1, 2, 2 }));
Console.WriteLine(Majority(Enumerable.Range(0, 400001).Select(i => i % 2 == 0 ? 7 : i).ToArray()));

// 60 000 shuffles of three cards: each of the 6 orders should come up about 10 000 times
var orders = new Dictionary<string, int>();
for (int i = 0; i < 60000; i++)
{
    var cards = new[] { 1, 2, 3 };
    Shuffle(cards);
    string key = string.Join("", cards);
    int c;
    orders.TryGetValue(key, out c);
    orders[key] = c + 1;
}
Console.WriteLine("shuffle: orders=" + orders.Count + " fair=" + AllNear(orders.Values, 10000));

// 50 000 samples of 3 numbers out of 1..10: each number should be chosen about 15 000 times
var chosen = new int[11];
for (int i = 0; i < 50000; i++)
    foreach (int x in Sample(Enumerable.Range(1, 10), 3)) chosen[x]++;
Console.WriteLine("sample: fair=" + AllNear(chosen.Skip(1), 15000) + " short stream=" + Sample(new[] { 4, 5 }, 3).Count);

Console.WriteLine(FirstMissingPositive(new[] { 3, 4, -1, 1 }) + " " + FirstMissingPositive(new[] { 1, 2, 0 }) + " " + FirstMissingPositive(new[] { 7, 8, 9 }) + " " + FirstMissingPositive(new[] { 1, 1 }) + " " + FirstMissingPositive(new int[0]));
Console.WriteLine(FirstMissingPositive(Enumerable.Range(1, 10000).Reverse().ToArray()));`,
  });

export const bitsMathModule: ModuleDef = {
  slug: "bits-math",
  title: L("Bit manipulation and maths", "Бітові операції та математика"),
  slides: [
    lecture("bit-manipulation", L("Bit manipulation", "Бітові операції")),
    lecture("math-for-interviews", L("Maths for interviews: primes, GCD, modular arithmetic, overflow", "Математика для співбесід: прості числа, НСД, модульна арифметика, переповнення")),
    lecture("one-pass-tricks", L("Shuffling, sampling and O(1)-memory tricks", "Перемішування, вибірка та прийоми з O(1) пам'яті")),
    quiz("bits-math-quiz", L("Quiz: Bits and maths", "Квіз «Біти та математика»"), [
      q(
        "xor",
        L("Why does XOR-ing all numbers find the one that appears once when every other appears twice?", "Чому XOR усіх чисел знаходить те, що трапляється один раз, коли решта трапляються двічі?"),
        [
          L("Pairs cancel out: `x ^ x = 0`", "Пари взаємно знищуються: `x ^ x = 0`"),
          L("XOR sorts the numbers", "XOR сортує числа"),
          L("It only works for positive numbers", "Це працює лише для додатних чисел"),
          L("XOR counts occurrences", "XOR рахує входження"),
        ],
        "a",
        L("`x ^ x = 0` and `x ^ 0 = x`, and XOR is commutative, so the pairs cancel out", "`x ^ x = 0` і `x ^ 0 = x`, а XOR комутативний, тож пари взаємно знищуються"),
      ),
      q(
        "power-two",
        L("Why does `x > 0 && (x & (x - 1)) == 0` test for a power of two?", "Чому `x > 0 && (x & (x - 1)) == 0` перевіряє, чи є число степенем двійки?"),
        [
          L("`x − 1` flips the lowest set bit and every bit below it", "`x − 1` інвертує наймолодший встановлений біт і всі біти під ним"),
          L("It checks that x is even", "Перевіряє, що x парне"),
          L("It divides by two until 1", "Ділить на два до 1"),
          L("It's a random trick that doesn't always work", "Це випадковий трюк, що не завжди працює"),
        ],
        "a",
        L(
            "`x − 1` flips the lowest set bit and every bit below it; the AND is 0 only when that lowest bit was the only one",
            "`x − 1` інвертує наймолодший встановлений біт і всі біти під ним; AND дає 0 лише тоді, коли цей біт був єдиним",
          ),
      ),
      q(
        "shift",
        L("In C#, what is `-8 >> 1` and what is `1 << 31` for an `int`?", "Чому в C# дорівнюють `-8 >> 1` і `1 << 31` для `int`?"),
        [
          L("−4 and int.MinValue", "−4 та int.MinValue"),
          L("4 and 2147483648", "4 і 2147483648"),
          L("Both throw OverflowException", "Обидва кидають OverflowException"),
          L("−4 and 0", "−4 і 0"),
        ],
        "a",
        L(
            "−4 (arithmetic shift keeps the sign) and int.MinValue (the bit lands in the sign position)",
            "−4 (арифметичний зсув зберігає знак) і int.MinValue (біт потрапляє в позицію знака)",
          ),
      ),
      q(
        "sieve",
        L("What is the time complexity of the sieve of Eratosthenes up to n?", "Яка часова складність решета Ератосфена до n?"),
        [L("O(n²)", "O(n²)"), L("O(n log log n)", "O(n log log n)"), L("O(√n)", "O(√n)"), L("O(2ⁿ)", "O(2ⁿ)")],
        "b",
      ),
      q(
        "gcd",
        L("Euclid's algorithm `gcd(a, b) = gcd(b, a % b)` takes how many steps?", "Скільки кроків робить алгоритм Евкліда `gcd(a, b) = gcd(b, a % b)`?"),
        [L("O(log min(a, b))", "O(log min(a, b))"), L("O(a + b)", "O(a + b)"), L("O(√a)", "O(√a)"), L("O(a · b)", "O(a · b)")],
        "a",
      ),
      q(
        "overflow",
        L("`int x = int.MaxValue; x++;` in a default C# project. What happens?", "`int x = int.MaxValue; x++;` у звичайному проєкті C#. Що станеться?"),
        [
          L("It silently wraps to int.MinValue", "Мовчки перейде в int.MinValue"),
          L("It throws OverflowException", "Кине OverflowException"),
          L("x becomes long automatically", "x автоматично стає long"),
          L("x stays int.MaxValue", "x лишиться int.MaxValue"),
        ],
        "a",
        L(
            "It silently wraps to int.MinValue (unchecked by default); wrap the code in `checked` to get an OverflowException",
            "Мовчки перейде в int.MinValue (за замовчуванням unchecked); обгорніть код у `checked`, щоб отримати OverflowException",
          ),
      ),
      q(
        "mod",
        L("Why do problems ask for the answer modulo 1 000 000 007?", "Чому задачі просять відповідь за модулем 1 000 000 007?"),
        [
          L("The true answer is huge", "Справжня відповідь величезна"),
          L("It's a lucky number", "Це щасливе число"),
          L("To make the answer negative", "Щоб відповідь була від'ємною"),
          L("Because int has 1 000 000 007 values", "Бо int має 1 000 000 007 значень"),
        ],
        "a",
        L(
            "The true answer is huge; 10⁹ + 7 is prime and small enough that the product of two remainders fits in a long",
            "Справжня відповідь величезна; 10⁹ + 7 — просте число, досить мале, щоб добуток двох остач уміщався в long",
          ),
      ),
      q(
        "mod-negative",
        L("In C#, what is `-7 % 3`, and how do you get a non-negative remainder?", "Чому в C# дорівнює `-7 % 3` і як отримати невід'ємну остачу?"),
        [L("2; nothing to do", "2; нічого робити не треба"), L("−1; use `((a % m) + m) % m`", "−1; використовуйте `((a % m) + m) % m`"), L("1; use Math.Abs", "1; використовуйте Math.Abs"), L("It throws", "Кидає виняток")],
        "b",
      ),
      q(
        "shuffle",
        L(
          "Which algorithm shuffles an array so that every order is equally likely?",
          "Який алгоритм перемішує масив так, що кожен порядок однаково ймовірний?",
        ),
        [
          L("`Array.Sort` with a comparer that returns a random sign", "`Array.Sort` із компаратором, що повертає випадковий знак"),
          L("Swap each `a[i]` with a random position of the whole array", "Міняти кожен `a[i]` з випадковою позицією всього масиву"),
          L("Fisher–Yates: from the end, swap `a[i]` with a random `j ≤ i`", "Фішер–Єйтс: з кінця міняти `a[i]` з випадковим `j ≤ i`"),
          L("Reverse the array a random number of times", "Перевернути масив випадкову кількість разів"),
        ],
        "c",
        L(
          "Fisher–Yates makes n! equally likely choices. Swapping with any position makes nⁿ of them, which can't be split evenly between n! orders, so some orders come up more often",
          "Фішер–Єйтс робить n! рівноймовірних виборів. Обмін із будь-якою позицією дає їх nⁿ, а їх не поділити порівну між n! порядками, тож деякі порядки трапляються частіше",
        ),
      ),
      q(
        "reservoir",
        L(
          "You read a stream of unknown length and need one uniformly random line, with O(1) memory. With what probability do you replace the kept line by the i-th one (counting from 1)?",
          "Ви читаєте потік невідомої довжини й маєте отримати один рівномірно випадковий рядок з O(1) пам'яті. З якою ймовірністю замінювати збережений рядок на i-тий (рахуючи від 1)?",
        ),
        [L("1/2", "1/2"), L("i/n", "i/n"), L("1/n", "1/n"), L("1/i", "1/i")],
        "d",
        L(
          "1/i: then after i lines each of them is kept with probability 1/i, whatever the final length turns out to be. This is reservoir sampling with k = 1",
          "1/i: тоді після i рядків кожен із них збережено з імовірністю 1/i, хоч якою виявиться довжина. Це резервуарна вибірка з k = 1",
        ),
      ),
    ]),
    csPractice({
      slug: "bit-tricks",
      title: L("Practice: Bit tricks", "Практика: Бітові трюки"),
      starter: bits(
        `    var seen = new HashSet<int>();
    foreach (var x in a) if (!seen.Add(x)) seen.Remove(x);
    return seen.First();   // correct, but O(n) extra memory`,
        `    return Convert.ToString(x, 2).Count(c => c == '1');`,
        `    return Math.Log(x, 2) % 1 == 0;`,
        NOT_DONE,
        NOT_DONE,
      ),
      solution: bits(
        `    int result = 0;
    foreach (var x in a) result ^= x;
    return result;`,
        `    int count = 0;
    while (x != 0)
    {
        x &= x - 1;          // clears the lowest set bit
        count++;
    }
    return count;`,
        `    return x > 0 && (x & (x - 1)) == 0;`,
        `    int result = a.Length;                    // XOR of 0..n and of the array leaves the missing one
    for (int i = 0; i < a.Length; i++) result ^= i ^ a[i];
    return result;`,
        `    var result = new List<string>();
    for (int mask = 0; mask < 1 << items.Length; mask++)
    {
        var sb = new StringBuilder();
        for (int i = 0; i < items.Length; i++)
            if ((mask & (1 << i)) != 0) sb.Append(items[i]);
        result.Add(sb.ToString());
    }
    return result;`,
      ),
      expectedOutput: "4 7 -3\n0 3 1 32\nTrue True False False False True\n2 2 8 0\n{} {a} {b} {ab} {c} {ac} {bc} {abc}\n",
    }),
    csPractice({
      slug: "number-theory",
      title: L("Practice: GCD, primes and modular powers", "Практика: НСД, прості числа й степені за модулем"),
      starter: numbers(
        `    for (long d = Math.Min(a, b); d > 1; d--) if (a % d == 0 && b % d == 0) return d;
    return Math.Max(a, b) == 0 ? 0 : (Math.Min(a, b) == 0 ? Math.Max(a, b) : 1);`,
        `    int count = 0;
    for (int i = 2; i <= n; i++)
    {
        bool prime = true;
        for (int d = 2; d * d <= i; d++) if (i % d == 0) { prime = false; break; }
        if (prime) count++;
    }
    return count;   // O(n·√n): slow for ten million`,
        NOT_DONE,
      ),
      solution: numbers(
        `    while (b != 0) { long t = a % b; a = b; b = t; }
    return a;`,
        `    if (n < 2) return 0;
    var composite = new bool[n + 1];
    int count = 0;
    for (long i = 2; i <= n; i++)
    {
        if (composite[i]) continue;
        count++;
        for (long j = i * i; j <= n; j += i) composite[j] = true;   // smaller multiples were crossed out already
    }
    return count;`,
        `    long result = 1;
    b %= m;
    while (e > 0)
    {
        if ((e & 1) == 1) result = result * b % m;
        b = b * b % m;
        e >>= 1;
    }
    return result % m;`,
      ),
      expectedOutput: "6 1 9 12 42\n232792560\n4 0 1 25 664579\n24 136318165 1 652541198\n1\n",
    }),
    csPractice({
      slug: "integer-puzzles",
      title: L("Practice: Digits, column titles and Roman numerals", "Практика: Цифри, назви стовпців і римські числа"),
      starter: puzzles(
        `    var s = new string(Math.Abs(x).ToString().Reverse().ToArray());
    return int.Parse(s) * Math.Sign(x);   // overflows, and Math.Abs(int.MinValue) throws`,
        NOT_DONE,
        NOT_DONE,
      ),
      solution: puzzles(
        `    long result = 0;
    while (x != 0)
    {
        result = result * 10 + x % 10;        // % keeps the sign, so negatives work too
        x /= 10;
    }
    return result < int.MinValue || result > int.MaxValue ? 0 : (int)result;`,
        `    var sb = new StringBuilder();
    while (n > 0)
    {
        n--;                                  // bijective base 26: there is no zero digit
        sb.Insert(0, (char)('A' + n % 26));
        n /= 26;
    }
    return sb.ToString();`,
        `    var value = new Dictionary<char, int> { { 'I', 1 }, { 'V', 5 }, { 'X', 10 }, { 'L', 50 }, { 'C', 100 }, { 'D', 500 }, { 'M', 1000 } };
    int total = 0;
    for (int i = 0; i < s.Length; i++)
    {
        int v = value[s[i]];
        if (i + 1 < s.Length && v < value[s[i + 1]]) total -= v;   // IV, IX, XL, XC, CD, CM
        else total += v;
    }
    return total;`,
      ),
      expectedOutput: "321 -21 0 0 -2143847412 0\nA Z AA AB AZ ZY ZZ AAA XFD\n3 58 1994 4 42 3999\n",
    }),
    csPractice({
      slug: "one-pass-tricks-practice",
      title: L("Practice: Majority vote, a fair shuffle, sampling and the first missing number", "Практика: Голосування більшості, чесне перемішування, вибірка й перше відсутнє число"),
      starter: onePass(
        `    // O(n²): too slow for a big array
    foreach (int x in a)
        if (a.Count(y => y == x) > a.Length / 2) return x;
    return -1;`,
        `    // looks random, but some orders come up more often than others
    for (int i = 0; i < a.Length; i++)
    {
        int j = Next(a.Length);
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }`,
        `    return stream.Take(k).ToList();          // always the first k`,
        `    // O(n²)
    int candidate = 1;
    while (a.Contains(candidate)) candidate++;
    return candidate;`,
      ),
      solution: onePass(
        `    int candidate = 0, votes = 0;
    foreach (int x in a)
    {
        if (votes == 0) candidate = x;
        votes += x == candidate ? 1 : -1;
    }
    int count = 0;                           // the vote only proposes a candidate: check it
    foreach (int x in a) if (x == candidate) count++;
    return count > a.Length / 2 ? candidate : -1;`,
        `    for (int i = a.Length - 1; i > 0; i--)
    {
        int j = Next(i + 1);                 // 0 .. i, i itself included
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }`,
        `    var kept = new List<int>();
    int seen = 0;
    foreach (int x in stream)
    {
        seen++;
        if (kept.Count < k) { kept.Add(x); continue; }
        int j = Next(seen);                  // the new element stays with probability k / seen
        if (j < k) kept[j] = x;
    }
    return kept;`,
        `    // put every value v in 1..n at index v - 1
    for (int i = 0; i < a.Length; i++)
        while (a[i] >= 1 && a[i] <= a.Length && a[a[i] - 1] != a[i])
        {
            int home = a[i] - 1;
            int t = a[home]; a[home] = a[i]; a[i] = t;
        }
    for (int i = 0; i < a.Length; i++)
        if (a[i] != i + 1) return i + 1;
    return a.Length + 1;`,
      ),
      expectedOutput: "3 -1 2 -1 -1\n7\nshuffle: orders=6 fair=True\nsample: fair=True short stream=2\n2 3 1 2 1\n10001\n",
    }),
  ],
};
