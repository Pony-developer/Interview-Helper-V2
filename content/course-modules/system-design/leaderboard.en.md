Build the leaderboard of a game. `createLeaderboard()` returns:

- `addScore(player, delta)`: add `delta` (may be negative) to the player's score; new players start at 0.
- `top(n)`: the first `n` entries as `<rank>. <player> <score>`.
- `rank(player)`: `<player>: rank <r> of <total>, score <s>`, or `<player>: not ranked` for an unknown player.
- `around(player, k)`: the entries from `k` places above to `k` places below the player (fewer at the edges), as `<player> <score>`.

Order: score descending, then player name ascending. Ranks use **standard competition ranking**: players with equal scores share a rank, and the next rank skips accordingly (`1, 2, 2, 2, 5`).

In production this is a Redis sorted set (`ZINCRBY`, `ZREVRANK`, `ZREVRANGE`); here a sort is enough.

## Expected output

```text
top 4:
  1. eve 300
  2. ann 250
  2. bob 250
  2. cid 250
eve: rank 1 of 6, score 300
fay: rank 2 of 6, score 250
dan: rank 6 of 6, score 50
zed: not ranked
around cid: bob 250, cid 250, fay 250
around eve: eve 300, ann 250, bob 250
```
