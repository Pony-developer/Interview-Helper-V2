A **heap** answers one question fast: "what is the smallest (or largest) element right now?", while elements keep arriving and leaving. It's the structure behind priority queues, schedulers, Dijkstra's algorithm, "top k" problems and heapsort.

## The heap property

A **binary min-heap** is a complete binary tree where every parent is **≤ its children**. So the minimum is always at the root. Siblings are in no particular order: a heap is *not* sorted.

```text
          1
        /   \
       3     2
      / \   / \
     7   4 9   5
```

## Stored in an array

A complete tree has no gaps, so it fits in an array level by level, with no pointers:

```text
index:  0  1  2  3  4  5  6
value:  1  3  2  7  4  9  5

children of i:  2i + 1 and 2i + 2
parent of i:    (i − 1) / 2
```

## Push: sift up

Put the new element at the end (the next free leaf), then swap it with its parent while it's smaller:

```csharp
items.Add(x);
int i = items.Count - 1;
while (i > 0 && items[(i - 1) / 2] > items[i])
{
    Swap(i, (i - 1) / 2);
    i = (i - 1) / 2;
}
```

At most one swap per level: **O(log n)**.

## Pop: sift down

Take the root (the minimum), move the **last** element to the root, then swap it with its **smaller** child while it's bigger than that child:

```csharp
int top = items[0];
items[0] = items[items.Count - 1];
items.RemoveAt(items.Count - 1);
int i = 0;
while (true)
{
    int l = 2 * i + 1, r = l + 1, smallest = i;
    if (l < items.Count && items[l] < items[smallest]) smallest = l;
    if (r < items.Count && items[r] < items[smallest]) smallest = r;
    if (smallest == i) break;
    Swap(i, smallest);
    i = smallest;
}
```

Also **O(log n)**. `Peek` is O(1).

## Building a heap in O(n)

Pushing n elements one by one costs O(n log n). Faster: copy the array and **sift down every non-leaf node, from the last one back to the root**. Half the nodes are leaves (no work), a quarter sift down at most one level, an eighth at most two… The sum `n/4 · 1 + n/8 · 2 + n/16 · 3 + …` is less than n: **O(n)**.

```csharp
for (int i = n / 2 - 1; i >= 0; i--) SiftDown(i);
```

## Heapsort

Build a max-heap in O(n), then n times: swap the root to the end of the array, shrink the heap by one and sift the new root down. O(n log n), in place, not stable.

## Max-heaps and custom priorities

A max-heap is a min-heap with the comparison reversed. For objects, compare by a key: tasks by deadline, nodes by distance, words by frequency. Pass a `Comparison<T>` to your heap, or use .NET's `PriorityQueue`:

```csharp
var pq = new PriorityQueue<string, int>();     // .NET 6+, a min-heap by priority
pq.Enqueue("write tests", 2);
pq.Enqueue("fix prod bug", 0);
pq.Enqueue("refactor", 5);
Console.WriteLine(pq.Dequeue());               // fix prod bug

var maxPq = new PriorityQueue<string, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));
```

`PriorityQueue` is not stable and can't update a priority in place. The common workaround ("lazy deletion"): push the element again with its new priority, and when you pop an entry that is out of date, skip it. .NET 9 added `Remove(element, …)`, but it scans the whole heap, O(n), so in Dijkstra lazy deletion is still the better choice.

Inside, `PriorityQueue` is a **4-ary** heap: each node has four children, so the tree is half as deep and friendlier to the CPU cache. The costs are the same O(log n).

## Complexity summary

| Operation | Binary heap | Sorted array | `SortedSet` |
| --- | --- | --- | --- |
| peek min | O(1) | O(1) | O(log n) |
| push | O(log n) | O(n) | O(log n) |
| pop min | O(log n) | O(1) from the end | O(log n) |
| build from n items | O(n) | O(n log n) | O(n log n) |
| find or remove any element | O(n) | O(log n) / O(n) | O(log n) |
