Five small problems solved with bits, each O(1) extra memory.

1. `SingleNumber(a)`: every number appears twice except one. XOR them all: pairs cancel out (`x ^ x = 0`).
2. `PopCount(x)`: count the 1 bits. Repeat `x &= x − 1` (it clears the lowest set bit) until `x` is 0, counting the steps.
3. `IsPowerOfTwo(x)`: `x > 0` and `x & (x − 1)` is 0. The starter uses `Math.Log`, which breaks for big numbers and isn't exact.
4. `Missing(a)`: `a` holds the numbers `0..n` with one missing (so `a.Length` is `n`). XOR together `n`, every index `i` and every value `a[i]`: everything that appears twice cancels, the missing number stays.
5. `Subsets(items)`: count `mask` from 0 to `2ⁿ − 1`; item `i` belongs to the subset when bit `i` of the mask is set. Join the chosen characters into a string.

## Expected output

```text
4 7 -3
0 3 1 32
True True False False False True
2 2 8 0
{} {a} {b} {ab} {c} {ac} {bc} {abc}
```
