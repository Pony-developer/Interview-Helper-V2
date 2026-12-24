Two problems for .NET's tree-based `SortedSet<T>`.

1. `Calendar.Book(start, end)`: book the half-open interval `[start, end)` unless it overlaps an existing booking; return whether it was booked. Bookings are kept in `bookings` (start → end) and their starts in the sorted set `starts`. Only one booking can conflict: the **last one that starts before `end`**. Find it with `starts.GetViewBetween(int.MinValue, end - 1).Max` and check whether it ends after `start`. The view is never empty: the constructor adds an empty booking at `int.MinValue` as a sentinel, so you don't need `Count`, which would walk the whole view. Touching intervals like `[10, 20)` and `[20, 30)` don't overlap.
2. `NearbyAlmostDuplicate(a, k, t)`: are there indexes `i ≠ j` with `|i − j| ≤ k` and `|a[i] − a[j]| ≤ t`? The starter compares every pair in range: O(n·k). Keep the last `k` values in a `SortedSet<long>`; for each new value `x`, check whether the set has anything in `[x − t, x + t]`, then add `x` and drop the value that has left the window. Use `long` so that `x ± t` can't overflow.

## Expected output

```text
True False True True False True True False
True
False
True
False
False True
```
