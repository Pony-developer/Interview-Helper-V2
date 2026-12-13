Three classic greedy problems. Each is one sort (or none) and one pass.

1. `MaxMeetings(meetings)`: the most non-overlapping half-open meetings `[start, end)` one person can attend. Sort by **end**; take a meeting if it starts no earlier than the end of the last one taken.
2. `MinJumps(a)`: `a[i]` is the longest jump from position `i`; the last position is always reachable. Count jumps like a BFS over ranges: keep `currentEnd` (the farthest index reachable with the jumps so far) and `farthest` (reachable with one more). Walk `i` from 0 to the second-to-last index, update `farthest`, and when `i` reaches `currentEnd`, make a jump: `currentEnd = farthest`. O(n): the last test has 100 000 positions.
3. `StartStation(gas, cost)`: stations on a circle; at station `i` you get `gas[i]` litres and driving to the next costs `cost[i]`. Return the only start from which you can drive the full circle, or −1. If the total gas is less than the total cost, it's impossible. Otherwise keep a running tank; whenever it drops below zero at `i`, no station up to `i` can be the start: restart from `i + 1` with an empty tank.

## Expected output

```text
3
1 0
2 2 0 3
33333
3
-1
0
```
