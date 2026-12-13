Intervals `[start, end]` are everywhere: meetings, bookings, shifts, time ranges in logs, ranges of IP addresses, the "valid from / valid to" columns of price lists. Almost every interval problem starts with **sorting**.

## Decide what "overlap" means

- Closed intervals `[1, 4]` and `[4, 5]` **overlap** (they share 4): merge them.
- Half-open intervals `[1, 4)` and `[4, 5)` **touch** but don't overlap: a meeting that ends at 4:00 and one that starts at 4:00 can use the same room.

Two intervals `a` and `b` overlap when `a.Start < b.End && b.Start < a.End` (use `<=` for closed intervals). Ask the interviewer which kind they mean.

## Merge overlapping intervals

Sort by start; keep a result list; each interval either extends the last merged one or starts a new one.

```csharp
var result = new List<int[]>();
foreach (var cur in items.OrderBy(i => i[0]))
{
    var last = result.Count > 0 ? result[result.Count - 1] : null;
    if (last != null && cur[0] <= last[1]) last[1] = Math.Max(last[1], cur[1]);   // Max: cur may be inside last
    else result.Add(new[] { cur[0], cur[1] });
}
```

O(n log n). The `Math.Max` matters: in `[1, 10], [2, 3]` the second interval is inside the first.

## Insert into a sorted list

Three phases, one pass, O(n): copy the intervals that end **before** the new one starts; absorb every interval that overlaps it (widen start and end); copy the rest.

## Sweep line: how many at once?

Turn intervals into events: `+1` at each start, `−1` at each end. Sort the events (for half-open intervals, process an end before a start at the same time) and walk them, keeping a running count. The maximum count is:

- the minimum number of **meeting rooms**;
- the maximum number of **simultaneous users** or connections;
- the peak **concurrent orders** to plan warehouse capacity.

An equivalent trick: sort the start times and end times separately and walk both with two pointers. Or keep a min-heap of end times of rooms in use.

## More interval patterns

| Problem | Approach |
| --- | --- |
| can one person attend all meetings? | sort by start; check each start against the previous end |
| fewest intervals to remove so the rest don't overlap | greedy: sort by end, keep what fits, count the rest |
| intersection of two sorted interval lists | two pointers; the overlap is `[max(starts), min(ends)]`; advance the one that ends first |
| free time common to all employees | merge everyone's busy intervals; the gaps are free |
| the skyline | sweep line with a max-heap (or sorted multiset) of active heights |
| "is there a booking at time t?" with many queries | sorted starts + binary search, or a `SortedSet` (BST module) |

## Interval questions in practice

In Dynamics 365, a classic is preventing double bookings of a resource, or validating that price list items' "valid from / valid to" ranges don't overlap for the same product. In SQL the overlap test is `WHERE a.start < b.end AND b.start < a.end`. It's the same condition, so it's worth knowing by heart.
