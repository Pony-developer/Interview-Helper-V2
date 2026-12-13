Three problems for **monotonic** structures. Each must be O(n).

1. `NextGreater(a)`: for each element, the first greater element to its right, or −1. Keep a `Stack<int>` of indexes still waiting for an answer; when `a[i]` is greater than the value on top, `a[i]` is the answer for the top: pop it and record.
2. `DaysUntilWarmer(t)`: the same idea, but the answer is the **distance** `i − j` between the days, and days that never get warmer stay 0.
3. `WindowMax(a, k)`: the maximum of every window of `k` consecutive numbers. The starter rescans every window: O(n·k). Use a deque (`LinkedList<int>`) of indexes whose values decrease from front to back: drop the front when it leaves the window, drop from the back every index with a value `≤ a[i]`, add `i`, and once the first window is complete, the front holds the maximum.

## Expected output

```text
5 25 25 30 30 30 -1
-1 -1 -1
1 1 4 2 1 1 0 0
3 3 5 5 6 7
9 8 7
199001 19890509697
```
