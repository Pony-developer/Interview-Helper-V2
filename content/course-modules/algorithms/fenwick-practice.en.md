Implement a **Fenwick tree** (binary indexed tree) and use it for counting. Positions are 0-based outside the class; inside, `tree` is 1-based, so position `i` lives at `i + 1`.

1. `Add(index, delta)`: starting at `i = index + 1`, add `delta` to `tree[i]` and move to `i += i & -i` while `i` is inside the array.
2. `PrefixSum(index)`: the sum of positions `0..index`: starting at `i = index + 1`, add `tree[i]` and move to `i -= i & -i` until `i` is 0. `RangeSum` is ready.
3. `SmallerToTheRight(a, max)`: for each element, how many elements to its right are **smaller**. Walk the array from the right with a Fenwick tree indexed by **value**: the answer for `a[i]` is the number of values `< a[i]` seen so far (`PrefixSum(a[i] − 1)`, or 0 when `a[i]` is 0); then record `a[i]` with `Add(a[i], 1)`.

## Expected output

```text
5 24 37 26
17 28
2 1 1 0
0 0 0
11250450000
```
