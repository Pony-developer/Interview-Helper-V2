## The sorting APIs

```csharp
Array.Sort(array);                         // in place, introsort, not stable
Array.Sort(array, 2, 5);                   // only a range
Array.Sort(keys, items);                   // sort two parallel arrays by keys
list.Sort();                               // in place, introsort, not stable
list.Sort((a, b) => a.Age.CompareTo(b.Age));
var sorted = people.OrderBy(p => p.LastName).ThenBy(p => p.FirstName).ToList();   // stable, new list
var desc = people.OrderByDescending(p => p.Salary);
```

## Comparisons: the contract

A comparison returns a **negative** number if `a` goes first, **zero** if they're equal, **positive** if `b` goes first. It must be consistent: if `a < b` and `b < c` then `a < c`, and `Compare(a, a) == 0`. An inconsistent comparer (for example, a random one to "shuffle") can make `Array.Sort` throw or produce garbage.

```csharp
// Multi-key: folders first, then largest size, then name
files.Sort((x, y) =>
{
    if (x.IsFolder != y.IsFolder) return x.IsFolder ? -1 : 1;
    int bySize = y.Size.CompareTo(x.Size);                        // y first: descending
    if (bySize != 0) return bySize;
    return string.Compare(x.Name, y.Name, StringComparison.OrdinalIgnoreCase);
});
```

**Don't write `a - b`** for ints: `int.MinValue - 1` overflows and the sign flips. Use `a.CompareTo(b)`.

Other ways to define order: implement `IComparable<T>` on the type ("natural order"), or write an `IComparer<T>` class and pass it to `Sort`, `SortedSet`, `SortedDictionary` or `OrderBy`. `Comparer<T>.Create((a, b) => ...)` turns a lambda into an `IComparer<T>`.

## Strings sort by culture unless you say otherwise

`list.Sort()` on strings uses the **current culture**, so results can differ between machines. For identifiers, file names and anything technical use `StringComparer.Ordinal` or `StringComparison.Ordinal`; it's also much faster.

## Custom orders that aren't obvious

**Largest number from digits:** arrange `[3, 30, 34, 5, 9]` to make the biggest number. Sorting numerically or as strings both fail (`"3" < "30"` but `330 > 303`). The right comparison: `a` goes before `b` if the concatenation `a + b` is larger than `b + a`. This order is transitive, so sorting works: `9534330`.

**Sort by a computed key once:** `OrderBy(x => Expensive(x))` calls `Expensive` once per element, but a `Sort` comparison calls it O(n log n) times. Compute the keys first, or use `Array.Sort(keys, items)`.

## You often don't need a full sort

| Need | Better than sorting |
| --- | --- |
| the minimum / maximum | one pass: O(n) |
| the k smallest, k ≪ n | a max-heap of size k: O(n log k) |
| the k-th smallest / the median | **quickselect**: O(n) on average |
| "is it sorted?" | one pass comparing neighbours |
| a sorted stream of incoming items | a heap or `SortedSet` |

**Quickselect** is quicksort that recurses into **one** side only: after partitioning, the pivot is at its final index p. If `p == k`, done; if `k < p`, continue on the left; otherwise on the right. The expected work is `n + n/2 + n/4 + … = 2n`: O(n). With a bad pivot it degrades to O(n²), so use a random pivot on adversarial data.

```csharp
static int QuickSelect(int[] a, int k)
{
    int lo = 0, hi = a.Length - 1;
    while (true)
    {
        int p = Partition(a, lo, hi);
        if (p == k) return a[p];
        if (p < k) lo = p + 1; else hi = p - 1;
    }
}
```
