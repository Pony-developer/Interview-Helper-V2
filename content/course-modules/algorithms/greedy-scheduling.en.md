Two greedy problems that work, and one that shows where greedy fails.

1. `LeastSlots(tasks, n)`: tasks are letters `A`–`Z`; between two runs of the same task there must be at least `n` other slots (other tasks or idle). The most frequent task decides the length: with `max` runs of it, there are `max − 1` full blocks of `n + 1` slots, plus a last row holding every task that also occurs `max` times. If there are enough other tasks to fill all gaps, the answer is just the number of tasks. So: `Math.Max(tasks.Length, (max − 1) * (n + 1) + tasksWithMax)`.
2. `HappyChildren(children, cookies)`: sort both; go through the cookies from the smallest and give each to the least greedy unhappy child it satisfies. Count the happy children.
3. `GreedyChange(coins, amount)`: always take the largest coin that fits, as many times as it fits; return the list of coins, or `null` if some amount is left over. The program shows that this is optimal for euro coins, not optimal for `{1, 3, 4}`, and stuck for `{4, 7}`: that's a job for dynamic programming.

## Expected output

```text
8
6
16
5
1 2 2
50+20+10+5+2+1 (6 coins)
4+1+1 (3 coins; 3+3 would be 2)
stuck (4+4 exists)
```
