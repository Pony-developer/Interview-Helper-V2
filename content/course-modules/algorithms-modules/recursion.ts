import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Recursion basics ----------

const recursionBasics = (power: string, digits: string, hanoi: string, flatten: string) =>
  program({
    members: `static int calls;

// x to the power n (n >= 0) in O(log n) multiplications
static long Power(long x, int n)
{
    calls++;
${power}
}

// The sum of the digits of n, applied again until one digit is left: 9875 -> 29 -> 11 -> 2
static int DigitalRoot(int n)
{
${digits}
}

// Prints the moves that take n disks from one peg to another; returns how many moves were printed
static int Hanoi(int n, char from, char to, char via)
{
${hanoi}
}

// Nested lists: an item is either an int or a List<object> of items. Returns the sum of all ints, each multiplied by its depth (top level = 1)
static int DepthSum(List<object> items, int depth)
{
${flatten}
}`,
    main: `calls = 0;
Console.WriteLine(Power(2, 10) + " " + Power(3, 13) + " " + Power(7, 0) + " " + Power(2, 62));
Console.WriteLine("calls: " + calls);

Console.WriteLine(DigitalRoot(9875) + " " + DigitalRoot(0) + " " + DigitalRoot(38) + " " + DigitalRoot(999999999));

Console.WriteLine(Hanoi(3, 'A', 'C', 'B') + " moves");
Console.WriteLine(Hanoi(0, 'A', 'C', 'B') + " moves");

var nested = new List<object> { 1, new List<object> { 4, new List<object> { 6 } }, 2 };
Console.WriteLine(DepthSum(nested, 1));
Console.WriteLine(DepthSum(new List<object> { new List<object> { 1, 1 }, 2, new List<object> { 1, 1 } }, 1));`,
  });

// ---------- Divide and conquer ----------

const divideConquer = (count: string, closest: string) =>
  program({
    members: `// How many pairs i < j have a[i] > a[j]? O(n log n) with merge sort. Sorts a as a side effect.
static long CountInversions(int[] a)
{
    var buffer = new int[a.Length];
    return SortCount(a, buffer, 0, a.Length - 1);
}

static long SortCount(int[] a, int[] buffer, int lo, int hi)
{
${count}
}

// The largest sum of a contiguous subarray, by divide and conquer (O(n log n))
static long MaxSubarray(int[] a, int lo, int hi)
{
${closest}
}`,
    main: `Console.WriteLine(CountInversions(new[] { 2, 4, 1, 3, 5 }));
Console.WriteLine(CountInversions(new[] { 5, 4, 3, 2, 1 }));
Console.WriteLine(CountInversions(new[] { 1, 2, 3 }) + " " + CountInversions(new int[0]));
var big = new int[100000];
for (int i = 0; i < big.Length; i++) big[i] = big.Length - i;
Console.WriteLine(CountInversions(big));
Console.WriteLine(big[0] + " " + big[99999]);

var a = new[] { -2, 1, -3, 4, -1, 2, 1, -5, 4 };
Console.WriteLine(MaxSubarray(a, 0, a.Length - 1));
var b = new[] { -5, -2, -9 };
Console.WriteLine(MaxSubarray(b, 0, b.Length - 1));`,
  });

export const recursionModule: ModuleDef = {
  slug: "recursion",
  title: L("Recursion and divide and conquer", "Рекурсія та «розділяй і володарюй»"),
  slides: [
    lecture("recursion-thinking", L("Thinking recursively", "Рекурсивне мислення")),
    lecture("recursion-stack", L("The call stack, depth and turning recursion into loops", "Стек викликів, глибина і перетворення рекурсії на цикли")),
    lecture("divide-conquer", L("Divide and conquer", "«Розділяй і володарюй»")),
    quiz("recursion-quiz", L("Quiz: Recursion", "Квіз «Рекурсія»"), [
      q(
        "parts",
        L("Which two parts must every recursive function have?", "Які дві частини мусить мати кожна рекурсивна функція?"),
        [
          L("A loop and a counter", "Цикл і лічильник"),
          L("A base case and a recursive case", "Базовий випадок і рекурсивний випадок"),
          L("A static field and a lock", "Статичне поле й lock"),
          L("Two recursive calls", "Два рекурсивні виклики"),
        ],
        "b",
        L("A base case that returns without recursing, and a recursive case that moves towards the base case", "Базовий випадок, що повертає результат без рекурсії, і рекурсивний випадок, що наближається до базового"),
      ),
      q(
        "overflow",
        L("Why might a correct recursive function throw `StackOverflowException` on a large input?", "Чому коректна рекурсивна функція може кинути `StackOverflowException` на великому вході?"),
        [
          L("Recursion is not allowed in C#", "Рекурсія в C# заборонена"),
          L("Each pending call keeps a frame on the call stack", "Кожен незавершений виклик тримає кадр у стеку викликів"),
          L("The garbage collector removes the frames too early", "Збирач сміття видаляє кадри зарано"),
          L("Because of integer overflow", "Через переповнення цілого числа"),
        ],
        "b",
        L(
            "Each pending call keeps a frame on the call stack (about 1 MB in total by default on Windows); a recursion 100 000 levels deep can exhaust it. In .NET it can't be caught and kills the process",
            "Кожен незавершений виклик тримає кадр у стеку викликів (у Windows за замовчуванням приблизно 1 МБ загалом); рекурсія глибиною 100 000 рівнів може його вичерпати. У .NET її не можна перехопити, і вона завершує процес",
          ),
      ),
      q(
        "fast-power",
        L("How many multiplications does fast exponentiation (`x^n = (x^(n/2))²`) need?", "Скільки множень потрібно швидкому піднесенню до степеня (`x^n = (x^(n/2))²`)?"),
        [L("n", "n"), L("O(log n)", "O(log n)"), L("O(√n)", "O(√n)"), L("n²", "n²")],
        "b",
      ),
      q(
        "fib",
        L("Why is the naive recursive Fibonacci exponential, and how is it fixed?", "Чому наївний рекурсивний Фібоначчі експоненційний і як це виправити?"),
        [
          L("It repeats subproblems; cache them", "Повторює підзадачі; їх треба кешувати"),
          L("Because addition is slow", "Бо додавання повільне"),
          L("It's not exponential, it's O(n)", "Він не експоненційний, це O(n)"),
          L("Making it `static` fixes it", "Його виправляє `static`"),
        ],
        "a",
        L(
            "It solves the same subproblems again and again (`Fib(n-2)` is computed by both branches). Caching results (memoization) or a loop makes it O(n)",
            "Він розв'язує ті самі підзадачі знову й знову (`Fib(n-2)` обчислюють обидві гілки). Кешування результатів (мемоізація) або цикл роблять його O(n)",
          ),
      ),
      q(
        "hanoi",
        L("How many moves does the Towers of Hanoi need for n disks?", "Скільки ходів потрібно для Ханойських веж з n дисків?"),
        [L("n²", "n²"), L("2ⁿ − 1", "2ⁿ − 1"), L("n log n", "n log n"), L("2n", "2n")],
        "b",
      ),
      q(
        "dc",
        L("Which algorithms are divide and conquer? Choose all that apply.", "Які алгоритми належать до «розділяй і володарюй»? Оберіть усі правильні варіанти."),
        [L("Merge sort", "Сортування злиттям"), L("Quicksort", "Quicksort"), L("Binary search", "Бінарний пошук"), L("Bubble sort", "Сортування бульбашкою"), L("Linear search", "Лінійний пошук")],
        ["a", "b", "c"],
      ),
      q(
        "tail",
        L("Does the C# compiler turn tail recursion into a loop?", "Чи перетворює компілятор C# хвостову рекурсію на цикл?"),
        [
          L("Yes, always", "Так, завжди"),
          L("Not guaranteed", "Не гарантовано"),
          L("Only in Debug builds", "Лише в Debug-збірках"),
          L("Only for `async` methods", "Лише для `async`-методів"),
        ],
        "b",
        L(
            "Not guaranteed: the C# compiler doesn't, and the JIT only sometimes does. Write a loop yourself if the depth can be large",
            "Не гарантовано: компілятор C# цього не робить, а JIT — лише інколи. Якщо глибина може бути великою, пишіть цикл самі",
          ),
      ),
    ]),
    csPractice({
      slug: "recursion-practice",
      title: L("Practice: Four recursive functions", "Практика: Чотири рекурсивні функції"),
      starter: recursionBasics(
        `    long result = 1;
    for (int i = 0; i < n; i++) result *= x;   // n multiplications
    return result;`,
        NOT_DONE,
        NOT_DONE,
        NOT_DONE,
      ),
      solution: recursionBasics(
        `    if (n == 0) return 1;
    long half = Power(x, n / 2);
    return n % 2 == 0 ? half * half : half * half * x;`,
        `    if (n < 10) return n;
    int sum = 0;
    for (int m = n; m > 0; m /= 10) sum += m % 10;
    return DigitalRoot(sum);`,
        `    if (n == 0) return 0;
    int moves = Hanoi(n - 1, from, via, to);
    Console.WriteLine("disk " + n + ": " + from + " -> " + to);
    return moves + 1 + Hanoi(n - 1, via, to, from);`,
        `    int sum = 0;
    foreach (var item in items)
    {
        var list = item as List<object>;
        sum += list != null ? DepthSum(list, depth + 1) : (int)item * depth;
    }
    return sum;`,
      ),
      expectedOutput: "1024 1594323 1 4611686018427387904\ncalls: 18\n2 0 2 9\ndisk 1: A -> C\ndisk 2: A -> B\ndisk 1: C -> B\ndisk 3: A -> C\ndisk 1: B -> A\ndisk 2: B -> C\ndisk 1: A -> C\n7 moves\n0 moves\n29\n10\n",
    }),
    csPractice({
      slug: "divide-conquer-practice",
      title: L("Practice: Divide and conquer", "Практика: «Розділяй і володарюй»"),
      starter: divideConquer(
        `    long count = 0;
    for (int i = lo; i <= hi; i++)
        for (int j = i + 1; j <= hi; j++)
            if (a[i] > a[j]) count++;
    Array.Sort(a, lo, hi - lo + 1);
    return count;`,
        NOT_DONE,
      ),
      solution: divideConquer(
        `    if (lo >= hi) return 0;
    int mid = (lo + hi) / 2;
    long count = SortCount(a, buffer, lo, mid) + SortCount(a, buffer, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi)
    {
        if (a[i] <= a[j]) buffer[k++] = a[i++];
        else
        {
            count += mid - i + 1;     // a[j] is smaller than every remaining element on the left
            buffer[k++] = a[j++];
        }
    }
    while (i <= mid) buffer[k++] = a[i++];
    while (j <= hi) buffer[k++] = a[j++];
    Array.Copy(buffer, lo, a, lo, hi - lo + 1);
    return count;`,
        `    if (lo == hi) return a[lo];
    int mid = (lo + hi) / 2;
    long best = Math.Max(MaxSubarray(a, lo, mid), MaxSubarray(a, mid + 1, hi));
    // the best subarray crossing the middle: the best suffix of the left half + the best prefix of the right half
    long sum = 0, left = long.MinValue, right = long.MinValue;
    for (int i = mid; i >= lo; i--) { sum += a[i]; left = Math.Max(left, sum); }
    sum = 0;
    for (int i = mid + 1; i <= hi; i++) { sum += a[i]; right = Math.Max(right, sum); }
    return Math.Max(best, left + right);`,
      ),
      expectedOutput: "3\n10\n0 0\n4999950000\n1 100000\n6\n-2\n",
    }),
  ],
};
