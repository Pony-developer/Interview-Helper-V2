## Proofs for people

A mathematical proof isn't written in formal lines. It's an argument in plain language, detailed enough that a careful reader could turn it into formal steps. That's also the standard for an explanation of why an algorithm works.

This lecture is a toolbox. For each tool: when to use it, and one example.

## Direct proof

*To show "if P then Q": start from P and calculate until you get Q.*

> The sum of two odd numbers is even.

Let a = 2m + 1 and b = 2n + 1. Then a + b = 2m + 2n + 2 = 2(m + n + 1), which is even. ∎

Two details matter. We used *different* letters m and n: with the same letter we would have proved it only for equal numbers. And a and b are **arbitrary** odd numbers. Nothing was assumed about them except oddness, and that's what allows "for every".

## Contraposition

*If the conclusion's opposite is easier to grasp, prove ¬Q → ¬P.*

> If the product of two numbers a, b ≥ 0 is greater than 100, at least one of them is greater than 10.

Suppose neither is: 0 ≤ a ≤ 10 and 0 ≤ b ≤ 10. Then a·b ≤ 100. ∎

"At least one" is awkward to use directly. Its negation, "none", gives two solid facts.

## Contradiction

*Assume that the claim is false and derive nonsense.* Good for "there's no…", "infinitely many", "can't".

> There's no largest prime.

Suppose there were, and all primes are p₁, …, pₙ. Consider N = p₁·p₂·…·pₙ + 1. Dividing N by any pᵢ leaves remainder 1, so none of them divides N. But N > 1 has some prime divisor, and it isn't in our list. Contradiction. ∎ (Euclid, about 300 BC.)

## Cases

*Split all possibilities into groups and prove each.*

> n² + n is even for every integer n.

n² + n = n(n + 1). If n is even, the first factor is even. If n is odd, n + 1 is even. In both cases the product is even. ∎

The cases must cover everything. "n positive or n negative" forgets zero: this is the mathematical version of a missing branch.

**Without loss of generality** (WLOG) skips cases that differ only in names: "let a ≤ b; otherwise swap them". Make sure the situation really is symmetric before you write that.

## Construction and existence

*To prove that something exists, show it.* "There's an algorithm that sorts with O(1) extra memory": heapsort, here it is.

Sometimes you can prove existence without an example, as the pigeonhole principle does. This is weaker. You know that there's a collision, but you can't show it.

## Uniqueness

*Suppose there are two, and show that they're equal.*

> In a set with a smallest element, that element is unique.

Let a and b both be smallest. Then a ≤ b (a is smallest) and b ≤ a (b is smallest), so a = b. ∎

## Disproof

*For "every …": one counterexample.*

> "n² + n + 41 is prime for every n ≥ 0."

It's true for 0, 1, 2, … 39. Forty successes in a row! But for n = 40: 1600 + 40 + 41 = 1681 = 41². Not prime.

Remember this one when somebody says "we've tried it forty times".

## How to choose

| The claim | Try first |
|---|---|
| if P then Q, P gives a formula | direct |
| if P then Q, Q contains "not" or "at least one" | contraposition |
| something is impossible | contradiction |
| the definition has branches | cases |
| something exists | construct it |
| for every natural number, for every list, for every tree | induction (next lecture) |
| you doubt it | look for a counterexample |

## What isn't a proof

- **Examples**, however many, for a universal statement.
- **"I can't imagine how it could fail."** That's a statement about your imagination.
- **Proof by going round in circles.** "The function is correct because it returns the right result."
- **"Obviously" and "clearly"** at the exact place where the difficulty is. Read these words as "check here".

## Summary

- For "every x", take an arbitrary x and assume nothing special about it.
- Turn "none", "at least one" and "not" round with contraposition.
- Cases must cover everything.
- One counterexample ends the discussion.
