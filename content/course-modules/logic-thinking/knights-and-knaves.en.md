## An island with two kinds of people

On an island live **knights**, who always tell the truth, and **knaves**, who always lie. You meet some of them, they say something, and you find out who is who. These puzzles, made famous by the logician Raymond Smullyan, are the best training for precise reasoning about *what someone says* against *what is true*. If "server" and "monitor" sound more serious to you than "knight" and "knave", feel free to replace them.

## The key

Let A mean "A is a knight". If A says a statement S, then:

> **A ↔ S**

If A is a knight, S is true; if A is a knave, S is false. The whole puzzle becomes a set of biconditionals.

> A says: "We are both knaves." (About A and B.)

A ↔ (¬A ∧ ¬B).

- Suppose A is a knight. Then the statement is true, so A is a knave. Contradiction.
- So A is a knave, and the statement is false: they aren't both knaves. Since A is one, B must be a knight.

## Facts to remember

1. **Nobody can say "I'm a knave."** A ↔ ¬A is a contradiction. If someone in a puzzle says so, or if a system claims "this message isn't from me", something doesn't fit the model.
2. "I'm a knight" says nothing. A ↔ A is a tautology. A service that reports "I'm healthy" about itself is in the same position.
3. If A says "B is a knave", then A and B are **different**: A ↔ ¬B.
4. If A says "B is a knight", they're **the same**: A ↔ B.
5. If A says "B and I are the same kind", then B is a **knight**, whatever A is. Check it: A ↔ (A ↔ B) is equivalent to B.

The last fact surprises everybody. The biconditional is associative: A ↔ (A ↔ B) ≡ (A ↔ A) ↔ B ≡ B.

## Solving by cases

> A: "B is a knave."
> B: "A and C are the same kind."
> What's C?

Suppose A is a knight. Then B is a knave, so his statement is false: A and C are different; C is a knave.
Suppose A is a knave. Then B is a knight, his statement is true: C is the same as A, a knave.

In both cases **C is a knave**, although we don't learn what A is. Proof by cases, in its purest form.

A practical hint: start with the statement that restricts the most, or with the person about whom most is said.

## Not only "and"

> A: "If I'm a knight, then B is a knight."

A ↔ (A → B). Suppose A is a knave. Then the statement is false; but an implication with a false left side is *true*. Contradiction. So A is a knight, the statement is true, and B is a knight as well.

Watch out for the negation of compound statements. If a knave says "B is a knight **and** C is a knight", the truth is: at least one of them is a knave. *Not* both. De Morgan again; most wrong solutions fail here.

## One question at the fork

> The road forks. One way leads to the village. A native stands there, knight or knave, you don't know. You may ask one yes/no question.

"Does the left road lead to the village?" is no use: you don't know whether to believe the answer. You need a question where **the lie cancels itself**:

> "If I asked you whether the left road leads to the village, would you say yes?"

A knight reports truthfully that he'd say yes if it's so. A knave would lie about the road, but he also lies about what he'd say. Two lies cancel out. In both cases "yes" means left.

Technically: choose a question Q so that A ↔ Q is equivalent to the fact L you're interested in. So Q = (A ↔ L).

## What it's good for

- **Contradictory sources.** The log says one thing, the monitoring another. Assume that the log is right: what follows? Assume that it's wrong: what follows? Often one case is impossible.
- **Reports about oneself** are worthless without an independent witness.
- **Precise reading.** What does he claim *exactly*? And what follows if exactly that is false?

## Summary

- A says S: write A ↔ S.
- Suppose, follow, look for a contradiction; if both cases give the same, you're done.
- The lie about an "and" means "not both", not "neither".
