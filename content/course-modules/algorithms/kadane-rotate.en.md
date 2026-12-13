Two in-place array classics.

1. `MaxSubarray(a)`: the largest sum of a non-empty contiguous subarray (**Kadane's algorithm**). Walk once and keep `endingHere`, the best sum of a subarray that ends at the current position: it's either the current number alone or the current number added to the previous `endingHere`. The answer is the largest `endingHere` seen. If all numbers are negative, the answer is the largest of them.
2. `Rotate(a, k)`: rotate the array `k` steps to the right, in place, with O(1) extra memory. `{1,2,3,4,5,6,7}` rotated by 3 is `{5,6,7,1,2,3,4}`. The trick: reverse the whole array, then reverse the first `k` elements, then the rest. `k` can be larger than the length (take `k % length`), and the array can be empty. The helper `Reverse(a, from, to)` is already written.

## Expected output

```text
6
-1
23
5,6,7,1,2,3,4
3,1,2
0
```
