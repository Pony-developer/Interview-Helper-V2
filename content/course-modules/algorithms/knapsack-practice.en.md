Three members of the knapsack family, each with a one-dimensional table.

1. `Knapsack(weights, values, capacity)`: the 0/1 knapsack. `dp[w]` = the best value with total weight at most `w`. For every item, go through `w` from `capacity` **down** to its weight: `dp[w] = max(dp[w], dp[w − weight] + value)`. The starter picks greedily by value per weight, which isn't optimal.
2. `CanPartition(numbers)`: can the numbers be split into two groups with equal sums? If the total is odd, no. Otherwise a boolean subset-sum table up to `total / 2`, filled downwards for each number.
3. `TargetSum(numbers, target)`: put `+` or `−` before every number; in how many ways is the total `target`? The `+` numbers must sum to `P = (total + target) / 2`; if `|target| > total` or `total + target` is odd, the answer is 0. Count the subsets with sum `P` (`ways[0] = 1`; for each number, `ways[s] += ways[s − x]` going down). Note that zeros double the count: `+0` and `−0` are different choices.

## Expected output

```text
9
220 0 0
2639
True False True False
5 1 0 4
```
