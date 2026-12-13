Write quicksort and its cousin quickselect.

1. `Partition(a, lo, hi)`: the **Lomuto** scheme. The pivot is `a[hi]`. Walk `i` from `lo` to `hi − 1` and keep a `store` index: every element smaller than the pivot is swapped to `store`, and `store` moves on. Finally swap the pivot into `store` and return it. Afterwards everything left of it is smaller and everything right of it is not.
2. `QuickSort(a, lo, hi)`: if the range has fewer than two elements, stop. Otherwise partition and sort both sides.
3. `QuickSelect(a, k)`: the k-th smallest element (k = 0 is the minimum) without sorting everything. Keep a range `lo..hi`, partition it, and if the pivot landed exactly at `k` you're done; otherwise continue only in the side that contains `k`. O(n) on average.

The program checks your quicksort against `Array.Sort` on 200 000 random numbers.

## Expected output

```text
pivot at 3: 3,2,1,4,7,8,9,5,5
-3,-3,0,1,5,7,7,10,22
matches Array.Sort: True
3 7 20
True
```
