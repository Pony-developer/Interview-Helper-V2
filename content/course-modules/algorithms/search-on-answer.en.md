Binary search over **possible answers**, with a greedy feasibility check.

1. `ShipWithinDays(weights, days)`: packages go in order; each day the ship loads packages until the next one doesn't fit. Find the smallest capacity that delivers everything within `days`. `DaysNeeded(weights, capacity)` is already written. The answer lies between `weights.Max()` and `weights.Sum()`, and a bigger ship never needs more days, so binary search for the first capacity with `DaysNeeded <= days`. The starter tries every capacity one by one.
2. `MinLargestSum(a, k)`: split `a` into `k` contiguous non-empty parts so that the largest part sum is as small as possible, and return that sum. Binary search the answer between `a.Max()` and the total; for a candidate `mid`, greedily count how many parts you need if no part may exceed `mid`. If that's at most `k`, `mid` is feasible. Use `long`: the last test sums 100 000 numbers near a million.

## Expected output

```text
15
6
3
80
18
9
4
14278884735
```
