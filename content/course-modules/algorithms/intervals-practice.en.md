Three interval problems. Intervals are `int[]` pairs `{ start, end }`.

1. `Merge(items)`: merge all overlapping intervals; `[1,4]` and `[4,5]` count as overlapping. Sort by start, then either extend the last interval of the result (take the larger end: an interval may lie inside another) or start a new one. Don't modify the input arrays.
2. `Insert(sorted, added)`: the list is sorted and has no overlaps. In one pass: copy the intervals that end before `added` starts, absorb every interval that overlaps it into one merged interval, then copy the rest.
3. `Rooms(meetings)`: meetings are half-open `[start, end)`, so a meeting ending at 5 and one starting at 5 can share a room. Sort the start times and the end times separately; walk the starts, and before each one release every room whose meeting has ended (`end <= start`). The answer is the largest number of rooms in use at once.

## Expected output

```text
[1,6] [8,10] [15,20]
[1,5] | [1,10]
[1,2] [3,10] [12,16]
[1,3] [6,9] [10,11] | [5,7]
2
1
1
4
```
