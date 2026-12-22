## Why write proofs so carefully

A formal proof is a sequence of lines in which every line is a premise or follows from earlier lines by a named rule. Nothing appeals to "obviously". It's reasoning with the type checker switched on.

You won't write such proofs at work. You'll use what they train: noticing the step that isn't justified. Mathematicians compare it with scales on a piano.

## The format

> Prove: from `A && B`, `B -> C`, `C -> D || !A` derive `D`.

| Line | Formula | Rule | From |
|---|---|---|---|
| 1 | A ∧ B | premise | |
| 2 | B → C | premise | |
| 3 | C → D ∨ ¬A | premise | |
| 4 | B | simplification | 1 |
| 5 | C | modus ponens | 2, 4 |
| 6 | D ∨ ¬A | modus ponens | 3, 5 |
| 7 | A | simplification | 1 |
| 8 | D | disjunctive syllogism | 6, 7 |

In the practice, you type a formula, pick a rule and click the lines it uses; the playground checks each step. The premises are numbered from 1.

## Two kinds of steps

**Inference rules** work on whole lines. From `(A && B) || C` you **can't** use simplification to get A, because the main connective is "or". This is the most common beginner's mistake: applying an inference to a part of a line.

**Laws** (equivalences) may be applied anywhere, even deep inside a formula, because they replace a part with something equal:

| Law | |
|---|---|
| De Morgan | ¬(p ∧ q) ≡ ¬p ∨ ¬q |
| implication | p → q ≡ ¬p ∨ q |
| contrapositive | p → q ≡ ¬q → ¬p |
| double negation | ¬¬p ≡ p |
| commutativity | p ∨ q ≡ q ∨ p |
| distributivity | p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r) |
| exportation | (p ∧ q) → r ≡ p → (q → r) |

One law, one place, one step. If you want to swap and apply De Morgan, that's two lines.

## Reading a goal backwards

When you're stuck, look at the goal and ask which rule could produce it:

| The goal looks like | Try |
|---|---|
| A ∧ B | prove A, prove B, then conjunction |
| A ∨ B | prove one of them, then addition; or by cases |
| A → B | assume A and derive B (next lecture) |
| ¬A | modus tollens; or assume A and find a contradiction |
| an atom | which premise contains it? How do I detach it? |

Example. From `P -> Q` and `!Q || R` derive `!P || R`.

The goal is an "or", and neither side can be proved alone. But ¬P ∨ R is P → R in disguise, and that's a chain:

| Line | Formula | Rule | From |
|---|---|---|---|
| 1 | P → Q | premise | |
| 2 | ¬Q ∨ R | premise | |
| 3 | Q → R | implication | 2 |
| 4 | P → R | hypothetical syllogism | 1, 3 |
| 5 | ¬P ∨ R | implication | 4 |

Changing the *shape* of a formula until a rule fits is most of the art.

## Common mistakes

1. **From an "or" to one of its parts.** `A || B` doesn't give A.
2. **Conjunction and addition confused.** Addition may add *anything*: from A you get `A || Moon`. Conjunction needs both parts proved.
3. **The arrow used backwards.** From `A -> B` and B, nothing follows about A.
4. **Using the goal** as if it were a premise: circular reasoning, in formal dress.

## What a proof can't do

If the argument is invalid, no proof exists, and hours of trying won't tell you so. So when you've been stuck for a while, switch sides and look for a counterexample. In propositional logic exactly one of the two exists: a proof or a counterexample. (That every valid argument has a proof is a theorem, called *completeness*; that proofs never lead from true to false is *soundness* of the system.)

The same change of sides helps in programming. After an hour of trying to make a design work, spend ten minutes trying to show that it can't.

## Summary

- Every line: a formula, a rule, the lines used.
- Inference rules take whole lines; laws rewrite any part.
- Read the goal backwards; reshape formulas until a rule fits.
- Stuck? Look for a counterexample.
