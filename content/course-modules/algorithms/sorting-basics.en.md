Sorting is the most studied problem in computer science, and a **preprocessing step** for countless others: binary search, two pointers, removing duplicates, merging intervals, greedy algorithms. In interviews you rarely write a sort from scratch, but you must know how the main ones work and what they cost.

## Properties that matter

- **Time** in the best, average and worst case.
- **Extra memory:** *in place* means O(1) (or O(log n) for recursion).
- **Stability:** equal keys keep their original order. Matters when you sort by several keys one after another ("sort by name, then stable-sort by department" gives departments with names in order inside).
- **Adaptivity:** faster on almost sorted data.
- **Comparison-based or not:** comparison sorts work for anything you can compare; counting and radix sorts need small integer keys.

## The lower bound

Any sort that only **compares** elements needs Ω(n log n) comparisons in the worst case: there are n! possible orderings, each comparison halves the possibilities at best, and log₂(n!) ≈ n log₂ n. So merge sort and heapsort are optimal among comparison sorts. Counting and radix sort escape the bound because they don't compare; they look at the digits.

## Bubble sort

Repeatedly swap neighbours that are out of order; after pass k, the k largest are in place. O(n²), stable, in place. With an "any swaps?" flag it stops early on sorted input. It's only good for explaining what not to do.

## Selection sort

Find the minimum of the unsorted part and swap it to the front.

```csharp
for (int i = 0; i < a.Length - 1; i++)
{
    int min = i;
    for (int j = i + 1; j < a.Length; j++) if (a[j] < a[min]) min = j;
    (a[i], a[min]) = (a[min], a[i]);
}
```

Always O(n²) comparisons, but only **n − 1 swaps**: useful when writes are expensive (flash memory). Not stable: the swap can jump an element over an equal one.

## Insertion sort

Take the next element and slide it left into its place among the already-sorted prefix, like sorting cards in your hand.

```csharp
for (int i = 1; i < a.Length; i++)
{
    int x = a[i], j = i - 1;
    while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }   // shift bigger ones right
    a[j + 1] = x;
}
```

- O(n²) in the worst case (reversed input), but O(n + d) where d is the number of **inversions**: almost sorted data is nearly linear.
- Stable (`>` not `>=`), in place, very low overhead.

That's why real libraries (including .NET's introsort and Python's TimSort) switch to insertion sort for small pieces of 16–32 elements.

## Summary

| Sort | Best | Average | Worst | Memory | Stable |
| --- | --- | --- | --- | --- | --- |
| bubble | O(n) | O(n²) | O(n²) | O(1) | yes |
| selection | O(n²) | O(n²) | O(n²) | O(1) | no |
| insertion | O(n) | O(n²) | O(n²) | O(1) | yes |
| merge | O(n log n) | O(n log n) | O(n log n) | O(n) | yes |
| quick | O(n log n) | O(n log n) | O(n²) | O(log n) | no |
| heap | O(n log n) | O(n log n) | O(n log n) | O(1) | no |
| counting | O(n + k) | O(n + k) | O(n + k) | O(n + k) | yes |
| radix (d digits) | O(d(n + b)) | O(d(n + b)) | O(d(n + b)) | O(n + b) | yes |
| TimSort | O(n) | O(n log n) | O(n log n) | O(n) | yes |
