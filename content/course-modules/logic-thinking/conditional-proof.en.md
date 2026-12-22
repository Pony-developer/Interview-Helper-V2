## Assume, and see where it leads

Two techniques make hard proofs easy. Both start with "suppose…", and both appear in ordinary technical discussions all the time.

## Conditional proof

To prove **A → B**: assume A, derive B, and then *discharge* the assumption: "so if A, then B".

> Prove `A -> C` from `A -> B`, `A && B -> C`.

| Line | Formula | Rule | From |
|---|---|---|---|
| 1 | A → B | premise | |
| 2 | (A ∧ B) → C | premise | |
| 3 | ⎢ A | assume | |
| 4 | ⎢ B | modus ponens | 1, 3 |
| 5 | ⎢ A ∧ B | conjunction | 3, 4 |
| 6 | ⎢ C | modus ponens | 2, 5 |
| 7 | A → C | conditional proof | 3–6 |

Lines 3–6 live inside the assumption. After line 7 **they can't be used any more**: they held only while A was assumed. It's a scope, exactly like a block in code:

```js
if (a) {
  const b = f(a);   // exists only here
  …
}
// b isn't visible; what remains is "if a, then …"
```

You do this whenever you check a function: "suppose the list isn't empty. Then `list[0]` exists, …, so the result is a number." You've proved: *if the list isn't empty, the result is a number*.

## Proof by contradiction

To prove **¬A**: assume A, derive something impossible (C and ¬C), and conclude that A can't be true. The Latin name is *reductio ad absurdum* (RAA).

> Prove `!P` from `P -> Q`, `P -> !Q`.

| Line | Formula | Rule | From |
|---|---|---|---|
| 1 | P → Q | premise | |
| 2 | P → ¬Q | premise | |
| 3 | ⎢ P | assume | |
| 4 | ⎢ Q | modus ponens | 1, 3 |
| 5 | ⎢ ¬Q | modus ponens | 2, 3 |
| 6 | ⎢ Q ∧ ¬Q | conjunction | 4, 5 |
| 7 | ¬P | contradiction | 3–6 |

To prove A itself, assume ¬A. The result is ¬¬A, which is A.

## Contradiction in practice

"Can two threads both be inside the critical section? Suppose they are. Then both have acquired the lock. But the lock is released only on leaving, and neither has left. So the lock had two owners at once, which `acquire` excludes. Contradiction."

"Can this list contain a duplicate? Suppose it does. The second copy was added after the first. But before adding, we check that the element isn't there. Contradiction."

Notice that such a proof also shows **which facts it relies on**. If somebody later removes the check before adding, you know which guarantee has gone.

The danger of this technique: a contradiction may come from your own error and not from the assumption. If you get one suspiciously early, or without using the assumption at all, check the steps, and check the premises too. *Premises that contradict each other prove everything*. From P and ¬P you can derive any statement:

| Line | Formula | Rule | From |
|---|---|---|---|
| 1 | P | premise | |
| 2 | ¬P | premise | |
| 3 | P ∨ Moon | addition | 1 |
| 4 | Moon | disjunctive syllogism | 2, 3 |

That's why inconsistent requirements are worse than incomplete ones. From a specification which says both "every order has a customer" and "guests can order", any behaviour can be justified.

## Contraposition

To prove A → B you may prove ¬B → ¬A instead. It's often easier, because ¬B gives you something concrete to work with.

> If n² is even, then n is even.

Starting from "n² is even" leads nowhere. Instead suppose that n is odd: n = 2k + 1. Then n² = 4k² + 4k + 1 is odd. Done.

## Which technique?

| Situation | Technique |
|---|---|
| the goal is "if … then" | assume the "if" part |
| the conclusion is concrete when negated | contraposition |
| the goal says something is impossible, or "there's no…" | contradiction |
| there are several possible situations | cases |

## Summary

- Conditional proof: assume A, get B, conclude A → B; the inside of the assumption stays inside.
- Contradiction: assume the opposite and reach the impossible.
- Inconsistent premises prove everything, so check that requirements are consistent first.
