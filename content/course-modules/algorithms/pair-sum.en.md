`CountPairs(numbers, target)` counts the pairs of positions `i < j` where `numbers[i] + numbers[j] == target`.

The starter already gives the right answers on small inputs: it checks every pair. But the last test has 200 000 numbers, so the double loop makes about 2·10¹⁰ comparisons and runs out of time.

Rewrite `CountPairs` to run in **O(n)**:

- walk the array once, from left to right;
- keep a `Dictionary<int, int>`: how many times each number has appeared **to the left** of the current position;
- for the current `x`, every earlier `target - x` makes a pair with it, so add that count;
- then record `x` itself.

Use `long` for the count: the last test has about 20 million pairs, and on other inputs the count would easily overflow `int`.

Mind the duplicates: in `{ 1, 1, 1, 1 }` with target 2 there are 6 pairs (every pair of positions counts).

## Expected output

```text
3
6
0
0
20000000
```
