import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Elementary sorts ----------

const elementary = (insertion: string, selection: string) =>
  program({
    members: `// Sorts in place; returns how many times an element was shifted one slot to the right
static long InsertionSort(int[] a)
{
${insertion}
}

// Sorts in place; returns how many swaps were made (a swap of an element with itself doesn't count)
static int SelectionSort(int[] a)
{
${selection}
}`,
    main: `foreach (var input in new[] { new[] { 5, 2, 4, 6, 1, 3 }, new[] { 1, 2, 3, 4, 5 }, new[] { 5, 4, 3, 2, 1 }, new int[0] })
{
    var x = (int[])input.Clone();
    var y = (int[])input.Clone();
    long shifts = InsertionSort(x);
    int swaps = SelectionSort(y);
    Console.WriteLine(string.Join(",", x) + " shifts=" + shifts + " | " + string.Join(",", y) + " swaps=" + swaps);
}
// almost sorted input: insertion sort is nearly linear
var almost = new int[100000];
for (int i = 0; i < almost.Length; i++) almost[i] = i;
for (int i = 0; i + 1 < almost.Length; i += 1000) { int t = almost[i]; almost[i] = almost[i + 1]; almost[i + 1] = t; }
Console.WriteLine("almost sorted: shifts=" + InsertionSort(almost) + " sorted=" + (almost[0] == 0 && almost[99999] == 99999));`,
  });

// ---------- Quicksort and quickselect ----------

const quick = (partition: string, sort: string, select: string) =>
  program({
    members: `// Lomuto partition of a[lo..hi] around the pivot a[hi]: returns the pivot's final index
static int Partition(int[] a, int lo, int hi)
{
${partition}
}

static void QuickSort(int[] a, int lo, int hi)
{
${sort}
}

// The k-th smallest element (k = 0 is the minimum) in O(n) on average; may reorder a
static int QuickSelect(int[] a, int k)
{
${select}
}

static void Swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`,
    main: `var a = new[] { 3, 7, 8, 5, 2, 1, 9, 5, 4 };
int p = Partition(a, 0, a.Length - 1);
Console.WriteLine("pivot at " + p + ": " + string.Join(",", a));

var b = new[] { 10, -3, 7, 7, 0, 22, 5, -3, 1 };
QuickSort(b, 0, b.Length - 1);
Console.WriteLine(string.Join(",", b));

var rnd = new Random(42);
var big = new int[200000];
for (int i = 0; i < big.Length; i++) big[i] = rnd.Next(1000000);
var original = (int[])big.Clone();
var copy = (int[])big.Clone();
QuickSort(big, 0, big.Length - 1);
Array.Sort(copy);
Console.WriteLine("matches Array.Sort: " + big.SequenceEqual(copy));

var c = new[] { 7, 10, 4, 3, 20, 15 };
Console.WriteLine(QuickSelect((int[])c.Clone(), 0) + " " + QuickSelect((int[])c.Clone(), 2) + " " + QuickSelect((int[])c.Clone(), 5));
Console.WriteLine(QuickSelect(original, 100000) == copy[100000]);`,
  });

// ---------- Counting and radix sort ----------

const linear = (counting: string, radix: string) =>
  program({
    types: `class Person
{
    public string Name;
    public int Age;
    public Person(string name, int age) { Name = name; Age = age; }
}`,
    members: `// Stable counting sort by age (0..120): people with the same age keep their order
static Person[] SortByAge(Person[] people)
{
${counting}
}

// LSD radix sort of non-negative ints, one decimal digit at a time, each pass a stable counting sort
static int[] RadixSort(int[] a)
{
${radix}
}`,
    main: `var people = new[]
{
    new Person("Olena", 34), new Person("Taras", 25), new Person("Iryna", 34),
    new Person("Bohdan", 19), new Person("Marta", 25), new Person("Petro", 70),
};
Console.WriteLine(string.Join(" ", SortByAge(people).Select(p => p.Name + ":" + p.Age)));
Console.WriteLine(SortByAge(new Person[0]).Length);

Console.WriteLine(string.Join(",", RadixSort(new[] { 170, 45, 75, 90, 802, 24, 2, 66 })));
Console.WriteLine(string.Join(",", RadixSort(new[] { 5, 0, 1000000, 99, 0 })));
var rnd = new Random(7);
var big = new int[100000];
for (int i = 0; i < big.Length; i++) big[i] = rnd.Next(int.MaxValue);
var sorted = RadixSort(big);
var expected = (int[])big.Clone();
Array.Sort(expected);
Console.WriteLine("matches Array.Sort: " + sorted.SequenceEqual(expected));`,
  });

// ---------- Custom ordering ----------

const custom = (sortFiles: string, largest: string) =>
  program({
    types: `class FileEntry
{
    public string Name;
    public long Size;
    public bool IsFolder;
    public FileEntry(string name, long size, bool isFolder) { Name = name; Size = size; IsFolder = isFolder; }
}`,
    members: `// Folders first; then by size, largest first; then by name, case-insensitively, A to Z
static void SortFiles(List<FileEntry> files)
{
${sortFiles}
}

// Arranges the numbers to form the largest possible number, as a string ("0" rather than "000")
static string LargestNumber(int[] numbers)
{
${largest}
}`,
    main: `var files = new List<FileEntry>
{
    new FileEntry("notes.txt", 120, false), new FileEntry("src", 0, true), new FileEntry("Photo.jpg", 5000, false),
    new FileEntry("archive.zip", 5000, false), new FileEntry("docs", 0, true), new FileEntry("a.txt", 120, false),
    new FileEntry("Build", 0, true),
};
SortFiles(files);
Console.WriteLine(string.Join(" ", files.Select(f => f.Name)));

Console.WriteLine(LargestNumber(new[] { 10, 2 }));
Console.WriteLine(LargestNumber(new[] { 3, 30, 34, 5, 9 }));
Console.WriteLine(LargestNumber(new[] { 0, 0, 0 }));
Console.WriteLine(LargestNumber(new[] { 121, 12 }));
Console.WriteLine(LargestNumber(new[] { 824, 938, 1399, 5607, 6973, 5703, 9609, 4398, 8247 }));`,
  });

export const sortingModule: ModuleDef = {
  slug: "sorting",
  title: L("Sorting", "Сортування"),
  slides: [
    lecture("sorting-basics", L("Sorting basics and the simple sorts", "Основи сортування та прості сортування")),
    lecture("merge-quick-heap", L("Merge sort, quicksort and heapsort", "Сортування злиттям, quicksort і пірамідальне")),
    lecture("linear-sorts", L("Sorting without comparisons: counting, radix, bucket", "Сортування без порівнянь: підрахунком, порозрядне, блочне")),
    lecture("sorting-dotnet", L("Sorting in .NET: comparers, stability and k-th elements", "Сортування в .NET: компаратори, стабільність і k-ті елементи")),
    quiz("sorting-quiz", L("Quiz: Sorting", "Квіз «Сортування»"), [
      q(
        "stable",
        L("What does it mean that a sort is stable?", "Що означає, що сортування стабільне?"),
        [
          L("It never crashes", "Воно ніколи не падає"),
          L("Equal elements keep their order", "Рівні елементи зберігають порядок"),
          L("It always runs in O(n log n)", "Воно завжди працює за O(n log n)"),
          L("It uses O(1) extra memory", "Воно використовує O(1) додаткової пам'яті"),
        ],
        "b",
        L("Elements with equal keys keep their original relative order", "Елементи з рівними ключами зберігають свій початковий взаємний порядок"),
      ),
      q(
        "array-sort",
        L("Which of these are stable in .NET? Choose all that apply.", "Що з цього стабільне в .NET? Оберіть усі правильні варіанти."),
        [L("LINQ `OrderBy` / `ThenBy`", "LINQ `OrderBy` / `ThenBy`"), L("`Array.Sort`", "`Array.Sort`"), L("`List<T>.Sort`", "`List<T>.Sort`"), L("Merge sort", "Сортування злиттям")],
        ["a", "d"],
      ),
      q(
        "lower-bound",
        L("Why can't any comparison sort beat O(n log n) in the worst case?", "Чому жодне сортування порівняннями не може бути кращим за O(n log n) у найгіршому випадку?"),
        [
          L("Because computers are too slow", "Бо комп'ютери надто повільні"),
          L("Two outcomes per test, n! orders", "Два результати на порівняння, n! порядків"),
          L("It can: quicksort is O(n)", "Може: quicksort — O(n)"),
          L("Because of recursion", "Через рекурсію"),
        ],
        "b",
        L(
            "There are n! possible orders, and each comparison has two outcomes, so telling them apart takes at least log₂(n!) ≈ n log n comparisons",
            "Можливих порядків n!, а кожне порівняння має два результати, тож щоб їх розрізнити, потрібно щонайменше log₂(n!) ≈ n log n порівнянь",
          ),
      ),
      q(
        "quick-worst",
        L("When does quicksort with the last element as the pivot hit O(n²)?", "Коли quicksort з останнім елементом як опорним скочується до O(n²)?"),
        [
          L("On random input", "На випадковому вході"),
          L("On already sorted input", "На вже відсортованих даних"),
          L("Never", "Ніколи"),
          L("When the array has an even length", "Коли масив має парну довжину"),
        ],
        "b",
        L("On already sorted (or reverse-sorted) input: every partition splits off just one element", "На вже відсортованому (чи відсортованому навпаки) вході: кожне розбиття відщеплює лише один елемент"),
      ),
      q(
        "insertion",
        L("When is insertion sort a good choice?", "Коли сортування вставками — добрий вибір?"),
        [
          L("For small arrays and almost sorted data", "Для малих масивів і майже відсортованих даних"),
          L("For a million random numbers", "Для мільйона випадкових чисел"),
          L("Never, it's always O(n²)", "Ніколи, воно завжди O(n²)"),
          L("Only for strings", "Лише для рядків"),
        ],
        "a",
        L(
            "For small arrays and almost sorted data: it's O(n + inversions), stable, in place, and fast in practice. Library sorts use it for small partitions",
            "Для малих масивів і майже відсортованих даних: це O(n + інверсії), стабільне, на місці й швидке на практиці. Бібліотечні сортування використовують його для малих частин",
          ),
      ),
      q(
        "counting",
        L("A million exam scores between 0 and 100 need sorting. What's the fastest approach?", "Потрібно відсортувати мільйон оцінок від 0 до 100. Який підхід найшвидший?"),
        [
          L("Quicksort", "Quicksort"),
          L("Counting sort", "Сортування підрахунком"),
          L("Bubble sort", "Бульбашкою"),
          L("Insert them into a `SortedSet`", "Вставити в `SortedSet`"),
        ],
        "b",
        L("Counting sort: count each score in an array of 101 counters, O(n + k)", "Сортування підрахунком: порахувати кожну оцінку в масиві зі 101 лічильника, O(n + k)"),
      ),
      q(
        "merge-memory",
        L("Merge sort vs heapsort: which statement is true?", "Сортування злиттям чи пірамідальне: що правда?"),
        [
          L("Merge sort is stable but needs O(n) extra memory", "Злиттям стабільне, але потребує O(n) додаткової пам'яті"),
          L("Heapsort is stable, merge sort isn't", "Пірамідальне стабільне, а злиттям — ні"),
          L("Both are O(n²) in the worst case", "Обидва O(n²) у найгіршому випадку"),
          L("Merge sort needs no extra memory", "Злиттям не потребує додаткової пам'яті"),
        ],
        "a",
        L(
            "Merge sort is stable but needs O(n) extra memory; heapsort is in place (O(1) extra) but not stable. Both are O(n log n) in the worst case",
            "Злиттям стабільне, але потребує O(n) додаткової пам'яті; пірамідальне — на місці (O(1) додатково), але не стабільне. Обидва O(n log n) у найгіршому випадку",
          ),
      ),
      q(
        "kth",
        L("You need the 10 largest of 10 million numbers. Which is the best approach?", "Потрібні 10 найбільших із 10 мільйонів чисел. Який підхід найкращий?"),
        [
          L("Sort everything: O(n log n)", "Відсортувати все: O(n log n)"),
          L("A min-heap of size 10", "Min-купа розміру 10"),
          L("Bubble sort ten passes", "Десять проходів бульбашкою"),
          L("Binary search", "Бінарний пошук"),
        ],
        "b",
        L("A min-heap of size 10, O(n log 10) ≈ O(n), or quickselect, O(n) on average", "Мін-купа розміру 10, O(n log 10) ≈ O(n), або quickselect, O(n) у середньому"),
      ),
    ]),
    csPractice({
      slug: "elementary-sorts",
      title: L("Practice: Insertion sort and selection sort", "Практика: Сортування вставками й вибором"),
      starter: elementary(
        `    Array.Sort(a);
    return 0;`,
        `    Array.Sort(a);
    return 0;`,
      ),
      solution: elementary(
        `    long shifts = 0;
    for (int i = 1; i < a.Length; i++)
    {
        int x = a[i], j = i - 1;
        while (j >= 0 && a[j] > x)
        {
            a[j + 1] = a[j];
            j--;
            shifts++;
        }
        a[j + 1] = x;
    }
    return shifts;`,
        `    int swaps = 0;
    for (int i = 0; i < a.Length - 1; i++)
    {
        int min = i;
        for (int j = i + 1; j < a.Length; j++)
            if (a[j] < a[min]) min = j;
        if (min != i)
        {
            int t = a[i]; a[i] = a[min]; a[min] = t;
            swaps++;
        }
    }
    return swaps;`,
      ),
      expectedOutput: "1,2,3,4,5,6 shifts=9 | 1,2,3,4,5,6 swaps=3\n1,2,3,4,5 shifts=0 | 1,2,3,4,5 swaps=0\n1,2,3,4,5 shifts=10 | 1,2,3,4,5 swaps=2\n shifts=0 |  swaps=0\nalmost sorted: shifts=100 sorted=True\n",
    }),
    csPractice({
      slug: "quicksort-practice",
      title: L("Practice: Quicksort and quickselect", "Практика: Quicksort і quickselect"),
      starter: quick(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: quick(
        `    int pivot = a[hi], store = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) Swap(a, i, store++);
    Swap(a, store, hi);
    return store;`,
        `    if (lo >= hi) return;
    int p = Partition(a, lo, hi);
    QuickSort(a, lo, p - 1);
    QuickSort(a, p + 1, hi);`,
        `    int lo = 0, hi = a.Length - 1;
    while (true)
    {
        int p = Partition(a, lo, hi);
        if (p == k) return a[p];
        if (p < k) lo = p + 1; else hi = p - 1;
    }`,
      ),
      expectedOutput: "pivot at 3: 3,2,1,4,7,8,9,5,5\n-3,-3,0,1,5,7,7,10,22\nmatches Array.Sort: True\n3 7 20\nTrue\n",
    }),
    csPractice({
      slug: "linear-sorts-practice",
      title: L("Practice: Counting sort and radix sort", "Практика: Сортування підрахунком і порозрядне"),
      starter: linear(
        `    return people.OrderBy(p => p.Age).ToArray();   // fine, but write the counting sort yourself`,
        NOT_DONE,
      ),
      solution: linear(
        `    var count = new int[122];
    foreach (var p in people) count[p.Age + 1]++;
    for (int i = 1; i < count.Length; i++) count[i] += count[i - 1];   // count[age] = first slot for that age
    var result = new Person[people.Length];
    foreach (var p in people) result[count[p.Age]++] = p;              // left to right keeps it stable
    return result;`,
        `    var current = (int[])a.Clone();
    var buffer = new int[a.Length];
    for (long exp = 1; current.Length > 0 && current.Max() / exp > 0; exp *= 10)
    {
        var count = new int[10];
        foreach (var x in current) count[(int)(x / exp % 10)]++;
        for (int d = 1; d < 10; d++) count[d] += count[d - 1];
        for (int i = current.Length - 1; i >= 0; i--)                   // right to left keeps it stable
            buffer[--count[(int)(current[i] / exp % 10)]] = current[i];
        var t = current; current = buffer; buffer = t;
    }
    return current;`,
      ),
      expectedOutput: "Bohdan:19 Taras:25 Marta:25 Olena:34 Iryna:34 Petro:70\n0\n2,24,45,66,75,90,170,802\n0,0,5,99,1000000\nmatches Array.Sort: True\n",
    }),
    csPractice({
      slug: "custom-order",
      title: L("Practice: Custom orderings", "Практика: Власний порядок"),
      starter: custom(
        `    files.Sort((x, y) => string.Compare(x.Name, y.Name));`,
        `    return string.Concat(numbers.OrderByDescending(n => n));`,
      ),
      solution: custom(
        `    files.Sort((x, y) =>
    {
        if (x.IsFolder != y.IsFolder) return x.IsFolder ? -1 : 1;
        int bySize = y.Size.CompareTo(x.Size);
        if (bySize != 0) return bySize;
        return string.Compare(x.Name, y.Name, StringComparison.OrdinalIgnoreCase);
    });`,
        `    var parts = numbers.Select(n => n.ToString()).ToList();
    // a goes before b when "a" + "b" makes a bigger number than "b" + "a"
    parts.Sort((a, b) => string.CompareOrdinal(b + a, a + b));
    var result = string.Concat(parts);
    return result[0] == '0' ? "0" : result;`,
      ),
      expectedOutput: "Build docs src archive.zip Photo.jpg a.txt notes.txt\n210\n9534330\n0\n12121\n9609938824824769735703560743981399\n",
    }),
  ],
};
