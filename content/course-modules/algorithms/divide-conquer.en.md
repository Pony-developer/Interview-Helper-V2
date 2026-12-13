**Divide and conquer** solves a problem in three steps:

1. **Divide** it into independent subproblems of the same kind (usually two halves).
2. **Conquer** each subproblem recursively.
3. **Combine** their answers into the answer for the whole.

The difference from plain recursion is that the subproblems **don't overlap**. (When they do, it's dynamic programming.)

## The classic examples

| Algorithm | Divide | Combine | Complexity |
| --- | --- | --- | --- |
| binary search | look at the middle, keep one half | nothing | O(log n) |
| merge sort | split in half | merge two sorted halves | O(n log n) |
| quicksort | partition around a pivot | nothing (already in place) | O(n log n) average |
| quickselect (k-th smallest) | partition, keep one side | nothing | O(n) average |
| counting inversions | split in half | count during the merge | O(n log n) |
| maximum subarray | split in half | best crossing subarray | O(n log n) |
| closest pair of points | split by x | check a narrow strip | O(n log n) |
| Karatsuba multiplication | split the digits | 3 products instead of 4 | O(n^1.58) |

## Counting inversions with merge sort

An **inversion** is a pair `i < j` with `a[i] > a[j]`: how far an array is from sorted. It measures how different two rankings are ("how many pairs of films did two users order differently"). Brute force is O(n²).

The trick: while merging two **sorted** halves, if the right element `a[j]` is taken before the left element `a[i]`, then `a[j]` is smaller than `a[i]` **and every element after it in the left half**, because the left half is sorted. That's `mid − i + 1` inversions counted at once.

```csharp
while (i <= mid && j <= hi)
{
    if (a[i] <= a[j]) buffer[k++] = a[i++];
    else
    {
        count += mid - i + 1;
        buffer[k++] = a[j++];
    }
}
```

Total: inversions inside the left half + inside the right half + across, and the work is the same as merge sort: O(n log n).

## The combine step makes or breaks it

For the maximum subarray, the best subarray is either entirely in the left half, entirely in the right half, or **crosses the middle**. The crossing one is the best suffix of the left half plus the best prefix of the right half, found in O(n). So `T(n) = 2T(n/2) + O(n)` = O(n log n). (Kadane's algorithm does it in O(n), but this is a classic interview follow-up: "can you do it with divide and conquer?")

## Why halves?

Splitting into halves gives log n levels. Splitting off a single element ("the first element + the rest") gives n levels: `T(n) = T(n − 1) + O(n)` = O(n²). That's exactly what happens to quicksort when the pivot is always the smallest element.

## Parallelism

Independent subproblems can run on different cores. .NET's `Parallel.Invoke(() => Sort(left), () => Sort(right))` or tasks make divide and conquer the natural shape of parallel algorithms, with a cutoff: below a few thousand elements, a sequential sort is faster than the overhead of a task.
