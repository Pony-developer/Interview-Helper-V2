Three one-dimensional DP problems. Each must be **O(n)**.

1. `Stairs(n)`: the number of ways to climb `n` stairs taking 1, 2 or 3 steps at a time; `Stairs(0)` is 1 (do nothing). The starter is the plain recursion: correct, but exponential, so `Stairs(60)` never finishes. The number of ways to reach stair `i` is the sum for `i − 1`, `i − 2` and `i − 3`; three rolling variables are enough.
2. `Rob(houses)`: you can't rob two neighbouring houses. For each house the best total is either the best without it (the previous best) or its money plus the best up to two houses back. Two variables, no array needed. An empty street gives 0.
3. `DecodeWays(digits)`: `A` = 1 … `Z` = 26. `dp[i]` = the ways to decode the first `i` digits; `dp[0] = 1`. Digit `i` can be a letter on its own if it isn't `0`; the last two digits can be one letter if they form 10…26. A string of 80 ones has a Fibonacci number of decodings: use `long`.

## Expected output

```text
1 1 4 7 274 4680045560037375
4 12 5 0 4
2 3 0 1 0 2 4
37889062373143906
```
