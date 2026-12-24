The **knapsack** problem: items with weights and values, a bag with a capacity; maximise the value you carry. It's the template for every "choose a subset under a budget" problem: picking features for a sprint within a team's capacity, selecting ads for a budget, loading a truck.

## 0/1 knapsack: each item at most once

State: `dp[i, w]` = the best value using the first i items with total weight at most w. For item i, either skip it or take it:

```text
dp[i, w] = max(dp[i − 1, w],                              // skip
               dp[i − 1, w − weight[i]] + value[i])       // take (if it fits)
```

O(n · W) time. The table only reads the previous row, so one row is enough, if you go through the weights **downwards**:

```csharp
var dp = new int[capacity + 1];
for (int i = 0; i < n; i++)
    for (int w = capacity; w >= weight[i]; w--)
        dp[w] = Math.Max(dp[w], dp[w - weight[i]] + value[i]);
```

Going down, `dp[w − weight[i]]` still holds the value **without** item i. Going up would let item i be added again and again.

## Unbounded knapsack: unlimited copies

Same loop, **upwards**. That's exactly coin change: the coins are items you can reuse.

## Subset sum and its relatives

Drop the values; ask which sums are **reachable**:

```csharp
var reachable = new bool[target + 1];
reachable[0] = true;
foreach (var x in numbers)
    for (int s = target; s >= x; s--)
        reachable[s] |= reachable[s - x];
```

- **Partition into two equal halves:** subset sum to `total / 2` (impossible if the total is odd).
- **Target sum with + and −:** the positive group P and negative group N satisfy `P − N = target` and `P + N = total`, so count subsets summing to `(total + target) / 2`: replace `bool` with a count.
- **Last stone weight II / minimum difference split:** the reachable sum closest to `total / 2`.
- **Ones and zeroes:** a two-dimensional budget (zeros and ones), so a 2D `dp`.

## Why greedy fails here

Taking the best value per kilogram first is optimal for the **fractional** knapsack (you can take half of an item), but not for 0/1: weights `{1, 3, 4, 5}`, values `{1, 4, 5, 7}`, capacity 7. Greedy by ratio takes the 5 kg item (7) and then the 1 kg one (1): 8. The best is 3 + 4 kg: 9.

## Complexity: pseudo-polynomial

O(n · W) is polynomial in the **value** of W, not in its number of digits. With W = 10¹⁸ the table is impossible. The general knapsack problem is NP-hard; the DP works because W is small. For large W but small n (≤ 40), "meet in the middle" splits the items into two halves with 2^(n/2) subsets each.

## Recognising a knapsack

- "choose a subset of items", each with a cost and a gain;
- a **budget** (weight, money, time) as a small integer;
- maximise, minimise, count ways, or "is it possible".
