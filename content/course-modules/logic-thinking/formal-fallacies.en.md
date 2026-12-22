## Wrong by form

A **fallacy** is an argument that looks right and isn't. **Formal** fallacies are wrong because of their shape. You can replace the content by letters and find a counterexample. You've met the two most important ones already.

## The arrow used the wrong way

**Affirming the consequent**: p → q, q ∴ p

> "If the deployment is broken, users complain. Users are complaining. So the deployment is broken."

**Denying the antecedent**: p → q, ¬p ∴ ¬q

> "If you write tests, your code is good. You don't write tests. So your code is bad."

Both treat "if" as "if and only if". The cure is the question *could q have another reason?*

## Undistributed middle

> "Hackers use a terminal. You use a terminal. So you're a hacker."

All A are B, all C are B ∴ all C are A. Two groups lie in the same large group, and nothing follows about how they relate to each other. Draw the circles.

In code reviews: "Good code has short functions. This code has short functions. So it's good."

## Wrong use of "or"

**Affirming a disjunct**: p ∨ q, p ∴ ¬q

> "It's a problem in the front end or in the back end. We've found a mistake in the front end. So the back end is fine."

"Or" is inclusive. Both can be broken, and quite often they are.

## Quantifier shift

∀x ∃y ∴ ∃y ∀x

> "Every bug has a cause. So there's one cause for all bugs."
> "Each request is handled by some server. So there's a server that handles all requests."

Everyone has a mother; it doesn't follow that there's a mother of all.

## From the part to the whole, and back

**Composition**: what holds for the parts holds for the whole.

> "Every component is fast, so the page is fast." (There are 400 of them, and they wait for each other.)
> "Each service is tested, so the system works."

**Division**: what holds for the whole holds for the parts.

> "The team is excellent, so each member is."

Some properties do carry over: if all parts are made of steel, the whole is. Others don't, above all those that depend on **interaction**: speed, stability, understandability. Ask: does the property come from the parts, or from how they work together?

## The existential fallacy

> "All admins have 2FA. So there's an admin with 2FA."

From "every" doesn't follow "some": the set may be empty (vacuous truth, module 5).

## Conjunction fallacy

> Marta loves order, reads specifications for pleasure and corrects typos in menus. Which is more likely?
> (a) Marta works in an office.
> (b) Marta works in an office and is a tester.

Most choose (b), as it fits so well. But every tester in an office is also someone in an office: P(A ∧ B) ≤ P(A), always. **Each additional detail makes a story more convincing and less probable.**

The same in an incident meeting: "the cache was full, *because* the import ran twice, *since* the lock had expired, *after* the clock had jumped" sounds excellent. It's a conjunction of four claims. Check each.

## How to test an argument in practice

1. Write premises and conclusion on separate lines.
2. Replace the content by letters. (Or by cats and tables.)
3. Look for a situation with true premises and a false conclusion.
4. If you find one: name *it*, not the Latin term. "It could also be slow because the database is down" convinces. "That's *affirmatio consequentis*" makes enemies.

## And remember

A fallacy shows that the *argument* doesn't work. The conclusion can still be true. Whoever rejects it merely because the reasoning was bad commits a fallacy as well.

## Summary

- Along an arrow: forward from p, backward from ¬q. Nothing else.
- "Or" can be both; "all" can be none; "for each one" isn't "one for all".
- Parts and whole have different properties when interaction matters.
- More details, less probability.
