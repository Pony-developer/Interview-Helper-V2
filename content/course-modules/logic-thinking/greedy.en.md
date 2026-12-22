## Take the best now

A **greedy** algorithm makes the choice that looks best at the moment and never takes it back. It's simple and fast, and often **wrong**.

> Pay 6 with coins of 1, 3 and 4, using as few as possible.

Greedy takes the largest: 4 + 1 + 1, three coins. Best: 3 + 3, two coins. With the coins 1, 2, 5, 10, 20, 50 greedy is right; with 1, 3, 4 it isn't. The rule sounds equally convincing in both cases. That's the danger: greedy ideas always sound good.

So with greedy you have a duty: **find a counterexample or find a proof.**

## An example that works

> Rooms are expensive: you have one. Meetings: [start, end). Accept as many as possible that don't overlap.

Ideas:

| Rule | Counterexample |
|---|---|
| take the one that starts first | [0, 10), [1, 2), [3, 4): takes one, not two |
| take the shortest | [1, 5), [4, 6), [5, 9): takes one, not two |
| take the one with the fewest conflicts | also fails, with a larger example |
| **take the one that ends first** | none found… |

Three plausible rules fell quickly. The fourth survived. That's no proof yet.

## The exchange argument

*Claim: there's a best solution that contains the meeting m that ends first.*

Take any best solution S. Let f be its first meeting. m ends no later than f. **Exchange** f for m: m doesn't conflict with the rest of S, because the rest starts only after f has ended, and m ends even earlier. The number of meetings is the same, so the new solution is also a best one, and it contains m. ∎

After choosing m, remove everything that overlaps with it. What's left is the same problem, only smaller, and the argument applies again (induction!).

This is the pattern of nearly every greedy proof:

1. Take an arbitrary best solution.
2. If it doesn't contain the greedy choice, exchange something for it.
3. Show that it doesn't get worse and stays allowed.

When the exchange fails, look at *why*. That usually gives the counterexample. With coins: replace 3 + 3 by 4 + something? What's left is 2, and that needs two coins. It got worse.

## Greedy that has a proof

- **Dijkstra**: take the nearest node not yet finished. Its distance is final, because any detour through more distant nodes is longer. Needs weights ≥ 0. With a negative edge the exchange argument collapses, and so does the algorithm.
- **Huffman codes**: join the two rarest symbols.
- **Minimum spanning tree**: take the cheapest edge that doesn't close a cycle.
- **Fractional knapsack**: fill by value per kilo. (If things can't be cut, greedy fails, and you need dynamic programming.)

## Good enough

Sometimes the best solution is too expensive to compute, and a greedy one is *provably close*. Example: distribute jobs to machines by always giving the next job to the machine with the least load. The result is never more than twice as long as the best possible. In practice that may be all you need. The difference between "we know it's at most twice the optimum" and "it seemed fine" is one page of reasoning.

## Greedy outside algorithms

People plan greedily as well: the most urgent ticket first, always. Each choice is reasonable, and the important thing never gets its turn. Hill climbing has the same flaw: you go upwards until every step leads down, and you're on a small hill next to the mountain. This is a **local optimum**. The cures: look further ahead, start from several places, sometimes accept a step down.

## Summary

- Greedy = best choice now, never revised. Sounds right even when it isn't.
- Attack it with small examples first.
- Prove it by exchange: any best solution can be changed so that it contains the greedy choice.
- If neither works, use dynamic programming, or say honestly that it's an approximation.
