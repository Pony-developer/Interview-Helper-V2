import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

const NODE = `class Node
{
    public int Value;
    public Node Next;
    public Node(int value, Node next = null) { Value = value; Next = next; }
}`;

const HELPERS = `static Node Build(params int[] values)
{
    Node head = null;
    for (int i = values.Length - 1; i >= 0; i--) head = new Node(values[i], head);
    return head;
}

static string Show(Node head)
{
    var parts = new List<string>();
    for (var n = head; n != null && parts.Count < 20; n = n.Next) parts.Add(n.Value.ToString());
    return parts.Count == 0 ? "(empty)" : string.Join(" -> ", parts);
}`;

// ---------- Reverse, merge, remove ----------

const reverseMerge = (reverse: string, merge: string, removeNth: string) =>
  program({
    types: NODE,
    members: `${HELPERS}

static Node Reverse(Node head)
{
${reverse}
}

// Merges two sorted lists into one sorted list, reusing their nodes
static Node MergeSorted(Node a, Node b)
{
${merge}
}

// Removes the n-th node from the end (n = 1 is the last node) in one pass
static Node RemoveNthFromEnd(Node head, int n)
{
${removeNth}
}`,
    main: `Console.WriteLine(Show(Reverse(Build(1, 2, 3, 4, 5))));
Console.WriteLine(Show(Reverse(Build(7))) + " | " + Show(Reverse(null)));

Console.WriteLine(Show(MergeSorted(Build(1, 3, 5, 7), Build(2, 3, 6))));
Console.WriteLine(Show(MergeSorted(null, Build(4, 8))) + " | " + Show(MergeSorted(null, null)));

Console.WriteLine(Show(RemoveNthFromEnd(Build(1, 2, 3, 4, 5), 2)));
Console.WriteLine(Show(RemoveNthFromEnd(Build(1, 2, 3), 3)));
Console.WriteLine(Show(RemoveNthFromEnd(Build(9), 1)));`,
  });

// ---------- Fast and slow pointers ----------

const fastSlow = (middle: string, cycleStart: string, palindrome: string) =>
  program({
    types: NODE,
    members: `${HELPERS}

// The middle node; for an even length, the second of the two middle nodes
static Node Middle(Node head)
{
${middle}
}

// The node where the cycle begins, or null if the list ends. O(1) memory.
static Node CycleStart(Node head)
{
${cycleStart}
}

// Does the list read the same both ways? O(n) time, O(1) extra memory (you may reverse the second half).
static bool IsPalindrome(Node head)
{
${palindrome}
}

static Node Reverse(Node head)
{
    Node prev = null;
    while (head != null)
    {
        var next = head.Next;
        head.Next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`,
    main: `Console.WriteLine(Middle(Build(1, 2, 3, 4, 5)).Value + " " + Middle(Build(1, 2, 3, 4, 5, 6)).Value + " " + Middle(Build(8)).Value);

var list = Build(3, 2, 0, -4);
list.Next.Next.Next.Next = list.Next;              // -4 points back to 2
var start = CycleStart(list);
Console.WriteLine(start == null ? "no cycle" : "cycle at " + start.Value);
var loop = Build(1);
loop.Next = loop;
Console.WriteLine(CycleStart(loop).Value);
Console.WriteLine(CycleStart(Build(1, 2, 3)) == null ? "no cycle" : "cycle");

foreach (var values in new[] { new[] { 1, 2, 2, 1 }, new[] { 1, 2, 3, 2, 1 }, new[] { 1, 2 }, new int[0], new[] { 5 } })
    Console.WriteLine("[" + string.Join(",", values) + "] " + IsPalindrome(Build(values)));`,
  });

// ---------- LRU cache ----------

const lruTypes = (get: string, put: string) => `class LruCache
{
    // the doubly linked list keeps the order of use: most recent at the front
    private readonly LinkedList<KeyValuePair<int, string>> order = new LinkedList<KeyValuePair<int, string>>();
    private readonly Dictionary<int, LinkedListNode<KeyValuePair<int, string>>> nodes =
        new Dictionary<int, LinkedListNode<KeyValuePair<int, string>>>();
    private readonly int capacity;

    public LruCache(int capacity) { this.capacity = capacity; }

    // The value, or null. A hit makes the key the most recently used.
    public string Get(int key)
    {
${get}
    }

    // Adds or updates; when full, first evicts the least recently used key and prints "evict <key>"
    public void Put(int key, string value)
    {
${put}
    }

    public string Keys()
    {
        return string.Join(",", order.Select(kv => kv.Key));
    }
}`;

const lru = (get: string, put: string) =>
  program({
    types: lruTypes(get, put),
    members: "",
    main: `var cache = new LruCache(3);
cache.Put(1, "one");
cache.Put(2, "two");
cache.Put(3, "three");
Console.WriteLine(cache.Keys());
Console.WriteLine(cache.Get(1) + " " + cache.Keys());
cache.Put(4, "four");
Console.WriteLine(cache.Keys());
Console.WriteLine((cache.Get(2) ?? "null") + " " + cache.Get(3) + " " + cache.Keys());
cache.Put(1, "ONE");
Console.WriteLine(cache.Get(1) + " " + cache.Keys());
cache.Put(5, "five");
cache.Put(6, "six");
Console.WriteLine(cache.Keys());`,
  });

export const linkedListsModule: ModuleDef = {
  slug: "linked-lists",
  title: L("Linked lists", "Зв'язні списки"),
  slides: [
    lecture("linked-lists", L("Nodes and references", "Вузли та посилання")),
    lecture("linked-list-techniques", L("Linked list techniques: dummy heads, reversal, fast and slow", "Прийоми для списків: фіктивна голова, розворот, швидкий і повільний")),
    lecture("lru-cache", L("Designing an LRU cache", "Проєктуємо LRU-кеш")),
    quiz("linked-lists-quiz", L("Quiz: Linked lists", "Квіз «Зв'язні списки»"), [
      q(
        "access",
        L("What does it cost to get the k-th element of a singly linked list?", "Скільки коштує дістати k-тий елемент однозв'язного списку?"),
        [L("O(1), like an array", "O(1), як у масиві"), L("O(k): walk from the head", "O(k): іти від голови"), L("O(log k)", "O(log k)"), L("O(1) if the list is sorted", "O(1), якщо список відсортовано")],
        "b",
      ),
      q(
        "insert",
        L(
          "You hold a reference to a node of a doubly linked list. What does inserting after it or removing it cost?",
          "Ви тримаєте посилання на вузол двозв'язного списку. Скільки коштує вставити після нього або видалити його?",
        ),
        [L("O(n)", "O(n)"), L("O(1): only a few references change", "O(1): змінюються лише кілька посилань"), L("O(log n)", "O(log n)"), L("Impossible without the head", "Неможливо без голови")],
        "b",
      ),
      q(
        "dummy",
        L("Why do many list solutions start with a dummy (sentinel) node before the head?", "Навіщо багато розв'язків для списків починаються з фіктивного вузла перед головою?"),
        [
          L("The head needs no special case", "Голова не потребує окремого випадку"),
          L("It makes the list faster to iterate", "Так список швидше перебирати"),
          L("C# requires it", "Цього вимагає C#"),
          L("It prevents cycles", "Це запобігає циклам"),
        ],
        "a",
        L(
            "So removing or inserting at the head needs no special case: every real node has a predecessor, and the answer is `dummy.Next`",
            "Щоб видалення чи вставка на початку не потребували окремого випадку: кожен справжній вузол має попередника, а відповідь — `dummy.Next`",
          ),
      ),
      q(
        "floyd",
        L("How does Floyd's algorithm detect a cycle in O(1) memory?", "Як алгоритм Флойда виявляє цикл з O(1) пам'яті?"),
        [
          L("It stores every visited node in a HashSet", "Зберігає кожен відвіданий вузол у HashSet"),
          L("A slow pointer moves 1 step and a fast one 2 steps", "Повільний вказівник робить 1 крок, швидкий — 2"),
          L("It counts nodes and compares with the list's Count", "Рахує вузли й порівнює з Count списку"),
          L("It reverses the list twice", "Двічі розвертає список"),
        ],
        "b",
        L(
            "A slow pointer moves 1 step and a fast one 2 steps; if there is a cycle the fast one catches up with the slow one inside it, otherwise it reaches null",
            "Повільний вказівник робить 1 крок, швидкий — 2; якщо є цикл, швидкий наздоганяє повільного всередині нього, інакше доходить до null",
          ),
      ),
      q(
        "reverse-memory",
        L("Iterative reversal of a singly linked list needs how much extra memory?", "Скільки додаткової пам'яті потрібно ітеративному розвороту однозв'язного списку?"),
        [L("O(n) for a new list", "O(n) на новий список"), L("O(1)", "O(1)"), L("O(log n)", "O(log n)"), L("O(n) for the call stack", "O(n) на стек викликів")],
        "b",
        L("O(1): three references, prev, current and next", "O(1): три посилання — prev, current і next"),
      ),
      q(
        "linkedlist-dotnet",
        L("Which statements about `LinkedList<T>` in .NET are true? Choose all that apply.", "Що правда про `LinkedList<T>` у .NET? Оберіть усі правильні варіанти."),
        [
          L("It's doubly linked: `AddFirst`, `AddLast`, `RemoveFirst`, `RemoveLast` are O(1)", "Він двозв'язний: `AddFirst`, `AddLast`, `RemoveFirst`, `RemoveLast` коштують O(1)"),
          L("`Remove(LinkedListNode<T>)` is O(1)", "`Remove(LinkedListNode<T>)` коштує O(1)"),
          L("It has an O(1) indexer `list[i]`", "Він має індексатор `list[i]` за O(1)"),
          L("`Contains(value)` and `Remove(value)` are O(n)", "`Contains(value)` і `Remove(value)` коштують O(n)"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "lru",
        L("Which pair of structures gives an LRU cache with O(1) `Get` and `Put`?", "Яка пара структур дає LRU-кеш з `Get` і `Put` за O(1)?"),
        [
          L("A sorted array and binary search", "Відсортований масив і бінарний пошук"),
          L("A hash map and a doubly linked list", "Хеш-таблиця та двобічно зв'язаний список"),
          L("Two stacks", "Два стеки"),
          L("A heap ordered by time", "Купа, впорядкована за часом"),
        ],
        "b",
        L(
            "A hash map from key to node, and a doubly linked list in order of use",
            "Хеш-таблиця від ключа до вузла і двозв'язний список у порядку використання",
          ),
      ),
    ]),
    csPractice({
      slug: "reverse-merge",
      title: L("Practice: Reverse, merge, remove", "Практика: Розворот, злиття, видалення"),
      starter: reverseMerge(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: reverseMerge(
        `    Node prev = null;
    while (head != null)
    {
        var next = head.Next;
        head.Next = prev;
        prev = head;
        head = next;
    }
    return prev;`,
        `    var dummy = new Node(0);
    var tail = dummy;
    while (a != null && b != null)
    {
        if (a.Value <= b.Value) { tail.Next = a; a = a.Next; }
        else { tail.Next = b; b = b.Next; }
        tail = tail.Next;
    }
    tail.Next = a ?? b;
    return dummy.Next;`,
        `    var dummy = new Node(0, head);
    Node fast = dummy, slow = dummy;
    for (int i = 0; i < n; i++) fast = fast.Next;      // fast is n nodes ahead
    while (fast.Next != null) { fast = fast.Next; slow = slow.Next; }
    slow.Next = slow.Next.Next;                          // slow is just before the node to remove
    return dummy.Next;`,
      ),
      expectedOutput: "5 -> 4 -> 3 -> 2 -> 1\n7 | (empty)\n1 -> 2 -> 3 -> 3 -> 5 -> 6 -> 7\n4 -> 8 | (empty)\n1 -> 2 -> 3 -> 5\n2 -> 3\n(empty)\n",
    }),
    csPractice({
      slug: "fast-slow",
      title: L("Practice: Fast and slow pointers", "Практика: Швидкий і повільний вказівники"),
      starter: fastSlow(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: fastSlow(
        `    Node slow = head, fast = head;
    while (fast != null && fast.Next != null) { slow = slow.Next; fast = fast.Next.Next; }
    return slow;`,
        `    Node slow = head, fast = head;
    while (fast != null && fast.Next != null)
    {
        slow = slow.Next;
        fast = fast.Next.Next;
        if (slow == fast)
        {
            // the distance from the head to the cycle start equals the distance from the meeting point
            var p = head;
            while (p != slow) { p = p.Next; slow = slow.Next; }
            return p;
        }
    }
    return null;`,
        `    if (head == null || head.Next == null) return true;
    var second = Reverse(Middle(head));
    for (Node a = head, b = second; b != null; a = a.Next, b = b.Next)
        if (a.Value != b.Value) return false;
    return true;`,
      ),
      expectedOutput: "3 4 8\ncycle at 2\n1\nno cycle\n[1,2,2,1] True\n[1,2,3,2,1] True\n[1,2] False\n[] True\n[5] True\n",
    }),
    csPractice({
      slug: "lru-cache-practice",
      title: L("Practice: An LRU cache", "Практика: LRU-кеш"),
      starter: lru(
        `        ${NOT_DONE}`,
        `        ${NOT_DONE}`,
      ),
      solution: lru(
        `        LinkedListNode<KeyValuePair<int, string>> node;
        if (!nodes.TryGetValue(key, out node)) return null;
        order.Remove(node);          // O(1): we hold the node
        order.AddFirst(node);
        return node.Value.Value;`,
        `        LinkedListNode<KeyValuePair<int, string>> node;
        if (nodes.TryGetValue(key, out node))
        {
            order.Remove(node);
            nodes.Remove(key);
        }
        else if (nodes.Count == capacity)
        {
            var oldest = order.Last;
            Console.WriteLine("evict " + oldest.Value.Key);
            order.RemoveLast();
            nodes.Remove(oldest.Value.Key);
        }
        nodes[key] = order.AddFirst(new KeyValuePair<int, string>(key, value));`,
      ),
      expectedOutput: "3,2,1\none 1,3,2\nevict 2\n4,1,3\nnull three 3,4,1\nONE 1,3,4\nevict 4\nevict 3\n6,5,1\n",
    }),
  ],
};
