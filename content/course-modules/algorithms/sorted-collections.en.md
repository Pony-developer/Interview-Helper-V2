## The sorted collections of .NET

| Type | Structure | Add / Remove / Contains | Extras |
| --- | --- | --- | --- |
| `SortedSet<T>` | red-black tree | O(log n) | `Min`, `Max`, `GetViewBetween(lo, hi)`, `Reverse()` |
| `SortedDictionary<K, V>` | red-black tree | O(log n) | keys enumerate in order |
| `SortedList<K, V>` | two sorted arrays | lookup O(log n), insert/remove O(n) | `Keys[i]`, `IndexOfKey`: index access |
| `PriorityQueue<E, P>` (.NET 6+) | heap in an array (4 children per node) | O(log n) | only the minimum, no order beyond that |

`SortedSet` ignores duplicates (`Add` returns `false`). To keep duplicates, store pairs such as `(value, id)` or count them in a `SortedDictionary<T, int>`.

## Range views

`GetViewBetween(lower, upper)` returns a live view of the elements in `[lower, upper]`. It's the tree's "floor / ceiling / range" toolkit:

```csharp
var set = new SortedSet<int> { 10, 20, 30, 40 };
var below = set.GetViewBetween(int.MinValue, 25);   // 10, 20
int floor = below.Max;                              // 20: the largest value <= 25
var above = set.GetViewBetween(25, int.MaxValue);   // 30, 40
int ceiling = above.Min;                            // 30: the smallest value >= 25
```

Check that the view isn't empty before reading `Min`/`Max` (for value types they'd return `default`).

**A hidden cost:** `Count` on a view walks all of its elements, O(k), and LINQ's `Any()` asks for `Count` too. `Min` and `Max` stay O(log n). On .NET Framework and Mono, even creating a view counts its elements.

## Pattern: intervals that must not overlap (a booking calendar)

Keep bookings sorted by start. A new booking `[start, end)` overlaps an existing one only if **the last booking that starts before `end`** ends after `start`:

```csharp
// once, in the constructor: a sentinel booking before all others, so a search always finds something
starts.Add(int.MinValue);
endOf[int.MinValue] = int.MinValue;

int previous = starts.GetViewBetween(int.MinValue, end - 1).Max;
if (endOf[previous] > start) return false;   // overlap
```

O(log n) per booking on modern .NET instead of comparing with every existing one. The sentinel replaces a check like `view.Count > 0`, which would walk every earlier booking and quietly bring O(n) back.

## Pattern: a sliding window that must stay sorted

"Is there a pair within k positions whose values differ by at most t?" Keep the last k values in a `SortedSet`; for each new value x, ask whether any value lies in `[x − t, x + t]`. Use `long` so `x ± t` can't overflow. O(n log k).

Other window problems of this kind: the **sliding window median** (two heaps or two sorted sets), "the maximum minus the minimum within a window ≤ limit".

## Pattern: leaderboards and order statistics

`SortedDictionary<int, HashSet<string>>` from score to players lists the top scores in order; `SortedSet<(int score, string name)>` with a custom comparer works too. For "what's my rank?" in O(log n) you need subtree sizes, which .NET's trees don't expose: use a Fenwick tree over scores (the advanced structures module) or a database index.

## When not to use them

- You only need lookups by key: `Dictionary` is O(1) and several times faster.
- You only need the current minimum: `PriorityQueue` (or a heap) is simpler and faster.
- The data is built once and then only read: a sorted array plus `Array.BinarySearch` is the most compact and cache-friendly option.
