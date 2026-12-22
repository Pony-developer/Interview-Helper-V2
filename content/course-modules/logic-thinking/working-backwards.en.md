## Simplify, then restore

When a problem is too hard, solve a different one that's easier, and ask what the difference costs. Four ways to get an easier one:

**Special cases.** What if n = 1? 2? 3? What if all elements are equal, the graph is a line, the text has one word?

**Drop a condition.** Largest sum of three neighbouring elements → of any elements. Schedule with priorities → without.

**Fix something.** If I knew the largest element of the answer, would the rest be easy? Then try all candidates for it. This trick ("*fix one, solve the rest*") turns many three-part problems into two-part ones.

**Go to extremes.** What if there are a million items? What if the capacity is 1, or infinite? Extremes show what really matters.

> **Trapped rain.** Given heights of columns, how much water stays between them? Looks confusing. Fix one position: how much water stands above column i? As much as the lower of the two highest walls to its left and right allows: min(maxLeft, maxRight) − height. Done: the rest is a sum.

## Backwards from the goal

Forwards, there are many possible steps. Backwards, there are often only a few.

> You have a 3-litre and a 5-litre jug. Measure exactly 4 litres.

Backwards: 4 litres can only be in the big jug. How could they get there? Full (5) minus 1: so the small one must have room for exactly 1, which means that it holds 2. How do I get 2 litres? 5 − 3. And now forwards:

1. fill the 5; pour into the 3 → 2 remain in the big one;
2. empty the small one, pour the 2 into it;
3. fill the 5; pour into the small one until it's full (1 litre) → **4 remain**.

> A number was doubled, then 6 was added, then the result was halved. We have 10. What was the number?

Undo in reverse order: 10 · 2 = 20, − 6 = 14, / 2 = 7. The inverse of "first socks, then shoes" is "first shoes off, then socks": *the last step is undone first*. Every undo function, every rollback of a migration and every closing of resources follows this rule.

Working backwards also helps with bugs: start from the wrong output and ask what *could* have produced it.

And with plans: "it has to be live on Friday. Then the review must be finished on Wednesday. Then…"

## Meet in the middle

Go forwards from the start and backwards from the goal, and see where they meet. For people it means: what can I get from what I have, what would give me what I want? For programs it's a real gain: with 10 choices per step, a path of 6 steps means 10⁶ = 1,000,000 possibilities from one side, but 2 · 10³ = 2,000 from both.

## Look for symmetry and invariants

- **Symmetry**: "Left" and "right", "me" and "the opponent" can be swapped. So half of the cases are enough.

> Two players take turns putting equal coins on a round table; coins mustn't overlap. Whoever can't move loses. How does the first player always win?

Put the first coin exactly in the centre. From then on answer each move with the point-symmetric one. If the opponent found room, the mirrored place is free as well.

- **Parity**: something changes between even and odd at each step.

> A knight stands in the corner a1. Can it visit all 64 squares exactly once and end in the opposite corner h8? Each move changes the colour of the square. After 63 moves (an odd number) it stands on the other colour. But a1 and h8 have the same colour. Impossible.

Hours of searching, replaced by one line. When a puzzle or a program seems to have no solution, ask what every allowed step preserves.

## Reformulate

The same problem can be easy or hard, depending on how it's written down.

> Two players take turns naming numbers from 1 to 9, without repetition. Whoever first has three numbers that sum to 15 wins.

Hard to play in your head. Now write the numbers into a magic square:

| | | |
|---|---|---|
| 2 | 7 | 6 |
| 9 | 5 | 1 |
| 4 | 3 | 8 |

All rows, columns and diagonals sum to 15. The game is noughts and crosses.

Good representations make the important thing visible: a timeline for intervals, a graph for "is connected with", a grid for pairs, bits for subsets, sorting for "neighbours".

## Summary

- Solve a simpler problem first: small, without a condition, with one thing fixed.
- Backwards there are fewer ways; undo in reverse order.
- Look for symmetry, parity and other things that no step changes.
- If it's hard, write it down differently.
