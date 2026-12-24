## 1. Top k with a heap of size k

"The k largest" doesn't need sorting. Keep a **min-heap of the k largest seen so far**: push each element; if the heap grows past k, pop the smallest. At the end the heap holds the k largest, and its top is the k-th largest.

```csharp
var heap = new PriorityQueue<int, int>();
foreach (var x in numbers)
{
    heap.Enqueue(x, x);
    if (heap.Count > k) heap.Dequeue();
}
int kthLargest = heap.Peek();
```

O(n log k) time, O(k) memory, and it works on a **stream** you can't store. The direction feels backwards at first: for the k **largest** use a **min**-heap (to throw away the smallest), for the k **smallest** a **max**-heap.

Variants: the k most frequent words (count first, then heap by count), the k closest points to the origin (heap by distance), the k closest values to x in a sorted array (two pointers are even better there).

## 2. k-way merge

Merge k sorted lists (log files from k servers, sorted chunks on disk). Put the **first element of each list** into a min-heap; pop the smallest, output it, and push the next element from the same list.

```text
lists:  [1 4 5]  [1 3 4]  [2 6]
heap:   1(a) 1(b) 2(c)  → pop 1(a), push 4(a) → pop 1(b), push 3(b) → pop 2(c), push 6(c) → …
```

The heap never holds more than k entries: **O(N log k)** for N elements in total. The same idea finds the k-th smallest in a sorted matrix, or the smallest range covering an element from each of k lists.

## 3. Two heaps: the running median

Keep the **smaller half** of the numbers in a **max-heap** and the **larger half** in a **min-heap**, with sizes equal or the max-heap one bigger:

1. Push the new number into the right half (compare with the max-heap's top).
2. Rebalance: if the max-heap is now two bigger, move its top to the min-heap; if the min-heap is bigger, move its top to the max-heap.
3. The median is the max-heap's top (odd count) or the average of both tops (even count).

O(log n) per number, O(1) per median query. The sliding window median adds lazy deletion of numbers that left the window.

## 4. Scheduling: always do the most urgent thing next

- **Meeting rooms:** sort meetings by start; keep a min-heap of end times of rooms in use; if the earliest end ≤ the new start, reuse that room (pop); push the new end. The heap's maximum size is the number of rooms needed.
- **Task scheduler / CPU jobs:** pick the job with the highest priority or the shortest remaining time.
- **Reorganise a string** so no two neighbours are equal: always place the most frequent remaining letter that isn't the previous one.
- **Event simulation:** a heap of future events ordered by time.

## 5. Greedy graph algorithms

Dijkstra's shortest paths and Prim's minimum spanning tree both repeatedly take "the closest node not processed yet": a priority queue by distance. You'll meet them in the graphs modules.

## Before .NET 6

`PriorityQueue` doesn't exist in .NET Framework or Mono, and these practices run on Mono. Options: write a small heap (as in this module), or use `SortedSet<(int priority, int id)>` with a unique id to keep duplicates, taking `Min` and removing it.
