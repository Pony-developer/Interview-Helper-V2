## The most useful connective, and the most abused

**p → q**: if p, then q. The left side is the *antecedent* (condition), the right side the *consequent*.

| p | q | p → q |
|---|---|---|
| T | T | T |
| T | F | **F** |
| F | T | T |
| F | F | T |

An implication is false in one case only: the condition holds and the promise is broken.

The last two rows bother people. Think of a rule: *if you're driving, you must have a licence*. A police officer checks four people:

- driving, with a licence: the rule is respected;
- driving, without one: **violated**;
- not driving, with a licence: respected;
- not driving, no licence: respected. A pedestrian without a licence breaks no rule.

"p → q" doesn't claim that p causes q, nor that p ever happens. It only excludes one combination: p without q. That is why

**p → q ≡ ¬p ∨ q ≡ ¬(p ∧ ¬q)**

and why code writes implications like this:

```js
// "if the order is express, it must have a phone number"
const valid = !order.express || Boolean(order.phone);
```

When the condition is false, we say the implication is **vacuously true**. An order that isn't express passes, whatever its phone number.

## Four relatives

From "if it's a square, it's a rectangle" we can build:

| Name | Form | Example | Same as the original? |
|---|---|---|---|
| original | p → q | square → rectangle | – |
| **converse** | q → p | rectangle → square | no |
| **inverse** | ¬p → ¬q | not a square → not a rectangle | no |
| **contrapositive** | ¬q → ¬p | not a rectangle → not a square | **yes, always** |

The contrapositive is the same statement seen from behind. If every square is a rectangle, then something that isn't a rectangle can't be a square.

The converse is a *different claim* that may or may not be true. Mixing them up is behind a great number of mistakes:

- "If the disk is full, the write fails. The write failed, so the disk is full." No: it could be permissions.
- "If the tests are red, there's a bug. The tests are green, so there is no bug." That's the inverse, and just as wrong.

## Sufficient and necessary

In p → q:

- p is **sufficient** for q: knowing p is enough to conclude q.
- q is **necessary** for p: without q there's no p.

| Sentence | Formula |
|---|---|
| A valid token is necessary for access. | access → token |
| Being an owner is sufficient for access. | owner → access |
| A green build is necessary but not sufficient for a release. | release → green (and nothing in the other direction) |

If p is both necessary and sufficient for q, then p ↔ q: "if and only if", often written *iff*.

## All the ways to say it

All of these mean p → q:

- if p, q
- q if p
- p only if q
- q whenever p
- p is sufficient for q
- q is necessary for p
- not p unless q
- every p is a q

Two of them trap nearly everyone. In "p **only if** q", the condition doesn't follow the word "if": "you can deploy only if the tests pass" is deploy → pass. And "**unless**" means "if not": "the job runs unless it's paused" is ¬paused → runs.

Does "the job runs unless it's paused" also say that a paused job doesn't run? Strictly, no; most people mean it, though. In a specification, write both halves.

## The negation of an implication

What contradicts "if you click Save, the data is stored"? Not "if you click Save, the data isn't stored". It's the single broken promise: **you clicked Save and the data wasn't stored**.

¬(p → q) ≡ p ∧ ¬q

This is the recipe for a bug report, and for a test that tries to break a rule: *make the condition true and look for the conclusion being false.* Cases where the condition is false can't tell you anything. That's the solution of the card puzzle in the first lecture: turn over the cards that can show p with ¬q.

## Summary

- p → q excludes only "p and not q".
- The contrapositive is equivalent; the converse and the inverse aren't.
- "Only if" introduces the necessary condition: the right side of the arrow.
- To refute an implication, find p together with ¬q.
