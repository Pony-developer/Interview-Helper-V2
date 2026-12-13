Binary search finds a value in a **sorted** array by halving the search range at every step: O(log n). A billion elements take about 30 steps. The idea is simple; getting the boundaries right is famously hard. Knuth noted that the first binary search was published in 1946 and the first *correct* one only in 1962.

## The classic form: find an exact value

```csharp
static int Find(int[] a, int target)
{
    int lo = 0, hi = a.Length - 1;          // search in [lo, hi], both included
    while (lo <= hi)                        // the range is not empty
    {
        int mid = lo + (hi - lo) / 2;       // no overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;  // target is right of mid
        else hi = mid - 1;                  // target is left of mid
    }
    return -1;
}
```

Every boundary is tied to one decision: the range is **closed** `[lo, hi]`, so the loop runs while `lo <= hi`, and both updates exclude `mid` (it has been checked).

## The universal form: the first position where a condition becomes true

Most real problems aren't "find x" but "find the **first** element that is ≥ x", "the **last** day when…", "the **smallest** capacity that…". Think of the array as a row of `false … false true … true` and look for the first `true`:

```csharp
// The first index in [0, n) where Ok(i) is true, or n if there is none
int lo = 0, hi = n;                         // the answer is in [lo, hi]
while (lo < hi)
{
    int mid = lo + (hi - lo) / 2;
    if (Ok(mid)) hi = mid;                  // mid may be the answer: keep it
    else lo = mid + 1;                      // mid is not: drop it
}
return lo;
```

With `Ok(i) = a[i] >= target` this is the **lower bound**; with `a[i] > target`, the **upper bound**. From those two you get everything:

| Question | Answer |
| --- | --- |
| is `x` present? | `lb < n && a[lb] == x` |
| first occurrence of `x` | `lb` (if present) |
| last occurrence of `x` | `ub − 1` (if present) |
| how many times `x` occurs | `ub − lb` |
| where to insert `x` to keep the order | `lb` (or `ub` to insert after equals) |
| the largest element `< x` | `a[lb − 1]` if `lb > 0` |
| the smallest element `> x` | `a[ub]` if `ub < n` |

## Rules that prevent bugs

1. **Decide what the range means** (`[lo, hi]` or `[lo, hi)`) and keep it true after every update.
2. **Each step must shrink the range.** With `mid = lo + (hi − lo) / 2` (rounded down), `lo = mid` can loop forever when `hi = lo + 1`. Use `lo = mid + 1`, or round up when you need `lo = mid`.
3. **Test on tiny arrays:** empty, one element, two elements, the target smaller than everything and larger than everything.
4. **Overflow:** `(lo + hi) / 2` overflows when both are above a billion; `lo + (hi − lo) / 2` doesn't. When searching over *values* rather than indexes, use `long`.

## In .NET

```csharp
int i = Array.BinarySearch(sorted, x);      // also List<T>.BinarySearch
if (i >= 0) Console.WriteLine("found at " + i);
else Console.WriteLine("insert at " + ~i);   // the bitwise complement gives the insertion point
```

With duplicates, `Array.BinarySearch` returns **some** matching index, not necessarily the first. When you need the first or the last, write the lower/upper bound yourself. `SortedSet<T>.GetViewBetween(lo, hi)` and `SortedDictionary` give range queries on a tree instead of an array.
