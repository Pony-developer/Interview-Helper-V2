Build a binary min-heap on an `int[]` array: children of `i` are at `2i + 1` and `2i + 2`, the parent at `(i − 1) / 2`. `Peek`, the array growth and `IsValid` are ready.

1. `Push(x)`: put `x` at index `Count` (then increase `Count`) and **sift it up**: swap with the parent while the parent is bigger.
2. `Pop()`: remember `items[0]`, move the last element to the root, decrease `Count`, call `SiftDown(0)` and return the remembered minimum.
3. `SiftDown(i)`: find the smallest of `i` and its two children (only children below `Count` exist); if it's a child, swap and continue from there, otherwise stop.
4. In `FromArray`, turn the copied array into a heap in **O(n)**: call `SiftDown` for every index from `Count / 2 − 1` down to 0.

Popping everything returns the values in ascending order: that's heapsort.

## Expected output

```text
peek=1 count=7 valid=True
1 2 3 5 7 8 9
error: heap is empty
valid=True min=-2
-2 1 4 5 6 7 9
100000 pops in order: True
```
