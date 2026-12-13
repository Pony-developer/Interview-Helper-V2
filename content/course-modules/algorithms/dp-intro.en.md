**Dynamic programming** (DP) is recursion that remembers. If a problem can be split into subproblems, and the **same subproblems come up again and again**, solve each one once, store the answer, and reuse it. Exponential brute force often becomes polynomial.

## Seeing the overlap

How many ways are there to climb n stairs, 1 or 2 steps at a time? The last step was either 1 (from stair n − 1) or 2 (from n − 2):

```csharp
static long Ways(int n) => n <= 1 ? 1 : Ways(n - 1) + Ways(n - 2);
```

```text
                 Ways(5)
              /          \
         Ways(4)          Ways(3)
        /      \          /     \
    Ways(3)  Ways(2)  Ways(2)  Ways(1)
    /    \
 Ways(2) Ways(1)                        Ways(3) twice, Ways(2) three times…
```

The tree has about 1.6ⁿ nodes but only **n distinct** subproblems. Ways(50) takes minutes; there are only 51 different answers to compute.

## Fix 1: memoization (top-down)

Keep the recursion, add a cache:

```csharp
static long[] memo = new long[100];
static long Ways(int n)
{
    if (n <= 1) return 1;
    if (memo[n] != 0) return memo[n];
    return memo[n] = Ways(n - 1) + Ways(n - 2);
}
```

Each n is computed once: **O(n)**. You write the natural recursion and only compute the states you actually reach. Downsides: recursion depth (stack overflow for n in the hundreds of thousands) and call overhead.

## Fix 2: tabulation (bottom-up)

Fill a table from the smallest subproblems upward, so every answer you need is already there:

```csharp
var dp = new long[n + 1];
dp[0] = dp[1] = 1;
for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
```

No recursion, easy to see the complexity, and often you can **shrink the memory**: here each value needs only the previous two, so two variables are enough.

```csharp
long a = 1, b = 1;
for (int i = 2; i <= n; i++) { long c = a + b; a = b; b = c; }
```

## The two ingredients

1. **Optimal substructure:** the answer for a problem can be built from the answers of smaller problems ("the cheapest path to here = the cheapest path to a neighbour + one step").
2. **Overlapping subproblems:** the same smaller problems are needed many times. Without overlap (merge sort's halves are all different), it's divide and conquer, and caching doesn't help.

## DP vs greedy vs backtracking

| Approach | Explores | Correct when | Typical cost |
| --- | --- | --- | --- |
| greedy | one choice per step | a proof says the local choice is safe | O(n log n) |
| backtracking | every combination | always | exponential |
| dynamic programming | every *state* once | the problem has optimal substructure | states × transitions |

DP is backtracking where you notice that different paths lead to the **same state**, and merge them.
