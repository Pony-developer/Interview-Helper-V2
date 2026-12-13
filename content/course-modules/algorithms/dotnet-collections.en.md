In a C# interview you're expected to pick the right collection and know its costs. This page is the cheat sheet.

## The collections

| Need | Type | Key operations and costs |
| --- | --- | --- |
| a growable list | `List<T>` | `Add` O(1)*, `this[i]` O(1), `Insert`/`RemoveAt` O(n), `Contains` O(n), `Sort` O(n log n), `BinarySearch` O(log n) |
| fixed size, fastest | `T[]` | `Array.Sort`, `Array.BinarySearch`, `Array.Fill` (.NET Core), `Array.Copy` |
| key → value | `Dictionary<K, V>` | `TryGetValue`, indexer set, `ContainsKey`, `Remove`: O(1) average |
| set of unique items | `HashSet<T>` | `Add` returns bool, `Contains`, `Remove` O(1); `UnionWith`, `IntersectWith`, `ExceptWith` |
| sorted set | `SortedSet<T>` | `Add`, `Remove`, `Contains` O(log n); `Min`, `Max`; `GetViewBetween(lo, hi)` |
| sorted map | `SortedDictionary<K, V>` | O(log n) operations; keys enumerate in order |
| sorted map with index access | `SortedList<K, V>` | lookup O(log n), insert O(n); `Keys[i]` |
| LIFO | `Stack<T>` | `Push`, `Pop`, `Peek` O(1); `TryPop` (.NET Core) |
| FIFO | `Queue<T>` | `Enqueue`, `Dequeue`, `Peek` O(1); `TryDequeue` (.NET Core) |
| both ends / O(1) removal of a known node | `LinkedList<T>` | `AddFirst`, `AddLast`, `RemoveFirst`, `RemoveLast`, `Remove(node)` O(1) |
| min-priority | `PriorityQueue<E, P>` (.NET 6+) | `Enqueue`, `Dequeue` O(log n), `Peek` O(1), `EnqueueDequeue` |
| bits | `BitArray`, `int`/`long` masks, `BitOperations` | `PopCount`, `TrailingZeroCount`, `Log2` |
| thread-safe | `ConcurrentDictionary`, `ConcurrentQueue`, `Channel<T>` | for producer–consumer code |
| read-only snapshots | `ImmutableArray`, `ImmutableDictionary`, `FrozenDictionary` (.NET 8) | safe sharing, fast reads |

## Idioms worth typing fluently

```csharp
// counting
var count = new Dictionary<string, int>();
foreach (var w in words) { count.TryGetValue(w, out int c); count[w] = c + 1; }

// grouping
var groups = items.GroupBy(x => Key(x)).ToDictionary(g => g.Key, g => g.ToList());

// adjacency list
var adj = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();

// 2D directions
int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };

// visited cells as tuples (value equality)
var seen = new HashSet<(int, int)>();

// sort by several keys
people.Sort((a, b) => a.Age != b.Age ? a.Age.CompareTo(b.Age) : string.CompareOrdinal(a.Name, b.Name));

// max-heap with PriorityQueue
var maxHeap = new PriorityQueue<int, int>(Comparer<int>.Create((x, y) => y.CompareTo(x)));

// default value from a dictionary (.NET Core)
int v = dict.GetValueOrDefault(key, 0);

// fill an array
var dist = new int[n]; Array.Fill(dist, int.MaxValue);
```

## LINQ: convenient, but know the cost

- `OrderBy` is O(n log n) and **stable**; `Distinct`, `ToHashSet`, `GroupBy` are O(n) with hashing.
- `Count()` on a plain `IEnumerable` walks everything; `list.Count` is O(1).
- Deferred execution: a query is re-run every time you enumerate it. Materialise with `ToList()` if you use it twice.
- `Any()` stops at the first element; `Count() > 0` may not.
- `ElementAt(i)` on a non-list is O(i).
- In tight loops, plain `for` loops over arrays avoid allocations; in interviews, readable LINQ is fine as long as you can state its complexity.

## Mono / old .NET caveats (this course's practices)

The practices run on Mono with C# 7, which lacks `PriorityQueue`, `GetValueOrDefault`, `TryPop`, `Array.Fill`, ranges (`a[1..^1]`) and records. In a real .NET 8 interview, use them freely; here, write the small helper yourself.
