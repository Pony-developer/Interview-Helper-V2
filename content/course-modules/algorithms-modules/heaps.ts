import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

/** A ready-made generic binary heap, given to the practices that use a heap rather than build one. */
export const HEAP = `// A binary min-heap ordered by the comparison (pass a reversed one for a max-heap)
class Heap<T>
{
    private readonly List<T> items = new List<T>();
    private readonly Comparison<T> compare;
    public Heap(Comparison<T> compare) { this.compare = compare; }
    public int Count { get { return items.Count; } }
    public T Peek() { return items[0]; }

    public void Push(T item)
    {
        items.Add(item);
        for (int i = items.Count - 1; i > 0; )
        {
            int parent = (i - 1) / 2;
            if (compare(items[i], items[parent]) >= 0) break;
            T t = items[i]; items[i] = items[parent]; items[parent] = t;
            i = parent;
        }
    }

    public T Pop()
    {
        T top = items[0];
        T last = items[items.Count - 1];
        items.RemoveAt(items.Count - 1);
        if (items.Count > 0)
        {
            items[0] = last;
            for (int i = 0; ; )
            {
                int l = 2 * i + 1, r = l + 1, best = i;
                if (l < items.Count && compare(items[l], items[best]) < 0) best = l;
                if (r < items.Count && compare(items[r], items[best]) < 0) best = r;
                if (best == i) break;
                T t = items[i]; items[i] = items[best]; items[best] = t;
                i = best;
            }
        }
        return top;
    }
}`;

// ---------- Build a heap ----------

const minHeapTypes = (push: string, pop: string, siftDown: string, heapify: string) => `class MinHeap
{
    private int[] items = new int[16];
    public int Count { get; private set; }

    public int Peek()
    {
        if (Count == 0) throw new InvalidOperationException("heap is empty");
        return items[0];
    }

    public void Push(int x)
    {
        if (Count == items.Length) Array.Resize(ref items, items.Length * 2);
${push}
    }

    public int Pop()
    {
        if (Count == 0) throw new InvalidOperationException("heap is empty");
${pop}
    }

    // Moves items[i] down until both children are bigger
    private void SiftDown(int i)
    {
${siftDown}
    }

    // Builds a heap from any array in O(n)
    public static MinHeap FromArray(int[] values)
    {
        var heap = new MinHeap();
        heap.items = (int[])values.Clone();
        if (heap.items.Length == 0) heap.items = new int[16];
        heap.Count = values.Length;
${heapify}
        return heap;
    }

    public bool IsValid()
    {
        for (int i = 1; i < Count; i++) if (items[(i - 1) / 2] > items[i]) return false;
        return true;
    }
}`;

const minHeap = (push: string, pop: string, siftDown: string, heapify: string) =>
  program({
    types: minHeapTypes(push, pop, siftDown, heapify),
    members: "",
    main: `var heap = new MinHeap();
foreach (var x in new[] { 5, 3, 8, 1, 9, 2, 7 }) heap.Push(x);
Console.WriteLine("peek=" + heap.Peek() + " count=" + heap.Count + " valid=" + heap.IsValid());
var popped = new List<int>();
while (heap.Count > 0) popped.Add(heap.Pop());
Console.WriteLine(string.Join(" ", popped));
try { heap.Pop(); } catch (InvalidOperationException e) { Console.WriteLine("error: " + e.Message); }

var built = MinHeap.FromArray(new[] { 9, 4, 7, 1, -2, 6, 5 });
Console.WriteLine("valid=" + built.IsValid() + " min=" + built.Peek());
var sorted = new List<int>();
while (built.Count > 0) sorted.Add(built.Pop());
Console.WriteLine(string.Join(" ", sorted));

var rnd = new Random(1);
var big = new MinHeap();
for (int i = 0; i < 100000; i++) big.Push(rnd.Next(1000000));
int prev = int.MinValue, bad = 0;
while (big.Count > 0) { int x = big.Pop(); if (x < prev) bad++; prev = x; }
Console.WriteLine("100000 pops in order: " + (bad == 0));`,
  });

// ---------- Top k ----------

const topK = (kth: string, frequent: string, merge: string) =>
  program({
    types: HEAP,
    members: `// The k-th largest value in O(n log k), keeping a min-heap of the k largest seen so far
static int KthLargest(int[] a, int k)
{
${kth}
}

// The k most frequent words, most frequent first; ties in alphabetical order
static List<string> TopWords(string[] words, int k)
{
${frequent}
}

// Merges sorted arrays into one sorted list in O(N log k)
static List<int> MergeSorted(int[][] arrays)
{
${merge}
}`,
    main: `Console.WriteLine(KthLargest(new[] { 3, 2, 1, 5, 6, 4 }, 2) + " " + KthLargest(new[] { 3, 2, 3, 1, 2, 4, 5, 5, 6 }, 4) + " " + KthLargest(new[] { 7 }, 1));
var big = new int[1000000];
for (int i = 0; i < big.Length; i++) big[i] = (int)((long)i * 7919 % 1000000);
Console.WriteLine(KthLargest(big, 10));

var text = "the day is sunny the the the sunny is is a a a a b".Split(' ');
Console.WriteLine(string.Join(",", TopWords(text, 3)));
Console.WriteLine(string.Join(",", TopWords(new[] { "i", "love", "code", "i", "love", "coding" }, 2)));

Console.WriteLine(string.Join(" ", MergeSorted(new[] { new[] { 1, 4, 5 }, new[] { 1, 3, 4 }, new[] { 2, 6 }, new int[0] })));
Console.WriteLine(MergeSorted(new int[0][]).Count);`,
  });

// ---------- Running median and stones ----------

const twoHeaps = (add: string, median: string, stones: string) =>
  program({
    types: `${HEAP}

class MedianFinder
{
    private readonly Heap<int> low = new Heap<int>((a, b) => b.CompareTo(a));   // max-heap: the smaller half
    private readonly Heap<int> high = new Heap<int>((a, b) => a.CompareTo(b));  // min-heap: the larger half

    public void Add(int x)
    {
${add}
    }

    // The median of everything added so far; the average of the two middle values for an even count
    public double Median()
    {
${median}
    }
}`,
    members: `// Repeatedly smash the two heaviest stones: equal ones both vanish, otherwise the difference stays. The last weight, or 0.
static int LastStone(int[] stones)
{
${stones}
}`,
    main: `var finder = new MedianFinder();
foreach (var x in new[] { 5, 15, 1, 3, 8, 7, 9, 10, 20, 2 })
{
    finder.Add(x);
    Console.Write(finder.Median().ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + " ");
}
Console.WriteLine();

var stream = new MedianFinder();
for (int i = 1; i <= 100001; i++) stream.Add((int)((long)i * 7919 % 100001));
Console.WriteLine(stream.Median().ToString("0.0", System.Globalization.CultureInfo.InvariantCulture));

Console.WriteLine(LastStone(new[] { 2, 7, 4, 1, 8, 1 }) + " " + LastStone(new[] { 1 }) + " " + LastStone(new[] { 3, 3 }) + " " + LastStone(new[] { 10, 4, 2, 10 }));`,
  });

export const heapsModule: ModuleDef = {
  slug: "heaps",
  title: L("Heaps and priority queues", "Купи та черги з пріоритетом"),
  slides: [
    lecture("heaps", L("The binary heap", "Бінарна купа")),
    lecture("priority-queue-patterns", L("Priority queue patterns: top k, k-way merge, two heaps", "Патерни черги з пріоритетом: top k, злиття k списків, дві купи")),
    quiz("heaps-quiz", L("Quiz: Heaps", "Квіз «Купи»"), [
      q(
        "children",
        L("In an array-based binary heap, where are the children and the parent of index i?", "Де в бінарній купі на масиві діти й батько індексу i?"),
        [
          L("Children at 2i + 1 and 2i + 2", "Діти на 2i + 1 і 2i + 2"),
          L("Children at i + 1 and i + 2", "Діти на i + 1 та i + 2"),
          L("Children at i² and i² + 1", "Діти на i² та i² + 1"),
          L("It depends on the values", "Залежить від значень"),
        ],
        "a",
        L("Children at 2i + 1 and 2i + 2, the parent at (i − 1) / 2", "Діти на 2i + 1 і 2i + 2, батько на (i − 1) / 2"),
      ),
      q(
        "costs",
        L("What do `Push`, `Pop` and `Peek` cost on a binary heap of n elements?", "Скільки коштують `Push`, `Pop` і `Peek` у бінарній купі з n елементів?"),
        [L("All O(1)", "Усі O(1)"), L("Push, Pop O(log n), Peek O(1)", "Push, Pop O(log n), Peek O(1)"), L("All O(log n)", "Усі O(log n)"), L("Push O(1), Pop O(n)", "Push O(1), Pop O(n)")],
        "b",
        L("Push and Pop O(log n), Peek O(1)", "Push і Pop — O(log n), Peek — O(1)"),
      ),
      q(
        "heapify",
        L("Building a heap from n unordered values by sifting down from the middle: what's the cost?", "Побудова купи з n невпорядкованих значень просіюванням униз від середини: яка вартість?"),
        [
          L("O(n log n)", "O(n log n)"),
          L("O(n)", "O(n)"),
          L("O(log n)", "O(log n)"),
          L("O(n²)", "O(n²)"),
        ],
        "b",
        L("O(n): most nodes are near the bottom and sift down only a little", "O(n): більшість вузлів біля низу й просіюються лише трохи"),
      ),
      q(
        "not-sorted",
        L("Is a min-heap's array sorted?", "Чи відсортовано масив мін-купи?"),
        [
          L("Yes, always", "Так, завжди"),
          L("No", "Ні"),
          L("Only after `Pop`", "Лише після `Pop`"),
          L("Only for integers", "Лише для цілих чисел"),
        ],
        "b",
        L("No: only every parent ≤ its children. The minimum is at index 0, but finding the maximum or the k-th element needs a search", "Ні: лише кожен батько ≤ своїх дітей. Мінімум — на індексі 0, а пошук максимуму чи k-того елемента потребує перегляду"),
      ),
      q(
        "kth-largest",
        L("To find the k-th largest of n numbers with a heap, which heap and what size?", "Щоб знайти k-те найбільше з n чисел за допомогою купи, яку купу й якого розміру взяти?"),
        [
          L("A max-heap of all n numbers, popped k times: O(n + k log n)", "Max-купу з усіх n чисел, k разів зняти: O(n + k log n)"),
          L(
            "A min-heap of size k: push each number and pop when it grows past k; the top is the answer. O(n log k) time, O(k) memory, works on a stream",
            "Мін-купу розміру k: додавати кожне число й знімати, коли розмір перевищує k; вершина — відповідь. O(n log k) часу, O(k) пам'яті, працює з потоком",
          ),
          L("Both work; the second uses less memory and handles streams", "Обидва працюють; другий використовує менше пам'яті й підходить для потоків"),
          L("Heaps can't do it", "Купи цього не вміють"),
        ],
        "c",
      ),
      q(
        "median",
        L("How do two heaps give the running median?", "Як дві купи дають медіану потоку?"),
        [
          L("One keeps the smaller half, the other the larger half", "Одна тримає меншу половину, інша — більшу"),
          L("Sort both heaps after every insert", "Сортувати обидві купи після кожної вставки"),
          L("One heap stores even numbers, the other odd numbers", "Одна купа зберігає парні числа, інша — непарні"),
          L("They can't: the median needs a sorted array", "Не дають: для медіани потрібен відсортований масив"),
        ],
        "a",
        L(
            "A max-heap holds the smaller half and a min-heap the larger half, with sizes differing by at most one; the median is a top or the average of both tops",
            "Max-купа тримає меншу половину, мін-купа — більшу, розміри відрізняються щонайбільше на одиницю; медіана — одна з вершин або середнє обох",
          ),
      ),
      q(
        "dotnet-pq",
        L("Which statements about .NET's `PriorityQueue<TElement, TPriority>` are true? Choose all that apply.", "Що правда про `PriorityQueue<TElement, TPriority>` у .NET? Оберіть усі правильні варіанти."),
        [
          L("It's a min-heap: `Dequeue` returns the element with the smallest priority", "Це мін-купа: `Dequeue` повертає елемент із найменшим пріоритетом"),
          L("It appeared in .NET 6", "Вона з'явилася в .NET 6"),
          L("It's stable: equal priorities come out in insertion order", "Вона стабільна: рівні пріоритети виходять у порядку вставки"),
          L("It has no operation to change an element's priority; push a new entry and skip stale ones", "У неї немає операції зміни пріоритету елемента; додавайте новий запис і пропускайте застарілі"),
        ],
        ["a", "b", "d"],
        L(
          "Equal priorities come out in no guaranteed order. .NET 9 added `Remove(element, …)`, but it's O(n), so lazy deletion stays the usual answer",
          "Порядок рівних пріоритетів не гарантований. У .NET 9 з'явився `Remove(element, …)`, але він коштує O(n), тож звична відповідь — ліниве видалення",
        ),
      ),
    ]),
    csPractice({
      slug: "min-heap",
      title: L("Practice: Build a min-heap", "Практика: Будуємо мін-купу"),
      starter: minHeap(`        ${NOT_DONE}`, `        ${NOT_DONE}`, `        ${NOT_DONE}`, `        // heapify here`),
      solution: minHeap(
        `        int i = Count++;
        items[i] = x;
        while (i > 0 && items[(i - 1) / 2] > items[i])      // sift up
        {
            int parent = (i - 1) / 2;
            int t = items[i]; items[i] = items[parent]; items[parent] = t;
            i = parent;
        }`,
        `        int top = items[0];
        items[0] = items[--Count];
        SiftDown(0);
        return top;`,
        `        while (true)
        {
            int l = 2 * i + 1, r = l + 1, smallest = i;
            if (l < Count && items[l] < items[smallest]) smallest = l;
            if (r < Count && items[r] < items[smallest]) smallest = r;
            if (smallest == i) return;
            int t = items[i]; items[i] = items[smallest]; items[smallest] = t;
            i = smallest;
        }`,
        `        for (int i = heap.Count / 2 - 1; i >= 0; i--) heap.SiftDown(i);`,
      ),
      expectedOutput: "peek=1 count=7 valid=True\n1 2 3 5 7 8 9\nerror: heap is empty\nvalid=True min=-2\n-2 1 4 5 6 7 9\n100000 pops in order: True\n",
    }),
    csPractice({
      slug: "top-k",
      title: L("Practice: Top k and k-way merge", "Практика: Top k і злиття k списків"),
      starter: topK(
        `    var copy = (int[])a.Clone();
    Array.Sort(copy);
    return copy[copy.Length - k];   // O(n log n); use a heap of size k`,
        NOT_DONE,
        NOT_DONE,
      ),
      solution: topK(
        `    var heap = new Heap<int>((x, y) => x.CompareTo(y));
    foreach (var x in a)
    {
        heap.Push(x);
        if (heap.Count > k) heap.Pop();          // drop the smallest of the k + 1
    }
    return heap.Peek();`,
        `    var count = new Dictionary<string, int>();
    foreach (var w in words)
    {
        int c;
        count.TryGetValue(w, out c);
        count[w] = c + 1;
    }
    // a min-heap of the k best: the "worst" of them (lowest count, then alphabetically last) on top
    var heap = new Heap<string>((x, y) =>
    {
        int byCount = count[x].CompareTo(count[y]);
        return byCount != 0 ? byCount : string.CompareOrdinal(y, x);
    });
    foreach (var w in count.Keys)
    {
        heap.Push(w);
        if (heap.Count > k) heap.Pop();
    }
    var result = new List<string>();
    while (heap.Count > 0) result.Add(heap.Pop());
    result.Reverse();
    return result;`,
        `    // (value, array, index) of the next unused element of every array
    var heap = new Heap<int[]>((x, y) => x[0].CompareTo(y[0]));
    for (int i = 0; i < arrays.Length; i++)
        if (arrays[i].Length > 0) heap.Push(new[] { arrays[i][0], i, 0 });
    var result = new List<int>();
    while (heap.Count > 0)
    {
        var top = heap.Pop();
        result.Add(top[0]);
        int arr = top[1], next = top[2] + 1;
        if (next < arrays[arr].Length) heap.Push(new[] { arrays[arr][next], arr, next });
    }
    return result;`,
      ),
      expectedOutput: "5 4 7\n999990\na,the,is\ni,love\n1 1 2 3 4 4 5 6\n0\n",
    }),
    csPractice({
      slug: "two-heaps",
      title: L("Practice: Running median and the last stone", "Практика: Медіана потоку та останній камінь"),
      starter: twoHeaps(`        ${NOT_DONE}`, `        ${NOT_DONE}`, NOT_DONE),
      solution: twoHeaps(
        `        if (low.Count == 0 || x <= low.Peek()) low.Push(x); else high.Push(x);
        // rebalance: low may have at most one more element than high
        if (low.Count > high.Count + 1) high.Push(low.Pop());
        else if (high.Count > low.Count) low.Push(high.Pop());`,
        `        if (low.Count > high.Count) return low.Peek();
        return (low.Peek() + (double)high.Peek()) / 2;`,
        `    var heap = new Heap<int>((a, b) => b.CompareTo(a));   // max-heap
    foreach (var s in stones) heap.Push(s);
    while (heap.Count > 1)
    {
        int y = heap.Pop(), x = heap.Pop();
        if (y != x) heap.Push(y - x);
    }
    return heap.Count == 0 ? 0 : heap.Peek();`,
      ),
      expectedOutput: "5.0 10.0 5.0 4.0 5.0 6.0 7.0 7.5 8.0 7.5\n50000.0\n1 1 0 2\n",
    }),
  ],
};
