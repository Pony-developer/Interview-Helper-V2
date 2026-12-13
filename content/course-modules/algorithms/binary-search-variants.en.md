Binary search doesn't need a fully sorted array. It needs a way to tell, from looking at `mid`, **which half cannot contain the answer**.

## Rotated sorted array

`[15, 18, 22, 3, 4, 6, 9, 12]` is a sorted array rotated at some point. Around any `mid`, **at least one half is sorted**: compare `a[lo]` with `a[mid]`.

```csharp
while (lo <= hi)
{
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;
    if (a[lo] <= a[mid])                              // left half [lo..mid] is sorted
    {
        if (a[lo] <= target && target < a[mid]) hi = mid - 1;   // target is inside it
        else lo = mid + 1;
    }
    else                                              // right half [mid..hi] is sorted
    {
        if (a[mid] < target && target <= a[hi]) lo = mid + 1;
        else hi = mid - 1;
    }
}
```

**The minimum** (the rotation point): compare `a[mid]` with `a[hi]`. If `a[mid] > a[hi]`, the drop is to the right of `mid`; otherwise `mid` itself may be the minimum, so `hi = mid`.

With **duplicates** (`[2, 2, 2, 0, 2]`) you can't always tell which half is sorted; when `a[lo] == a[mid] == a[hi]`, shrink both ends by one. The worst case becomes O(n).

## Peak finding

A **peak** is greater than its neighbours. Compare `a[mid]` with `a[mid + 1]`: if it's going **uphill** to the right, there must be a peak on the right (the values either keep rising to the end, which counts as a peak, or fall at some point). So one comparison discards half: O(log n), even though the array isn't sorted at all.

## A sorted matrix

If every row is sorted and each row starts after the previous one ends, the matrix is one sorted array of `rows × cols` elements: index `i` is cell `(i / cols, i % cols)`.

If only rows and columns are sorted independently, start at the **top-right** corner: if the value is too big, move left; too small, move down. O(rows + cols), a "staircase" search, not a binary one.

## Searching an unbounded or unknown-size range

When there's no `hi` (a stream, an API that says "out of range"), **exponential search**: check 1, 2, 4, 8, … until you overshoot, then binary search in the last interval. O(log answer).

## Searching real numbers

For a continuous function (square root with decimals, "the time when two cars meet"), loop a fixed number of times instead of `lo < hi`:

```csharp
double lo = 0, hi = x;
for (int i = 0; i < 100; i++)
{
    double mid = (lo + hi) / 2;
    if (mid * mid < x) lo = mid; else hi = mid;
}
```

100 halvings shrink any range far below `double` precision.

## Median of two sorted arrays

The hardest classic: binary search on **how many elements to take from the first array** so that the left parts of both arrays together hold half of the elements and every left element is ≤ every right element. O(log(min(n, m))). It's worth knowing the idea; full code under pressure is a stretch even for strong candidates.
