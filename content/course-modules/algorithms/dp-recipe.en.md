Most DP problems fall to the same five steps. Say them out loud in an interview: it shows a method, not memorised code.

## 1. Define the state

What does `dp[i]` (or `dp[i][j]`) **mean**, in one sentence? This is the hard part, and everything else follows from it.

- "`dp[i]` = the number of ways to decode the first i digits."
- "`dp[x]` = the fewest coins that make amount x."
- "`dp[i][j]` = the length of the longest common subsequence of the first i letters of a and the first j letters of b."

If you can't say it in one sentence, the state is probably wrong. A useful trick: "the answer **for a prefix** of the input" or "the answer **ending at** position i".

## 2. Find the transition

How does a state depend on smaller ones? Think about **the last decision**:

- Decoding: the last letter used either one digit or two → `dp[i] = dp[i−1] (if valid) + dp[i−2] (if valid)`.
- Coins: the last coin was some c → `dp[x] = 1 + min over c of dp[x − c]`.
- Robbing houses: the last house is robbed or not → `dp[i] = max(dp[i−1], dp[i−2] + a[i])`.

## 3. Base cases

The smallest states, answered directly: `dp[0] = 1` (one way to decode nothing: the empty decoding), `dp[0] = 0` coins for amount 0. Off-by-one errors live here; an extra leading row or column (the "empty prefix") usually removes special cases.

## 4. Order of computation

Bottom-up, make sure every state is computed **after** the states it depends on. For `dp[i]` depending on smaller i: a loop upwards. For 2D tables: row by row. Top-down with memoization, the recursion takes care of the order.

## 5. The answer and the cost

Where is the final answer: `dp[n]`, the maximum over all `dp[i]`, `dp[n][m]`? The cost is **(number of states) × (work per transition)**: coin change has `amount` states × `coins` transitions = O(amount · coins).

Then look for **space savings**: if a row only depends on the previous row, keep two rows (or one, carefully).

## Worked example: decode ways

"12" can be "AB" (1, 2) or "L" (12): 2 ways. "226": BZ, VF, BBF: 3 ways. "06": 0 ways (a letter can't start with 0).

1. **State:** `dp[i]` = the number of ways to decode the first i digits.
2. **Transition:** if digit i is not `0`, it can be a letter by itself: add `dp[i − 1]`. If the last two digits form 10..26, they can be a letter: add `dp[i − 2]`.
3. **Base:** `dp[0] = 1`.
4. **Order:** i from 1 to n.
5. **Answer:** `dp[n]`; O(n) time, O(1) memory with two variables.

## Rebuilding the solution, not just its value

Interviewers often follow up with "and which coins?" / "print the subsequence". Store **the choice** made in each state (`prev[i]`, `choice[x]`), or walk back through the table checking which transition produced each value.
