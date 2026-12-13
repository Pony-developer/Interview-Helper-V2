One-dimensional DP: the state is a single index or amount. Learn these shapes; most "medium" interview DP problems are one of them.

## Fibonacci-like: count the ways

`dp[i] = dp[i − 1] + dp[i − 2] (+ dp[i − 3] …)`: climbing stairs, decode ways, tiling a 2×n board with dominoes. Usually O(1) memory with a few rolling variables. Large counts overflow `long` quickly; problems then ask for the answer modulo 10⁹ + 7.

## Take it or leave it

`dp[i] = max(dp[i − 1], dp[i − 2] + value[i])`: house robber, maximum sum of non-adjacent elements, deleting numbers to earn points (group equal values first). For houses in a **circle**, run it twice: without the first house and without the last.

## Unbounded choices from a set: coin change

```csharp
// the fewest coins for every amount up to the target
var dp = new int[amount + 1];
for (int x = 1; x <= amount; x++)
{
    dp[x] = int.MaxValue;
    foreach (var c in coins)
        if (c <= x && dp[x - c] != int.MaxValue) dp[x] = Math.Min(dp[x], dp[x - c] + 1);
}
```

Counting **combinations** (order doesn't matter):

```csharp
var ways = new long[amount + 1];
ways[0] = 1;
foreach (var c in coins)             // coins OUTSIDE
    for (int x = c; x <= amount; x++)
        ways[x] += ways[x - c];
```

Swap the loops (amounts outside) and you count **sequences** (1+2 and 2+1 separately): "combination sum IV". The order of the loops *is* the meaning. Perfect squares ("the fewest squares that sum to n") and word break are the same shape.

## Word break

Can a string be split into dictionary words? `dp[i]` = "the first i characters can be split". `dp[i]` is true if some `j < i` has `dp[j]` true and `s[j..i)` in the dictionary. O(n²) substring checks (or O(n · maxWordLength)).

## Best ending here: Kadane and friends

`best[i]` = the best answer for a subarray **ending at i**: `best[i] = max(a[i], best[i − 1] + a[i])` (maximum subarray). The answer is the maximum over all i. Maximum **product** subarray keeps both the max and the min ending here, because a negative number turns the minimum into the maximum.

## Longest increasing subsequence

`len[i]` = the longest increasing subsequence ending at i = `1 + max(len[j])` over `j < i` with `a[j] < a[i]`. O(n²). The O(n log n) version keeps `tails[k]`, the smallest tail of any increasing subsequence of length k + 1, and binary-searches where each number goes. Related: the longest chain of pairs, Russian-doll envelopes (sort by width, then LIS on heights), the number of LIS.

## Stock trading as a state machine

"Buy and sell with a cooldown / a fee / at most k transactions": the state is (day, holding a share or not, transactions used). Each day, transitions between "holding" and "not holding" with their costs. Draw the states as a small diagram first, then write one variable per state.

## Checklist when your DP is wrong

- Is the meaning of `dp[i]` exactly what the transition assumes?
- Are base cases correct for 0 and 1?
- Is the order right (no state reads one not computed yet)?
- "Impossible" values: `int.MaxValue + 1` overflows; check before adding.
- Is the answer `dp[n]` or a max over all i?
