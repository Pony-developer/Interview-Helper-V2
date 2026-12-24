The three O(n log n) comparison sorts every developer should be able to explain.

## Merge sort

Split in half, sort each half recursively, **merge** the two sorted halves.

```csharp
static void MergeSort(int[] a, int[] buffer, int lo, int hi)
{
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    MergeSort(a, buffer, lo, mid);
    MergeSort(a, buffer, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) buffer[k++] = a[i] <= a[j] ? a[i++] : a[j++];   // <= keeps it stable
    while (i <= mid) buffer[k++] = a[i++];
    while (j <= hi) buffer[k++] = a[j++];
    Array.Copy(buffer, lo, a, lo, hi - lo + 1);
}
```

- Always O(n log n): log n levels, O(n) merging per level.
- **Stable** and predictable, but needs an O(n) buffer.
- Works great on linked lists (merge just relinks nodes, no buffer) and for **external sorting**: sort chunks that fit in memory, write them to disk, then k-way merge the sorted files.

## Quicksort

Pick a **pivot**, **partition** the array so smaller elements are left of it and larger ones right, then sort both sides recursively. The work happens *before* the recursion; there's nothing to combine.

**Lomuto partition** (simple, pivot = last element):

```csharp
static int Partition(int[] a, int lo, int hi)
{
    int pivot = a[hi], store = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) Swap(a, i, store++);   // a[lo..store) < pivot
    Swap(a, store, hi);                           // the pivot goes between the two parts
    return store;
}
```

**Hoare partition** (two pointers moving towards each other) does about three times fewer swaps and is what libraries use.

- Average O(n log n), in place, and very fast in practice thanks to cache-friendly sequential scans.
- **Worst case O(n²)** when the pivot is always the minimum or maximum: sorted input with "last element" pivots. Defences: a **random** pivot, the **median of three** (first, middle, last), or introsort's fallback.
- Many duplicates? A **three-way partition** (`< pivot`, `= pivot`, `> pivot`, Dijkstra's Dutch national flag) avoids degrading.
- Not stable.

## Heapsort

Build a max-heap in the array (O(n)), then repeatedly swap the maximum to the end and restore the heap on the rest (O(log n) each).

- O(n log n) **guaranteed**, O(1) extra memory.
- Not stable, and slower than quicksort in practice (it jumps around memory).
- Its real value: it's the fallback that guarantees O(n log n).

## Introsort: what `Array.Sort` does

.NET's `Array.Sort` and `List<T>.Sort` use **introspective sort**:

1. Quicksort with a median-of-three pivot.
2. If the recursion gets deeper than about 2 log n (a sign of a bad pivot sequence), switch that part to **heapsort**.
3. Partitions of 16 elements or fewer are finished with **insertion sort**.

Result: quicksort's speed, heapsort's worst-case guarantee, insertion sort's low overhead. But it's **not stable**. LINQ's `OrderBy` is stable (it sorts indexes with the original position as a tie-breaker), at the cost of extra memory.

Python and Java (for objects) use **TimSort**: a merge sort that finds already-sorted runs in the data and merges them. Stable, and O(n) on sorted input. (Since version 3.11 Python picks the order of merges by the Powersort rule; the rest is the same.)
