A **monotonic stack** keeps its elements in increasing (or decreasing) order. Before pushing a new element, you pop everything that breaks the order, and **the moment an element is popped is the moment you learn its answer**.

## Next greater element

For every element, find the first element to its right that is greater.

```csharp
var result = new int[a.Length];
var stack = new Stack<int>();          // indexes still waiting for their answer; values decrease
for (int i = 0; i < a.Length; i++)
{
    while (stack.Count > 0 && a[stack.Peek()] < a[i])
        result[stack.Pop()] = a[i];    // a[i] is the first greater element for that index
    stack.Push(i);
}
while (stack.Count > 0) result[stack.Pop()] = -1;   // nothing greater to the right
```

```text
a = 4 5 2 25 7 6 30
i=0 push 4               stack: 4
i=1 5 > 4: answer(4)=5   stack: 5
i=2 push 2               stack: 5 2
i=3 25 pops 2 and 5      stack: 25
i=4 push 7, i=5 push 6   stack: 25 7 6
i=6 30 pops 6, 7, 25     stack: 30   → 30 has no answer: -1
```

**Why O(n):** each index is pushed once and popped at most once. The inner `while` runs at most n times *in total*.

**Store indexes, not values.** With the index you can compute distances ("how many days until a warmer day" = `i − j`) and look up the value whenever needed.

## Choosing the direction

| Question | Stack order (bottom → top) | Pop while |
| --- | --- | --- |
| next **greater** to the right | decreasing | `a[top] < a[i]` |
| next **smaller** to the right | increasing | `a[top] > a[i]` |
| previous greater to the left | decreasing | `a[top] <= a[i]`; then the top is the answer for `i` |
| previous smaller to the left | increasing | `a[top] >= a[i]`; then the top is the answer for `i` |

For a **circular** array, loop `i` from 0 to `2n − 1` and use `i % n`.

## Classic problems

- **Daily temperatures:** days until a warmer day.
- **Stock span:** how many consecutive previous days had a price ≤ today's.
- **Largest rectangle in a histogram:** for each bar, the nearest smaller bar on the left and on the right bound the widest rectangle with that height. O(n) instead of O(n²).
- **Trapping rain water:** water above each bar is `min(maxLeft, maxRight) − height`; a stack or two pointers solve it in O(n).
- **Remove k digits to make the smallest number:** keep an increasing stack, popping larger digits while you still may remove.

## The monotonic deque: sliding window maximum

To get the maximum of every window of size k, keep a deque of **indexes whose values decrease** from front to back:

1. If the front index has left the window (`≤ i − k`), remove it from the front.
2. Remove from the back every index whose value is `≤ a[i]`: they are older *and* not larger, so they can never be a window maximum again.
3. Add `i` at the back.
4. The front is the maximum of the current window.

```csharp
var deque = new LinkedList<int>();
for (int i = 0; i < a.Length; i++)
{
    if (deque.Count > 0 && deque.First.Value <= i - k) deque.RemoveFirst();
    while (deque.Count > 0 && a[deque.Last.Value] <= a[i]) deque.RemoveLast();
    deque.AddLast(i);
    if (i >= k - 1) result[i - k + 1] = a[deque.First.Value];
}
```

O(n) overall, against O(n·k) for scanning every window, and O(n log k) with a sorted set. Interviewers love this one because it combines the sliding window with the monotonic idea.
