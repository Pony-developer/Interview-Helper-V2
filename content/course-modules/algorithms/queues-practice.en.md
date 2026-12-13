Two ways to build a FIFO queue.

1. `RingQueue`: a fixed-size queue on an array that wraps around, which is how `Queue<T>` works inside. `head` is the index of the first element and `count` how many there are, so the next free slot is `(head + count) % items.Length`.
   - `Enqueue(x)`: return `false` when full; otherwise write `x` into the next free slot.
   - `Dequeue()`: throw `InvalidOperationException("queue is empty")` when empty; otherwise take `items[head]` and move `head` forward, wrapping around with `%`.
2. `TwoStackQueue`: a queue from two stacks. `Enqueue` pushes onto `inbox`. The starter's `Dequeue` pours everything into `outbox` and back on **every** call: O(n) each time. Fix it: pour `inbox` into `outbox` only when `outbox` is empty, and pop from `outbox`. Every element is then moved at most once, so `Moves` for 100 000 elements stays below 100 000.

## Expected output

```text
True True True False
1 2
True True False count=3
3,5,6
error: queue is empty
1 2 3 4
555527778 moves=88572
```
