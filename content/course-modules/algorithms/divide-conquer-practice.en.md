Two divide-and-conquer algorithms.

1. `CountInversions(a)`: how many pairs `i < j` have `a[i] > a[j]`? The starter checks every pair: O(n²), too slow for the 100 000-element test. Write `SortCount(a, buffer, lo, hi)` as **merge sort** that also counts:
   - if the range has one element or none, return 0;
   - sort-and-count both halves recursively;
   - merge them into `buffer`; whenever you take an element from the **right** half, it's smaller than all `mid − i + 1` elements still waiting in the left half: add that to the count;
   - copy the merged range back into `a`.
2. `MaxSubarray(a, lo, hi)`: the largest sum of a contiguous subarray of `a[lo..hi]`. The answer is the best of: the left half's answer, the right half's answer, and the best subarray **crossing the middle** = the best sum ending at `mid` going left + the best sum starting at `mid + 1` going right.

## Expected output

```text
3
10
0 0
4999950000
1 100000
6
-2
```
