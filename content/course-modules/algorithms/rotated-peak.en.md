Binary search on arrays that are **not** fully sorted. Each method must be O(log n): the starter's `IndexOf` and `Min` are O(n).

1. `SearchRotated(a, target)`: `a` was sorted (distinct values) and then rotated, like `[15, 18, 22, 3, 4, 6, 9, 12]`. At every step one half around `mid` is sorted: if `a[lo] <= a[mid]` it's the left one, otherwise the right one. If the target lies within the sorted half's range, search there; otherwise search the other half. Return −1 if it's absent.
2. `MinRotated(a)`: the smallest element. Compare `a[mid]` with `a[hi]`: if `a[mid] > a[hi]`, the minimum is right of `mid`; otherwise it's at `mid` or left of it.
3. `Peak(a)`: the index of an element greater than both its neighbours (outside the array counts as minus infinity). If `a[mid] < a[mid + 1]`, a peak lies to the right; otherwise at `mid` or to the left. Any peak is accepted; the program checks it.

## Expected output

```text
3 0 7 2 -1 -1
0 1 2
3 1 1 7
peak peak peak peak
```
