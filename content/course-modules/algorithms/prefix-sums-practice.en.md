Two tasks on prefix sums.

1. Finish the class `RangeSums`. The constructor builds `prefix` with `a.Length + 1` elements, where `prefix[i]` is the sum of the first `i` numbers. `Sum(from, to)` returns the sum of `a[from..to]` (both ends included) in **O(1)**. The program asks a million queries over an array of 100 000 numbers, so summing in a loop on every query would be far too slow.
2. `CountSubarrays(a, k)`: how many contiguous, non-empty subarrays add up to exactly `k`? Numbers may be negative, so a sliding window won't work. Walk once, keep the running sum, and count in a `Dictionary<int, int>` how many times each prefix sum has occurred. Start it with `{ 0: 1 }` for the empty prefix.

## Expected output

```text
29 10 9 3
150003000000
2
2
6
```
