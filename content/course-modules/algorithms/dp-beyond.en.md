Beyond prefixes and grids, DP states can be ranges, tree nodes, subsets or digits. You rarely need to code these from scratch in an interview, but recognising them is valuable.

## DP on trees

The state is a node, computed **after its children** (post-order). Often each node returns a small tuple:

- **House robber III** (houses form a tree, no parent with child): return `(best if robbed, best if not)`. Robbed: the node's value + both children *not* robbed. Not robbed: each child's better option.
- **Binary tree maximum path sum:** each node returns the best path going **down** from it (ignoring negative branches), and updates a global best with `value + left + right`, the path that bends here.
- **Minimum cameras / vertex cover:** states like "covered", "has a camera", "not covered".
- **Diameter, longest path with the same values:** the same "return one thing, update another" trick.

## Interval DP

The state is a range `[i, j]`, computed from **shorter** ranges, so iterate by length:

```csharp
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++)
    {
        int j = i + len - 1;
        dp[i, j] = int.MaxValue;                        // not computed yet; dp[i, i] stays 0
        for (int k = i; k < j; k++)                     // where to split
            dp[i, j] = Math.Min(dp[i, j], dp[i, k] + dp[k + 1, j] + Cost(i, k, j));
    }
```

O(n³). Examples: matrix chain multiplication, burst balloons, the minimum cost to merge stones, the longest palindromic subsequence, optimal binary search trees.

## Bitmask DP

When n ≤ 20, a **subset** fits in an `int`: bit i means "item i is in". `dp[mask]` or `dp[mask, last]`:

- **Travelling salesman:** `dp[mask, v]` = the shortest path that visits exactly the cities in `mask` and ends at v. O(2ⁿ · n²) instead of n!.
- **Assign n jobs to n workers:** `dp[mask]` = the best cost when the jobs in `mask` are assigned to the first `popcount(mask)` workers.
- **Partition into k equal subsets**, the shortest path visiting all nodes, minimum incompatibility.

## State machines

When the "state" includes a mode, write one DP array per mode: holding / not holding a stock, in cooldown, the number of transactions left. Draw the modes and transitions as a diagram first.

## Digit DP

"How many numbers from 1 to N have property X" (no two equal neighbouring digits, digit sum = k…): go through the digits of N from the left with states `(position, still tight to N's prefix, property-specific state)`. Turns a 10¹⁸ loop into a few thousand states.

## Probability and expectation

DP over states with probabilities: "the probability a knight stays on the board after k moves", "the expected number of rolls". The transitions multiply by probabilities instead of adding counts.

## A final word on interviews

Interviewers care more about **how you get to the recurrence** than about the code: define the state in words, explain the transition with the "last decision", state the base cases and the complexity, then code. Starting from the brute-force recursion and adding memoization is a perfectly good path, and often the expected one.
