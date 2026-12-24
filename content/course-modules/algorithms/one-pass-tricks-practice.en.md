Four functions from the lecture. The starter shows the tempting versions: too slow, or not really random. `Next(bound)` gives a random number in `0 .. bound − 1`; use it instead of `Random`, so the output is the same on every run.

1. `Majority(a)`: the value that occurs **more than** `a.Length / 2` times, or −1. Use the Boyer–Moore vote (a candidate and a counter), then count the candidate in a second pass, because a majority may not exist.
2. `Shuffle(a)`: the Fisher–Yates shuffle. For `i` from the last index down to 1, swap `a[i]` with `a[j]`, where `j` is random in `0 .. i`. The program shuffles three cards 60 000 times and checks that all 6 orders come up about equally often; the starter fails that check.
3. `Sample(stream, k)`: reservoir sampling. Keep the first `k` elements; for every later one, draw `j = Next(seen)`, where `seen` counts this element too, and if `j < k`, replace `kept[j]`. A stream shorter than `k` is returned whole.
4. `FirstMissingPositive(a)`: the smallest positive integer that isn't in the array, in O(n) time and O(1) extra memory. Swap every value `v` from `1..n` to index `v − 1`; then the first index `i` with `a[i] != i + 1` gives the answer, or `n + 1` if all are in place. Don't swap when the target already holds the same value, or duplicates will loop forever.

## Expected output

```text
3 -1 2 -1 -1
7
shuffle: orders=6 fair=True
sample: fair=True short stream=2
2 3 1 2 1
10001
```
