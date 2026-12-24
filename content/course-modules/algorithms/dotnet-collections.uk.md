На співбесіді з C# від вас чекають, що ви оберете правильну колекцію й знатимете її вартість. Ця сторінка — шпаргалка.

## Колекції

| Потреба | Тип | Основні операції та вартість |
| --- | --- | --- |
| список, що росте | `List<T>` | `Add` O(1)*, `this[i]` O(1), `Insert`/`RemoveAt` O(n), `Contains` O(n), `Sort` O(n log n), `BinarySearch` O(log n) |
| фіксований розмір, найшвидше | `T[]` | `Array.Sort`, `Array.BinarySearch`, `Array.Fill` (.NET Core), `Array.Copy` |
| ключ → значення | `Dictionary<K, V>` | `TryGetValue`, запис індексатором, `ContainsKey`, `Remove`: O(1) у середньому |
| ключ → значення в порядку вставки | `OrderedDictionary<K, V>` (.NET 9+) | пошук O(1) у середньому, `GetAt(i)` O(1), `Insert`/`Remove` O(n) |
| множина унікальних елементів | `HashSet<T>` | `Add` повертає bool, `Contains`, `Remove` O(1); `UnionWith`, `IntersectWith`, `ExceptWith` |
| відсортована множина | `SortedSet<T>` | `Add`, `Remove`, `Contains` O(log n); `Min`, `Max`; `GetViewBetween(lo, hi)` |
| відсортований словник | `SortedDictionary<K, V>` | операції O(log n); ключі перебираються по порядку |
| відсортований словник із доступом за індексом | `SortedList<K, V>` | пошук O(log n), вставка O(n); `Keys[i]` |
| LIFO | `Stack<T>` | `Push`, `Pop`, `Peek` O(1); `TryPop` (.NET Core) |
| FIFO | `Queue<T>` | `Enqueue`, `Dequeue`, `Peek` O(1); `TryDequeue` (.NET Core) |
| обидва кінці / видалення відомого вузла за O(1) | `LinkedList<T>` | `AddFirst`, `AddLast`, `RemoveFirst`, `RemoveLast`, `Remove(node)` O(1) |
| мін-пріоритет | `PriorityQueue<E, P>` (.NET 6+) | `Enqueue`, `Dequeue` O(log n), `Peek` O(1), `EnqueueDequeue` |
| біти | `BitArray`, маски `int`/`long`, `BitOperations` | `PopCount`, `TrailingZeroCount`, `Log2` |
| потокобезпечні | `ConcurrentDictionary`, `ConcurrentQueue`, `Channel<T>` | для коду «виробник–споживач» |
| знімки лише для читання | `ImmutableArray`, `ImmutableDictionary`, `FrozenDictionary` (.NET 8) | безпечне спільне використання, швидке читання |

## Ідіоми, які варто набирати вільно

```csharp
// підрахунок
var count = new Dictionary<string, int>();
foreach (var w in words) { count.TryGetValue(w, out int c); count[w] = c + 1; }

// групування
var groups = items.GroupBy(x => Key(x)).ToDictionary(g => g.Key, g => g.ToList());

// список суміжності
var adj = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();

// напрямки на сітці
int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };

// відвідані клітинки як кортежі (рівність за значенням)
var seen = new HashSet<(int, int)>();

// сортування за кількома ключами
people.Sort((a, b) => a.Age != b.Age ? a.Age.CompareTo(b.Age) : string.CompareOrdinal(a.Name, b.Name));

// max-купа на PriorityQueue
var maxHeap = new PriorityQueue<int, int>(Comparer<int>.Create((x, y) => y.CompareTo(x)));

// значення за замовчуванням зі словника (.NET Core)
int v = dict.GetValueOrDefault(key, 0);

// заповнити масив
var dist = new int[n]; Array.Fill(dist, int.MaxValue);
```

## LINQ: зручно, але знайте ціну

- `OrderBy` коштує O(n log n) і **стабільне**; `Distinct`, `ToHashSet`, `GroupBy` — O(n) з хешуванням.
- `Count()` для звичайного `IEnumerable` перебирає все; `list.Count` — O(1).
- Відкладене виконання: запит виконується заново щоразу, коли його перебирають. Матеріалізуйте через `ToList()`, якщо використовуєте двічі.
- `Any()` зупиняється на першому елементі; `Count() > 0` — не обов'язково. Виняток: для колекцій `Any()` читає їхній `Count`, а це O(1) майже всюди, але O(k) для подання `GetViewBetween`.
- `ElementAt(i)` не для списку коштує O(i).
- У гарячих циклах звичайні `for` по масивах уникають виділень пам'яті; на співбесідах зрозумілий LINQ цілком нормальний, якщо ви можете назвати його складність.

## Новіші API, які варто знати

| Відколи | API | Що замінює |
| --- | --- | --- |
| .NET 6 | `MinBy`, `MaxBy`, `Chunk(size)` | `OrderBy(...).First()`, ручне розбиття на пакети |
| .NET 6 | `CollectionsMarshal.GetValueRefOrAddDefault(dict, key, out _)++` | два пошуки під час підрахунку в гарячому циклі |
| .NET 7 | `Order()`, `OrderDescending()` | `OrderBy(x => x)` |
| .NET 8 | `Random.Shared.Shuffle(array)`, `GetItems` | власноруч написаний Фішер–Єйтс |
| .NET 9 | `CountBy(key)`, `AggregateBy`, `Index()` | `GroupBy(...).Select(g => g.Count())`, окремий лічильник |
| .NET 9 | `dict.GetAlternateLookup<ReadOnlySpan<char>>()` | створення підрядка лише заради пошуку |
| .NET 10 | LINQ `LeftJoin`, `RightJoin` | `GroupJoin` + `SelectMany` + `DefaultIfEmpty` |

На співбесіді назвати коротку форму — плюс, але будьте готові написати те, що під нею: «Я б узяв `CountBy`; якщо хочете, ось цикл зі словником».

## Застереження щодо Mono / старого .NET (практики цього курсу)

Практики виконуються на Mono з C# 7, де немає `PriorityQueue`, `GetValueOrDefault`, `TryPop`, `Array.Fill`, діапазонів (`a[1..^1]`) і record. На справжній співбесіді з сучасним .NET користуйтеся ними вільно; тут напишіть невеликий помічник самі.
