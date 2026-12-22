## Building blocks

Truth tables check an argument after the fact. **Rules of inference** build one: each is a small valid form, so a chain of them is valid too.

You use most of them every day without naming them. The names help when you explain *why* something follows, and when you notice that it doesn't.

## The rules

| Rule | Form | In words |
|---|---|---|
| modus ponens (MP) | p → q, p ∴ q | the condition holds, so the conclusion does |
| modus tollens (MT) | p → q, ¬q ∴ ¬p | the conclusion fails, so the condition does |
| hypothetical syllogism (HS) | p → q, q → r ∴ p → r | chaining |
| disjunctive syllogism (DS) | p ∨ q, ¬p ∴ q | elimination |
| simplification | p ∧ q ∴ p | take a part |
| conjunction | p, q ∴ p ∧ q | put together |
| addition | p ∴ p ∨ q | weaken |
| proof by cases | p ∨ q, p → r, q → r ∴ r | either way, r |
| resolution | p ∨ q, ¬p ∨ r ∴ q ∨ r | merge two clauses |

## In a programmer's life

**Modus ponens**: "If the header is missing, the gateway answers 401. The header is missing. So it answers 401." Predicting a program's behaviour is one modus ponens after another.

**Modus tollens**: the core of debugging. "If the migration had run, the column would exist. The column doesn't exist. So the migration didn't run." A good diagnostic step has this form: a hypothesis predicts something, you look, it isn't there, the hypothesis is gone.

**Hypothetical syllogism**: the call chain. "If the token expires, the refresh starts. If the refresh starts, a request goes to the auth server. So if the token expires, a request goes to the auth server."

**Disjunctive syllogism**: elimination. "The value is changed either in the reducer or in the middleware. It isn't the reducer. So it's the middleware." As strong as its first premise, and the first premise is where it usually fails: was that really the full list?

**Proof by cases**: an `if … else` where both branches give what's needed. "If the user is new, we create a cart; if not, we load one. Either way there's a cart after this line."

**Resolution** looks unfamiliar, but it's the single rule on which automatic provers and SAT solvers were built. If p is true, the second clause gives r; if p is false, the first gives q. So q or r.

## The impostors

Two forms look like the first two rules and are **invalid**:

| Fallacy | Form | Example |
|---|---|---|
| affirming the consequent | p → q, q ∴ p | "If there's a memory leak, the process slows down. It's slow. So there's a leak." |
| denying the antecedent | p → q, ¬p ∴ ¬q | "If the tests fail, there's a bug. They don't fail. So there's no bug." |

A quick check: with an arrow p → q you may travel **forward from p** and **backward from ¬q**. Nothing else moves.

(The first of the two is sometimes a reasonable *hypothesis*: slowness makes a leak more probable. It isn't a proof.)

## Chaining

> P1. If the feature is enabled, the new checkout is used.
> P2. If the new checkout is used, orders have a `v2` label.
> P3. This order has no `v2` label, or it's from the archive.
> P4. It isn't from the archive.
> ∴ The feature isn't enabled.

With F enabled, N new checkout, V label, A archive:

| Line | Formula | Reason |
|---|---|---|
| 1 | F → N | premise |
| 2 | N → V | premise |
| 3 | ¬V ∨ A | premise |
| 4 | ¬A | premise |
| 5 | ¬V | DS 3, 4 |
| 6 | ¬N | MT 2, 5 |
| 7 | ¬F | MT 1, 6 |

Each line cites its rule and its sources, so anyone can check a single line without understanding the whole. It's the same reason we want small commits.

## How to find the path

- **Work from both ends.** What can I get from the premises at once? What would give me the goal?
- **Use the certain things first.** A single fact (¬A) unlocks more than an implication.
- **If the goal is an "or"**, one side is enough (addition).
- **If you have an "or"**, look for what eliminates one side, or go by cases.

## Summary

- A chain of valid steps is a valid argument.
- Along p → q you go forward from p or backward from ¬q.
- Elimination is only as good as the list of options.
