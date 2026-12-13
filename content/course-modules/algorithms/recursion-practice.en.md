Four small recursive functions. Use recursion in each (no LINQ tricks).

1. `Power(x, n)`: compute `xⁿ` in **O(log n)** multiplications. The starter loops n times; the program counts calls, so it can tell. Compute `half = Power(x, n / 2)` **once**, then return `half * half`, times `x` if `n` is odd.
2. `DigitalRoot(n)`: add up the digits; if the sum has more than one digit, do it again. Base case: `n < 10`.
3. `Hanoi(n, from, to, via)`: print every move as `disk <n>: <from> -> <to>` and return the number of moves. Move `n − 1` disks out of the way, move disk `n`, move the `n − 1` disks back on top.
4. `DepthSum(items, depth)`: every item is an `int` or a `List<object>` of items. Return the sum of all integers, each multiplied by how deep it is (the top level is 1). In `[1, [4, [6]], 2]` that's `1·1 + 4·2 + 6·3 + 2·1 = 29`. Use `item as List<object>` to tell them apart.

## Expected output

```text
1024 1594323 1 4611686018427387904
calls: 18
2 0 2 9
disk 1: A -> C
disk 2: A -> B
disk 1: C -> B
disk 3: A -> C
disk 1: B -> A
disk 2: B -> C
disk 1: A -> C
7 moves
0 moves
29
10
```
