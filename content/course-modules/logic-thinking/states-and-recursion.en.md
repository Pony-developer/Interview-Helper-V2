## Which question do I need answered?

Dynamic programming has a reputation for being difficult. In fact it's a way of thinking in two sentences:

1. Say **precisely** what a smaller version of the question looks like (the *state*).
2. Say how the answer follows from answers to smaller versions, by looking at **the last decision** (the *transition*).

Then store the answers, so that no question is answered twice.

## Stairs

> You climb 1 or 2 steps at a time. In how many ways can you climb n steps?

**State:** ways(n) = the number of ways to climb exactly n steps.
**Last decision:** the last move was 1 step (from n − 1) or 2 steps (from n − 2). These cases exclude each other and cover everything.

ways(n) = ways(n − 1) + ways(n − 2), ways(0) = ways(1) = 1.

ways(0) = 1 surprises people: there's one way to do nothing. Check it with n = 2: ways(1) + ways(0) = 2 ✓ (1 + 1, or 2). If you're unsure about a base case, let the next value decide.

## Coins

> The fewest coins of 1, 3, 4 for the amount 6. (Greedy was wrong here.)

**State:** best(s) = the fewest coins for the sum s.
**Last coin:** 1, 3 or 4. best(s) = 1 + min(best(s − 1), best(s − 3), best(s − 4)).

| s | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| best | 0 | 1 | 2 | 1 | 1 | 2 | **2** |

We don't guess which coin is the last. We try them all and take the best one. That's the difference from greedy.

```js
function coins(kinds, sum) {
  const best = [0];
  for (let s = 1; s <= sum; s++)
    best[s] = 1 + Math.min(...kinds.map((k) => best[s - k] ?? Infinity));
  return best[sum];
}
```

## Choosing the state

The state has to contain **everything about the past that matters for the future**, and nothing else.

> The largest sum of elements of a list, no two of them neighbours.

First attempt: best(i) = the best sum among the first i elements. May I take element i + 1? That depends on whether element i was taken, and the state doesn't say. Two repairs:

- extend the state: best(i, taken);
- or look further back: best(i) = max(best(i − 1), best(i − 2) + a[i]). Either element i isn't in, or it is, and then i − 1 isn't.

Too small a state gives wrong answers; too large a one gives right answers slowly. The question "**what would I have to tell a colleague who takes over at this point?**" finds the right size. It works for real handovers as well.

## Two dimensions

> The fewest edits (insert, delete, replace a letter) from the word A to the word B.

**State:** d(i, j) = edits from the first i letters of A to the first j letters of B.
**Look at the last letters:**

- equal → d(i − 1, j − 1);
- otherwise 1 + the smallest of: replace d(i − 1, j − 1), delete d(i − 1, j), insert d(i, j − 1).

**Edges:** d(i, 0) = i, d(0, j) = j.

That's the entire algorithm behind spell checkers, and with small changes behind `git diff`.

## From above or from below

- **Top-down** (memoisation): write the recursion as you think it, add a cache. Computes only what's needed.
- **Bottom-up** (table): fill it from small to large. No risk of a deep stack; often you can throw old rows away.

Both have the same number of states. **Cost = number of states × work per state.** Stairs: n · 1. Coins: sum · kinds. Edits: |A| · |B|.

## Two conditions

It works when

1. the parts of a best solution are themselves best (**optimal substructure**), and
2. the same questions come up again (**overlap**).

Without 2, it's divide and conquer, and a cache gains nothing. Without 1 it's wrong. The *longest* path without repeated nodes: a piece of it needn't be longest between its ends, because the pieces get in each other's way.

## Summary

- State: a precise sentence. Transition: look at the last decision and try them all.
- The state holds what the future needs to know about the past.
- Derive base cases from the first equation that uses them.
- Cost = states × work per state.
