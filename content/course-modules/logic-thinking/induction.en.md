## Dominoes

How do you prove something about *all* natural numbers, when there are infinitely many? You line them up like dominoes and show two things:

1. **Base case:** the first one falls. The claim holds for n = 0 (or 1).
2. **Inductive step:** each domino knocks over the next. *If* the claim holds for n, *then* it holds for n + 1.

Then all of them fall.

In symbols: P(0) ∧ ∀n (P(n) → P(n + 1)) → ∀n P(n).

## The standard example

> 1 + 2 + … + n = n(n + 1)/2

**Base case**, n = 1: the left side is 1, the right 1·2/2 = 1. ✓

**Step.** Assume that it holds for n: 1 + … + n = n(n + 1)/2. This is the **induction hypothesis**. We must show that the sum up to n + 1 is (n + 1)(n + 2)/2:

1 + … + n + (n + 1) = n(n + 1)/2 + (n + 1) = (n + 1)(n/2 + 1) = (n + 1)(n + 2)/2 ✓

∎

People often feel that this cheats: "you assumed what you wanted to prove!" We didn't. We assumed it for *one* arbitrary n and showed that it carries over to the next. The step is an implication, and an implication may assume its left side.

## A recipe

1. **Write down P(n) as a full sentence.** Most failed inductions fail here.
2. Prove P for the smallest n.
3. Write: "Assume P(n) for some n." Write out what it says.
4. Write what P(n + 1) says: your target.
5. **Find P(n) inside the case n + 1**: remove the last element, take off one layer, undo one step.
6. Use the hypothesis on the smaller part, then handle what's left.

If you never used the hypothesis, either something's wrong or you didn't need induction.

## Induction about programs

```js
function sum(list, n) {            // the sum of the first n elements
  if (n === 0) return 0;
  return sum(list, n - 1) + list[n - 1];
}
```

P(n): `sum(list, n)` returns the sum of the first n elements.

- Base: for n = 0 it returns 0, the sum of nothing. ✓
- Step: assume that `sum(list, n)` is right. Then `sum(list, n + 1)` returns that plus `list[n]`, the sum of the first n + 1 elements. ✓

This is the reason why recursion can be understood at all: **trust the call for the smaller input, and check only one level.** Nobody has to trace the calls down to the bottom. "Trusting the recursion" isn't faith. It's the induction hypothesis.

A loop is the same thing in time: what holds before the loop is the base case, and one iteration is the step (next module).

## When a domino is missing

> "All horses have the same colour."

"Base: in a group of 1, all have the same colour. Step: take n + 1 horses. Remove the first: the remaining n have the same colour. Remove the last instead: those n have the same colour as well. The two groups overlap, so all n + 1 have the same colour."

Where's the mistake? Check the smallest step, from 1 to 2. Two horses: without the first, one remains; without the last, the other one. The groups **don't overlap**. The domino from 1 to 2 doesn't fall, and with it goes everything after.

The lesson: test the step on the smallest values, where "the rest" may be empty. In code, these are exactly the inputs that break loops: 0, 1 and 2 elements.

## Starting elsewhere, stepping differently

- The base may be any number: "for every n ≥ 4, 2ⁿ ≥ n²" starts from 4 (for 3 it's false: 8 < 9).
- With steps of 2 you need two base cases, one for the even and one for the odd numbers.
- Induction going down also works: from n to n − 1, as in "the number of elements left to process".

## Summary

- Base case + "if n, then n + 1" = all n.
- State P(n) in full; find the smaller case inside the bigger one.
- Recursion is correct if the base case is right and one level is right, given that the smaller calls are.
- Check the step for the smallest values.
