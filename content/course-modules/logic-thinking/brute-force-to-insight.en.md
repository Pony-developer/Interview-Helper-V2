## Start with the stupid solution

"Try everything" is a respectable first step. It proves that you've understood the problem, it's nearly always correct, and it serves as the judge for something faster. The next step is a single question:

> **What does it do more than once, or what does it look at that can't matter?**

## An example in three steps

> The largest profit from one purchase and one later sale. prices = [7, 1, 5, 3, 6, 4] → 5 (buy at 1, sell at 6).

**Brute force:** all pairs i < j. n²/2 pairs.

```js
for (let i = 0; i < p.length; i++)
  for (let j = i + 1; j < p.length; j++) best = Math.max(best, p[j] - p[i]);
```

**What's repeated?** Fix the day of sale j. The inner loop looks for the best purchase before j, that is, the *smallest price so far*. For j + 1 it starts from the beginning, although only one new price has been added.

**Remember it:**

```js
let min = Infinity, best = 0;
for (const x of p) {
  best = Math.max(best, x - min);
  min = Math.min(min, x);
}
```

From n² to n, with one variable. The invariant: `min` is the smallest price so far, `best` the best profit so far.

## The tools, by the waste they remove

| Waste | Tool | Gain |
|---|---|---|
| searching for the same thing again | set, map | n → 1 per search |
| adding up overlapping ranges | prefix sums | n → 1 per range |
| starting over at each position | sliding window, running minimum | n² → n |
| solving the same subproblem | memory (dynamic programming) | often exponential → polynomial |
| looking where the answer can't be | sorting + binary search, two pointers | n → log n |
| looking at every pair | sort first, then only neighbours | n² → n log n |

## Throwing away candidates

Two pointers on a sorted list:

> Find two numbers with the sum 10 in [1, 3, 4, 5, 7, 11].

1 + 11 = 12 is too large. Here's the thought: 11 is too large even with the **smallest** number. So it doesn't fit with any. Out with it, together with all its pairs, in one step. 1 + 7 = 8 is too small: 1 is too small even with the largest one left. Out. 3 + 7 = 10. Found.

Each comparison eliminates a whole number and not only a pair. That argument ("*this candidate can't be part of any better solution*") is the heart of most fast algorithms. When you use two pointers without being able to say why moving a pointer loses nothing, you're guessing.

## How big is the input?

The size tells you how clever you have to be. A computer does roughly 10⁸ simple steps per second.

| n up to | Affordable | Typical approach |
|---|---|---|
| 10 | n! | all orders |
| 20 | 2ⁿ | all subsets |
| 500 | n³ | three loops |
| 5,000 | n² | all pairs |
| 10⁶ | n log n | sorting |
| 10⁸ | n | one pass |
| more | log n, 1 | binary search, a formula |

It works in reverse, too. If the task says "n ≤ 20", its author expects subsets. If it says 10⁵, there's a solution in n log n, so stop polishing the double loop.

And in daily work: if n is 50 and will stay so, the double loop is the right solution. It's shorter, and it takes 25 microseconds.

## Time against memory

Most speed-ups on this page buy time with memory: a set, a table, a cache. That's usually a good deal, but it's a deal. The set has to fit, the cache must be cleared at the right time, the index slows down writing.

## Order of work

1. Write the brute force, or at least say it aloud. State its cost.
2. Find the waste.
3. Choose the tool that removes it.
4. State the new cost **and the reason why nothing is lost.**
5. Compare both on small random inputs (you built the tool in module 7).

## Summary

- Brute force first; then ask what's repeated or irrelevant.
- Remember what the past has to offer in one variable, a map or a table.
- A fast algorithm discards candidates in groups, with a reason.
- The size of the input tells you which cost you can afford.
