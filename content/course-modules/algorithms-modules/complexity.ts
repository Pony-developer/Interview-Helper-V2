import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

// ---------- Pair sum: from O(n²) to O(n) ----------

const pairSumMain = `Console.WriteLine(CountPairs(new[] { 1, 5, 7, -1, 5 }, 6));
Console.WriteLine(CountPairs(new[] { 1, 1, 1, 1 }, 2));
Console.WriteLine(CountPairs(new[] { 3, 4, 5 }, 100));
Console.WriteLine(CountPairs(new int[0], 0));

// 200 000 numbers: an O(n²) solution makes 20 billion comparisons and never finishes in time
var big = new int[200000];
for (int i = 0; i < big.Length; i++) big[i] = i % 1000;
Console.WriteLine(CountPairs(big, 999));`;

const pairSum = (body: string) =>
  program({
    members: `// How many pairs of positions i < j have numbers[i] + numbers[j] == target?
static long CountPairs(int[] numbers, int target)
{
${body}
}`,
    main: pairSumMain,
  });

// ---------- A growable array: amortized O(1) ----------

const growableTypes = (addBody: string) => `class GrowableArray
{
    private int[] items = new int[1];
    public int Count { get; private set; }
    public int Capacity { get { return items.Length; } }
    // How many elements were copied while growing, over the whole life of the array
    public long Copies { get; private set; }

    public void Add(int value)
    {
${addBody}
    }

    public int this[int index]
    {
        get
        {
            if (index < 0 || index >= Count) throw new IndexOutOfRangeException();
            return items[index];
        }
    }
}`;

const growableMain = `foreach (var n in new[] { 1, 10, 1000, 20000 })
{
    var list = new GrowableArray();
    for (int i = 0; i < n; i++) list.Add(i * 2);
    Console.WriteLine("n=" + n + " capacity=" + list.Capacity + " copies=" + list.Copies + " last=" + list[n - 1]);
}`;

const growable = (addBody: string) => program({ types: growableTypes(addBody), members: "", main: growableMain });

export const complexityModule: ModuleDef = {
  slug: "complexity",
  title: L("Complexity and Big O", "Складність і Big O"),
  slides: [
    lecture("course-intro", L("How to learn algorithms", "Як вивчати алгоритми")),
    lecture("big-o-deep", L("Big O, Omega and Theta", "Big O, Omega і Theta")),
    lecture("analyzing-code", L("Analyzing code: loops, recursion, amortized cost", "Аналіз коду: цикли, рекурсія, амортизована вартість")),
    lecture("constraints", L("Reading the constraints: which complexity fits", "Читаємо обмеження: яка складність підійде")),
    quiz("complexity-quiz", L("Quiz: Complexity and Big O", "Квіз «Складність і Big O»"), [
      q(
        "nested-dependent",
        L(
          "What is the time complexity?\n\n```csharp\nfor (int i = 0; i < n; i++)\n    for (int j = i + 1; j < n; j++)\n        Check(a[i], a[j]);\n```",
          "Яка часова складність?\n\n```csharp\nfor (int i = 0; i < n; i++)\n    for (int j = i + 1; j < n; j++)\n        Check(a[i], a[j]);\n```",
        ),
        [L("O(n)", "O(n)"), L("O(n log n)", "O(n log n)"), L("O(n²)", "O(n²)"), L("O(2ⁿ)", "O(2ⁿ)")],
        "c",
        L("O(n²): the body runs n(n−1)/2 times", "O(n²): тіло виконується n(n−1)/2 разів"),
      ),
      q(
        "halving",
        L(
          "What is the time complexity?\n\n```csharp\nint steps = 0;\nfor (int i = n; i > 1; i /= 2) steps++;\n```",
          "Яка часова складність?\n\n```csharp\nint steps = 0;\nfor (int i = n; i > 1; i /= 2) steps++;\n```",
        ),
        [L("O(log n)", "O(log n)"), L("O(n / 2), so O(n)", "O(n / 2), тобто O(n)"), L("O(√n)", "O(√n)"), L("O(1)", "O(1)")],
        "a",
      ),
      q(
        "drop",
        L("Which of these are O(n²)? Choose all that apply.", "Що з цього є O(n²)? Оберіть усі правильні варіанти."),
        [L("3n² + 1000n + 5", "3n² + 1000n + 5"), L("n² / 100", "n² / 100"), L("n log n", "n log n"), L("n(n − 1) / 2", "n(n − 1) / 2"), L("n³ / n", "n³ / n")],
        ["a", "b", "d", "e"],
      ),
      q(
        "amortized",
        L(
          "`List<T>.Add` sometimes copies the whole array into a twice-larger one. What is the cost of `Add`?",
          "`List<T>.Add` іноді копіює весь масив у вдвічі більший. Яка вартість `Add`?",
        ),
        [
          L("O(n) every time, because copying is O(n)", "O(n) щоразу, бо копіювання коштує O(n)"),
          L("O(1) amortized", "O(1) амортизовано"),
          L("O(log n), because the capacity doubles", "O(log n), бо місткість подвоюється"),
          L("O(1) always, copying is free in .NET", "Завжди O(1), копіювання в .NET безкоштовне"),
        ],
        "b",
        L(
            "O(1) amortized: n adds copy fewer than 2n elements in total, so the average per add is constant, though a single add can be O(n)",
            "O(1) амортизовано: n додавань разом копіюють менше ніж 2n елементів, тож у середньому на одне додавання це константа, хоча окреме додавання може коштувати O(n)",
          ),
      ),
      q(
        "space-recursion",
        L(
          "What is the extra space of this recursive sum of an array of n numbers?\n\n```csharp\nstatic int Sum(int[] a, int i) => i == a.Length ? 0 : a[i] + Sum(a, i + 1);\n```",
          "Скільки додаткової пам'яті використовує ця рекурсивна сума масиву з n чисел?\n\n```csharp\nstatic int Sum(int[] a, int i) => i == a.Length ? 0 : a[i] + Sum(a, i + 1);\n```",
        ),
        [
          L("O(1): it creates no arrays", "O(1): вона не створює масивів"),
          L("O(n)", "O(n)"),
          L("O(log n)", "O(log n)"),
          L("O(n²)", "O(n²)"),
        ],
        "b",
        L("O(n): every call waits on the call stack until the deeper one returns", "O(n): кожен виклик чекає на стеку викликів, доки не повернеться глибший"),
      ),
      q(
        "constraints",
        L(
          "The task says n ≤ 200 000 and the time limit is one second. Which complexity should you aim for?",
          "В умові n ≤ 200 000, а обмеження часу — одна секунда. На яку складність варто цілитися?",
        ),
        [
          L("O(n²) is fine, it's only 4·10¹⁰ operations", "O(n²) підійде, це лише 4·10¹⁰ операцій"),
          L("O(n log n) or O(n)", "O(n log n) або O(n)"),
          L("O(2ⁿ)", "O(2ⁿ)"),
          L("Only O(1) will pass", "Пройде лише O(1)"),
        ],
        "b",
        L("O(n log n) or O(n): about 3.5 million or 200 thousand steps", "O(n log n) або O(n): близько 3,5 мільйона чи 200 тисяч кроків"),
      ),
      q(
        "theta",
        L("What is the difference between O, Ω and Θ?", "Яка різниця між O, Ω і Θ?"),
        [
          L(
            "O is an upper bound, Ω a lower bound, and Θ a tight bound (both at once)",
            "O — верхня межа, Ω — нижня межа, а Θ — точна межа (обидві одночасно)",
          ),
          L("O is the worst case, Ω the best case, Θ the average case, always", "O — завжди найгірший випадок, Ω — найкращий, Θ — середній"),
          L("They are three names for the same thing", "Це три назви однієї речі"),
          L("O is for time, Ω for memory, Θ for both", "O для часу, Ω для пам'яті, Θ для обох"),
        ],
        "a",
      ),
      q(
        "two-inputs",
        L(
          "A method loops over `orders` (n items) and, for each, loops over `products` (m items). Afterwards it sorts `orders`. What is the complexity?",
          "Метод перебирає `orders` (n елементів) і для кожного перебирає `products` (m елементів). Потім сортує `orders`. Яка складність?",
        ),
        [L("O(n²)", "O(n²)"), L("O(n · m + n log n)", "O(n · m + n log n)"), L("O(n + m)", "O(n + m)"), L("O(m log m)", "O(m log m)")],
        "b",
      ),
    ]),
    csPractice({
      slug: "pair-sum",
      title: L("Practice: Count pairs in O(n)", "Практика: Порахувати пари за O(n)"),
      starter: pairSum(`    long count = 0;
    for (int i = 0; i < numbers.Length; i++)
        for (int j = i + 1; j < numbers.Length; j++)
            if (numbers[i] + numbers[j] == target) count++;
    return count;`),
      solution: pairSum(`    // How many times we have already seen each number to the left of the current one
    var seen = new Dictionary<int, int>();
    long count = 0;
    foreach (var x in numbers)
    {
        int need = target - x, times;
        if (seen.TryGetValue(need, out times)) count += times;
        int mine;
        seen.TryGetValue(x, out mine);
        seen[x] = mine + 1;
    }
    return count;`),
      expectedOutput: "3\n6\n0\n0\n20000000\n",
    }),
    csPractice({
      slug: "growable-array",
      title: L("Practice: A growable array", "Практика: Масив, що росте"),
      starter: growable(`        if (Count == items.Length)
        {
            // grow by one: every Add copies the whole array
            var bigger = new int[items.Length + 1];
            for (int i = 0; i < Count; i++) bigger[i] = items[i];
            Copies += Count;
            items = bigger;
        }
        items[Count++] = value;`),
      solution: growable(`        if (Count == items.Length)
        {
            var bigger = new int[items.Length * 2];
            Array.Copy(items, bigger, Count);
            Copies += Count;
            items = bigger;
        }
        items[Count++] = value;`),
      expectedOutput: "n=1 capacity=1 copies=0 last=0\nn=10 capacity=16 copies=15 last=18\nn=1000 capacity=1024 copies=1023 last=1998\nn=20000 capacity=32768 copies=32767 last=39998\n",
    }),
  ],
};
