Coin change, the classic DP, in its two versions. There are unlimited coins of each kind.

1. `MinCoins(coins, amount)`: the fewest coins that add up to `amount`, or −1. The starter is greedy and gets `{1, 3, 4}` → 6 and `{4, 7}` → 8 wrong. Fill `dp[x]` for every `x` from 1 to `amount`: the minimum over all coins `c ≤ x` of `dp[x − c] + 1`, skipping amounts that are impossible. `dp[0] = 0`.
2. `CountWays(coins, amount)`: how many **combinations** add up to `amount` (2+1+1+1 and 1+2+1+1 are the same). `ways[0] = 1`; then for each coin (the **outer** loop) and each amount from that coin up, add `ways[x − c]` to `ways[x]`. Use `long`: there are millions of ways to change 100 dollars.

## Expected output

```text
3 -1 0 2 2
20
4 0 1 1
73682
6794128501
```
