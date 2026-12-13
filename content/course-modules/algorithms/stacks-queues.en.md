Stacks and queues restrict **where** you add and remove elements. That restriction is exactly what makes them useful: the order of processing is built into the structure.

## Stack: last in, first out

A stack of plates: you put a plate on top and take from the top.

```csharp
var stack = new Stack<int>();
stack.Push(1); stack.Push(2); stack.Push(3);
Console.WriteLine(stack.Peek());   // 3: look without removing
Console.WriteLine(stack.Pop());    // 3
Console.WriteLine(stack.Pop());    // 2
Console.WriteLine(stack.Count);    // 1
```

`Push`, `Pop` and `Peek` are O(1). Inside, `Stack<T>` is just an array that grows, with the top at the end. `Pop` on an empty stack throws `InvalidOperationException`; check `Count` first.

**Where stacks appear:** the call stack, undo/redo, the browser's back button, matching brackets and tags, evaluating expressions, depth-first search without recursion, "the nearest greater element to the left".

## Queue: first in, first out

A queue at a shop: you join at the back, the front is served first.

```csharp
var queue = new Queue<string>();
queue.Enqueue("a"); queue.Enqueue("b"); queue.Enqueue("c");
Console.WriteLine(queue.Dequeue());   // a
Console.WriteLine(queue.Peek());      // b
```

`Enqueue` and `Dequeue` are O(1). `Queue<T>` is a **circular buffer**: an array with a `head` index and a `count`; the tail wraps around to the start when it reaches the end. That's why it's O(1), while `list.RemoveAt(0)` is O(n).

```text
items: [ e | f | _ | _ | a | b | c | d ]
                         ^head            count = 6, the next Enqueue writes at (head + count) % 8
```

**Where queues appear:** breadth-first search, task and message queues, print spoolers, buffering between a producer and a consumer, rate limiters (timestamps of recent requests).

## Deque: both ends

A **deque** (double-ended queue) adds and removes at both ends in O(1). .NET has no `Deque<T>` class; use `LinkedList<T>` (`AddFirst`, `AddLast`, `RemoveFirst`, `RemoveLast`, `First`, `Last`) or write a circular buffer. A deque can act as a stack, a queue, or both, and it's the key to the sliding-window maximum (the monotonic deque lecture).

## Priority queue

Not FIFO at all: the element with the **smallest priority** comes out first. It's a heap, covered in its own module. .NET 6+ has `PriorityQueue<TElement, TPriority>`; before that, people used `SortedSet` or wrote a heap.

## Building one from another

Interviewers like these because they test understanding, not syntax:

- **A queue from two stacks.** Push into `inbox`. To dequeue, if `outbox` is empty, pour all of `inbox` into it (which reverses the order), then pop from `outbox`. Each element is moved at most once, so it's O(1) amortized.
- **A stack from two queues** (or one): on push, enqueue and then rotate all older elements behind the new one: O(n) push, O(1) pop.
- **A min stack:** keep a second stack with the minimum so far at every level; `Min()` is `mins.Peek()`.

## Thread-safe variants

`ConcurrentQueue<T>`, `ConcurrentStack<T>` and `BlockingCollection<T>` (or `System.Threading.Channels`) are for producer–consumer code across threads. Their `TryDequeue` / `TryPop` methods avoid the check-then-act race of `Count > 0` followed by `Dequeue`.
