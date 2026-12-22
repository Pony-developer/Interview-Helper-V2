## Not every, not any

What's the opposite of "all tests passed"? Not "no test passed". It's "**some** test didn't pass".

- ¬∀x P(x) ≡ ∃x ¬P(x): *not every* means *some isn't*
- ¬∃x P(x) ≡ ∀x ¬P(x): *there's none* means *every one isn't*

It's De Morgan again. "Every" is a long "and", its negation a long "or" of negations.

In code:

```js
!tests.every((t) => t.ok)   ===   tests.some((t) => !t.ok)
!users.some((u) => u.admin) ===   users.every((u) => !u.admin)
```

## The algorithm

To negate any formula, push ¬ from left to right:

1. ∀ becomes ∃, ∃ becomes ∀;
2. ∧ becomes ∨, ∨ becomes ∧;
3. A → B becomes A ∧ ¬B;
4. at the atoms, negate.

> Every order that was paid has been shipped or refunded.
> ∀o (paid(o) → shipped(o) ∨ refunded(o))

Negation:

- ∃o ¬(paid(o) → shipped(o) ∨ refunded(o))
- ∃o (paid(o) ∧ ¬(shipped(o) ∨ refunded(o)))
- ∃o (paid(o) ∧ ¬shipped(o) ∧ ¬refunded(o))

> There's a paid order that was neither shipped nor refunded.

That's a query you can run:

```sql
SELECT * FROM orders WHERE paid AND NOT shipped AND NOT refunded;
```

**Every rule has a monitoring query, and it's the rule's negation.** If the query returns nothing, the rule holds. If it returns rows, you have the exceptions in your hands.

The domain stays as it was: the negation is about *orders*, too. "Paid" also survives, because it's the left side of an arrow. Negating "every paid order was shipped" into "some unpaid order…" is a frequent slip.

## Proof and disproof

| To show that… | is true | is false |
|---|---|---|
| ∀x P(x) | an argument for an arbitrary x | **one** counterexample |
| ∃x P(x) | **one** example | an argument for every x |

This is the most practical table in the module. It says what a piece of evidence is worth:

- "The function works for all inputs" can be refuted by a single failing test, and a thousand passing tests don't prove it. That's Dijkstra's remark: testing shows the presence of bugs, never their absence.
- "There's a user with two accounts": show one. Not finding any in a sample of 100 proves nothing.
- "It works on my machine" is an existential claim: *there's* an environment where it works. The customer's claim is one as well. They don't contradict each other.

## "All … not" in English

"All that glitters is not gold" means *not all* that glitters is gold, although it's built like *everything that glitters isn't gold*. English is ambiguous here, so avoid the pattern "all … not" altogether:

| Avoid | Write |
|---|---|
| All services aren't affected. | No service is affected. / Not all services are affected. |
| Every request isn't logged. | Some requests aren't logged. / No request is logged. |

"Any" is just as slippery. "If **any** check fails, stop" means *some*: ∃. "**Any** user can register" means *every*: ∀. "Don't accept any file" means *none*. When it matters, write "every", "at least one" or "no".

## Summary

- ¬∀ is ∃¬, ¬∃ is ∀¬.
- The negation of "every A is B" is "some A isn't B": the domain and A stay.
- One counterexample refutes "every"; one example proves "some".
- The negation of a business rule is the query that finds its violations.
