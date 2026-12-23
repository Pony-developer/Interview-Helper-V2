import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Stack problems ----------

const minStackTypes = (push: string, pop: string, min: string) => `// A stack that also returns its minimum in O(1)
class MinStack
{
    private readonly Stack<int> values = new Stack<int>();
    private readonly Stack<int> mins = new Stack<int>();   // mins.Peek() is the minimum of everything in values

    public int Count { get { return values.Count; } }

    public void Push(int x)
    {
${push}
    }

    public int Pop()
    {
${pop}
    }

    public int Min()
    {
${min}
    }
}`;

const stackProblems = (balanced: string, rpn: string, push: string, pop: string, min: string) =>
  program({
    types: minStackTypes(push, pop, min),
    members: `static bool IsBalanced(string s)
{
${balanced}
}

// Evaluates Reverse Polish Notation: "3 4 + 2 *" is (3 + 4) * 2. Division truncates toward zero.
static int EvalRpn(string expression)
{
${rpn}
}`,
    main: `foreach (var s in new[] { "()[]{}", "([{}])", "(]", "([)]", "((", "", "}{" })
    Console.WriteLine("\\"" + s + "\\" " + IsBalanced(s));

Console.WriteLine(EvalRpn("3 4 + 2 *"));
Console.WriteLine(EvalRpn("4 13 5 / +"));
Console.WriteLine(EvalRpn("10 6 9 3 + -11 * / * 17 + 5 +"));
Console.WriteLine(EvalRpn("7 -2 /"));

var ms = new MinStack();
foreach (var x in new[] { 5, 3, 7, 3, 8, 1 }) { ms.Push(x); Console.Write(ms.Min() + " "); }
Console.WriteLine();
while (ms.Count > 1) { int popped = ms.Pop(); Console.Write(popped + "->" + ms.Min() + " "); }
Console.WriteLine();`,
  });

// ---------- Monotonic stack and deque ----------

const monotonic = (nextGreater: string, temperatures: string, windowMax: string) =>
  program({
    members: `// For each element, the next element to the right that is greater, or -1
static int[] NextGreater(int[] a)
{
${nextGreater}
}

// For each day, how many days until a warmer one, or 0
static int[] DaysUntilWarmer(int[] t)
{
${temperatures}
}

// The maximum of every window of k consecutive numbers, in O(n)
static int[] WindowMax(int[] a, int k)
{
${windowMax}
}`,
    main: `Console.WriteLine(string.Join(" ", NextGreater(new[] { 4, 5, 2, 25, 7, 6, 30 })));
Console.WriteLine(string.Join(" ", NextGreater(new[] { 5, 4, 3 })));
Console.WriteLine(string.Join(" ", DaysUntilWarmer(new[] { 73, 74, 75, 71, 69, 72, 76, 73 })));
Console.WriteLine(string.Join(" ", WindowMax(new[] { 1, 3, -1, -3, 5, 3, 6, 7 }, 3)));
Console.WriteLine(string.Join(" ", WindowMax(new[] { 9, 8, 7, 6 }, 2)));

var big = new int[200000];
for (int i = 0; i < big.Length; i++) big[i] = (int)((long)i * 7919 % 100003);
var maxes = WindowMax(big, 1000);
long sum = 0;
foreach (var m in maxes) sum += m;
Console.WriteLine(maxes.Length + " " + sum);`,
  });

// ---------- Queues: a ring buffer and two stacks ----------

const queueTypes = (enqueue: string, dequeue: string, enq2: string, deq2: string) => `// A fixed-size FIFO queue on an array that wraps around
class RingQueue
{
    private readonly int[] items;
    private int head;    // index of the first element
    private int count;

    public RingQueue(int capacity) { items = new int[capacity]; }
    public int Count { get { return count; } }

    // Returns false when the queue is full
    public bool Enqueue(int x)
    {
${enqueue}
    }

    public int Dequeue()
    {
${dequeue}
    }
}

// A FIFO queue built from two stacks: O(1) amortized per operation
class TwoStackQueue
{
    private readonly Stack<int> inbox = new Stack<int>();
    private readonly Stack<int> outbox = new Stack<int>();
    public int Moves;   // how many elements were moved from inbox to outbox

    public void Enqueue(int x)
    {
${enq2}
    }

    public int Dequeue()
    {
${deq2}
    }
}`;

const queues = (enqueue: string, dequeue: string, enq2: string, deq2: string) =>
  program({
    types: queueTypes(enqueue, dequeue, enq2, deq2),
    members: "",
    main: `var ring = new RingQueue(3);
Console.WriteLine(ring.Enqueue(1) + " " + ring.Enqueue(2) + " " + ring.Enqueue(3) + " " + ring.Enqueue(4));
Console.WriteLine(ring.Dequeue() + " " + ring.Dequeue());
Console.WriteLine(ring.Enqueue(5) + " " + ring.Enqueue(6) + " " + ring.Enqueue(7) + " count=" + ring.Count);
var drained = new List<int>();
while (ring.Count > 0) drained.Add(ring.Dequeue());
Console.WriteLine(string.Join(",", drained));
try { ring.Dequeue(); } catch (InvalidOperationException e) { Console.WriteLine("error: " + e.Message); }

var q = new TwoStackQueue();
q.Enqueue(1); q.Enqueue(2); q.Enqueue(3);
Console.Write(q.Dequeue() + " ");
q.Enqueue(4);
Console.Write(q.Dequeue() + " " + q.Dequeue() + " " + q.Dequeue());
Console.WriteLine();
var big = new TwoStackQueue();
long total = 0;
for (int i = 0; i < 100000; i++) { big.Enqueue(i); if (i % 3 == 2) total += big.Dequeue(); }
Console.WriteLine(total + " moves=" + big.Moves);`,
  });

export const stacksQueuesModule: ModuleDef = {
  slug: "stacks-queues",
  title: L("Stacks, queues and deques", "Стеки, черги та деки"),
  slides: [
    lecture("stacks-queues", L("Stacks, queues and deques", "Стеки, черги та деки")),
    lecture("stack-patterns", L("Stack patterns: matching, evaluating, undoing", "Патерни стеку: пари, обчислення, скасування")),
    lecture("monotonic-stack", L("Monotonic stacks and deques", "Монотонні стеки й деки")),
    quiz("stacks-queues-quiz", L("Quiz: Stacks, queues and deques", "Квіз «Стеки, черги та деки»"), [
      q(
        "lifo",
        L("Which structure is LIFO, and which is FIFO?", "Яка структура LIFO, а яка FIFO?"),
        [
          L("A stack is LIFO; a queue is FIFO", "Стек — LIFO; черга — FIFO"),
          L("A queue is LIFO; a stack is FIFO", "Черга — LIFO; стек — FIFO"),
          L("Both are FIFO", "Обидві FIFO"),
          L("A heap is LIFO", "Купа — LIFO"),
        ],
        "a",
        L("A stack is LIFO (last in, first out); a queue is FIFO (first in, first out)", "Стек — LIFO (останнім прийшов, першим вийшов); черга — FIFO (першим прийшов, першим вийшов)"),
      ),
      q(
        "list-queue",
        L("Why is `list.RemoveAt(0)` a bad way to dequeue from a `List<T>`?", "Чому `list.RemoveAt(0)` — поганий спосіб діставати з черги на основі `List<T>`?"),
        [
          L("It removes the last element instead", "Він видаляє останній елемент"),
          L("It's O(n)", "Він коштує O(n)"),
          L("It's not thread-safe", "Він не потокобезпечний"),
          L("It's fine, it's O(1)", "Усе гаразд, це O(1)"),
        ],
        "b",
        L("It's O(n): every remaining element shifts left. `Queue<T>` uses a circular buffer and dequeues in O(1)", "Він коштує O(n): кожен наступний елемент зсувається ліворуч. `Queue<T>` використовує кільцевий буфер і дістає за O(1)"),
      ),
      q(
        "call-stack",
        L("Where does a stack appear implicitly in every program?", "Де стек неявно присутній у кожній програмі?"),
        [
          L("In the garbage collector's heap", "У купі збирача сміття"),
          L("In the call stack", "У стеку викликів"),
          L("In `Dictionary`", "У `Dictionary`"),
          L("Nowhere", "Ніде"),
        ],
        "b",
        L("In the call stack: each method call pushes a frame, each return pops it. Recursion can be rewritten with an explicit `Stack<T>`", "У стеку викликів: кожен виклик методу кладе кадр, кожне повернення знімає його. Рекурсію можна переписати з явним `Stack<T>`"),
      ),
      q(
        "monotonic",
        L(
          "\"For each day, how many days until a warmer one?\" What makes the monotonic stack solution O(n)?",
          "«Для кожного дня — скільки днів до теплішого?» Що робить розв'язок монотонним стеком O(n)?",
        ),
        [
          L("The stack never holds more than 10 elements", "Стек ніколи не містить більше 10 елементів"),
          L("Each index is pushed once and popped at most once", "Кожен індекс кладуть один раз і знімають щонайбільше раз"),
          L("The temperatures are sorted first", "Температури спершу сортують"),
          L("It uses binary search", "Він використовує бінарний пошук"),
        ],
        "b",
        L("Each index is pushed once and popped at most once, so the total work is O(n) even with a `while` inside the loop", "Кожен індекс кладуть один раз і знімають щонайбільше раз, тож загальна робота — O(n), навіть з `while` усередині циклу"),
      ),
      q(
        "two-stacks",
        L("A queue built from two stacks: why is `Dequeue` O(1) amortized?", "Черга з двох стеків: чому `Dequeue` коштує O(1) амортизовано?"),
        [
          L("Each element moves between stacks at most once", "Кожен елемент переходить між стеками щонайбільше раз"),
          L("Because stacks are always O(1)", "Бо стеки завжди O(1)"),
          L("It isn't: every `Dequeue` moves all elements", "Ні: кожен `Dequeue` переносить усі елементи"),
          L("Because the stacks are sorted", "Бо стеки відсортовані"),
        ],
        "a",
        L(
            "Elements move from the inbox to the outbox only when the outbox is empty, and each element moves at most once in its life",
            "Елементи переносяться з вхідного стеку у вихідний лише тоді, коли вихідний порожній, і кожен елемент переноситься щонайбільше раз за життя",
          ),
      ),
      q(
        "deque",
        L("Which structure supports O(1) insert and remove at both ends?", "Яка структура підтримує вставку й видалення з обох кінців за O(1)?"),
        [
          L("`LinkedList<T>`", "`LinkedList<T>`"),
          L("`Stack<T>`", "`Stack<T>`"),
          L("`SortedSet<T>`", "`SortedSet<T>`"),
          L("`List<T>`", "`List<T>`"),
        ],
        "a",
        L("A deque (double-ended queue): in .NET, a `LinkedList<T>`, or a circular buffer", "Дек (двостороння черга): у .NET — `LinkedList<T>` або кільцевий буфер"),
      ),
      q(
        "bfs-queue",
        L("Breadth-first search uses which structure, and depth-first search which?", "Пошук у ширину використовує яку структуру, а пошук у глибину — яку?"),
        [L("BFS: a stack; DFS: a queue", "BFS: стек; DFS: черга"), L("BFS: a queue; DFS: a stack", "BFS: черга; DFS: стек"), L("Both use a heap", "Обидва використовують купу"), L("Both use a hash set only", "Обидва використовують лише хеш-множину")],
        "b",
        L("BFS: a queue; DFS: a stack (or recursion)", "BFS: черга; DFS: стек (або рекурсія)"),
      ),
    ]),
    csPractice({
      slug: "stack-problems",
      title: L("Practice: Brackets, RPN and a min stack", "Практика: Дужки, RPN і стек мінімумів"),
      starter: stackProblems(
        `    int open = 0;
    foreach (var c in s) { if ("([{".IndexOf(c) >= 0) open++; else open--; }
    return open == 0;`,
        NOT_DONE,
        `        values.Push(x);`,
        `        return values.Pop();`,
        `        return values.Min();   // O(n)!`,
      ),
      solution: stackProblems(
        `    var stack = new Stack<char>();
    foreach (var c in s)
    {
        if (c == '(' || c == '[' || c == '{') { stack.Push(c); continue; }
        char want = c == ')' ? '(' : c == ']' ? '[' : '{';
        if (stack.Count == 0 || stack.Pop() != want) return false;
    }
    return stack.Count == 0;`,
        `    var stack = new Stack<int>();
    foreach (var token in expression.Split(' '))
    {
        if (token == "+" || token == "-" || token == "*" || token == "/")
        {
            int b = stack.Pop(), a = stack.Pop();
            stack.Push(token == "+" ? a + b : token == "-" ? a - b : token == "*" ? a * b : a / b);
        }
        else stack.Push(int.Parse(token));
    }
    return stack.Pop();`,
        `        values.Push(x);
        mins.Push(mins.Count == 0 ? x : Math.Min(x, mins.Peek()));`,
        `        mins.Pop();
        return values.Pop();`,
        `        return mins.Peek();`,
      ),
      expectedOutput: "\"()[]{}\" True\n\"([{}])\" True\n\"(]\" False\n\"([)]\" False\n\"((\" False\n\"\" True\n\"}{\" False\n14\n6\n22\n-3\n5 3 3 3 3 1\n1->3 8->3 3->3 7->3 3->5\n",
    }),
    csPractice({
      slug: "monotonic-practice",
      title: L("Practice: Monotonic stack and deque", "Практика: Монотонний стек і дек"),
      starter: monotonic(
        `    var result = new int[a.Length];
    for (int i = 0; i < a.Length; i++)
    {
        result[i] = -1;
        for (int j = i + 1; j < a.Length; j++)
            if (a[j] > a[i]) { result[i] = a[j]; break; }
    }
    return result;`,
        NOT_DONE,
        `    var result = new int[a.Length - k + 1];
    for (int i = 0; i < result.Length; i++)
    {
        result[i] = int.MinValue;
        for (int j = i; j < i + k; j++) result[i] = Math.Max(result[i], a[j]);
    }
    return result;   // O(n·k): too slow for the last test?`,
      ),
      solution: monotonic(
        `    var result = new int[a.Length];
    var stack = new Stack<int>();   // indexes whose next greater is not found yet; values decrease
    for (int i = 0; i < a.Length; i++)
    {
        while (stack.Count > 0 && a[stack.Peek()] < a[i]) result[stack.Pop()] = a[i];
        stack.Push(i);
    }
    while (stack.Count > 0) result[stack.Pop()] = -1;
    return result;`,
        `    var result = new int[t.Length];
    var stack = new Stack<int>();
    for (int i = 0; i < t.Length; i++)
    {
        while (stack.Count > 0 && t[stack.Peek()] < t[i])
        {
            int j = stack.Pop();
            result[j] = i - j;
        }
        stack.Push(i);
    }
    return result;`,
        `    var result = new int[a.Length - k + 1];
    var deque = new LinkedList<int>();   // indexes; their values decrease from front to back
    for (int i = 0; i < a.Length; i++)
    {
        if (deque.Count > 0 && deque.First.Value <= i - k) deque.RemoveFirst();       // left the window
        while (deque.Count > 0 && a[deque.Last.Value] <= a[i]) deque.RemoveLast();    // can never be a max again
        deque.AddLast(i);
        if (i >= k - 1) result[i - k + 1] = a[deque.First.Value];
    }
    return result;`,
      ),
      expectedOutput: "5 25 25 30 30 30 -1\n-1 -1 -1\n1 1 4 2 1 1 0 0\n3 3 5 5 6 7\n9 8 7\n199001 19890509697\n",
    }),
    csPractice({
      slug: "queues-practice",
      title: L("Practice: A ring buffer and a queue of two stacks", "Практика: Кільцевий буфер і черга з двох стеків"),
      starter: queues(
        `        ${NOT_DONE}`,
        `        ${NOT_DONE}`,
        `        inbox.Push(x);`,
        `        // move everything every time: O(n) per dequeue
        while (inbox.Count > 0) { outbox.Push(inbox.Pop()); Moves++; }
        int x = outbox.Pop();
        while (outbox.Count > 0) inbox.Push(outbox.Pop());
        return x;`,
      ),
      solution: queues(
        `        if (count == items.Length) return false;
        items[(head + count) % items.Length] = x;
        count++;
        return true;`,
        `        if (count == 0) throw new InvalidOperationException("queue is empty");
        int x = items[head];
        head = (head + 1) % items.Length;
        count--;
        return x;`,
        `        inbox.Push(x);`,
        `        if (outbox.Count == 0)
            while (inbox.Count > 0) { outbox.Push(inbox.Pop()); Moves++; }
        return outbox.Pop();`,
      ),
      expectedOutput: "True True True False\n1 2\nTrue True False count=3\n3,5,6\nerror: queue is empty\n1 2 3 4\n555527778 moves=88572\n",
    }),
  ],
};
