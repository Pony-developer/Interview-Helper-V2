## Order matters

With two variables, quantifiers can be nested, and then their order changes the meaning:

| Formula | Meaning |
|---|---|
| ∀x ∃y reviews(y, x) | everyone has a reviewer (perhaps a different one each) |
| ∃y ∀x reviews(y, x) | there's one person who reviews everyone |

In the first, y is chosen **after** x, so it may depend on it. In the second, one y must work for all. The second is stronger: if a universal reviewer exists, then everyone has a reviewer. Not the other way round.

Think of it as a game. You defend the formula and an opponent attacks it. For every ∀ the opponent chooses, for every ∃ you do, from left to right. The formula is true if you can always win. In ∀x ∃y you may react to the opponent's choice; in ∃y ∀x you must commit first.

Quantifiers of the same kind can be swapped freely: ∀x ∀y is the same as ∀y ∀x.

## In code

Nested quantifiers are nested loops, with the outer quantifier outside:

```js
// ∀ service ∃ owner: owns(owner, service)
services.every((s) => people.some((p) => owns(p, s)));

// ∃ person ∀ service: owns(person, service)
people.some((p) => services.every((s) => owns(p, s)));
```

One team has an owner for each service. The other has a hero who owns everything, and a problem when the hero goes on holiday.

The famous definition of availability has the same trap. "Every minute, some server is up" (∀t ∃s) doesn't mean that "some server is up every minute" (∃s ∀t). The first can hold although each single server fails from time to time. That's the whole idea of redundancy.

## Translating step by step

> Every pull request is approved by someone other than its author.

1. The outermost quantifier: every pull request. ∀p (pr(p) → …)
2. Inside: someone x approves p. ∃x (approves(x, p) ∧ …)
3. The condition on x: not the author. ¬wrote(x, p)

∀p (pr(p) → ∃x (approves(x, p) ∧ ¬wrote(x, p)))

Notice the pattern again: the arrow after ∀, the "and" after ∃.

> No two users share an email.

∀x ∀y (sameEmail(x, y) → x = y)

> Some task blocks all the others.

∃x ∀y (x ≠ y → blocks(x, y))

Without x ≠ y the task would have to block itself.

## Negating nested quantifiers

Push the negation through, flipping each one:

¬∀x ∃y reviews(y, x) ≡ ∃x ∀y ¬reviews(y, x)

"Not everyone has a reviewer" = "there's someone whom nobody reviews".

You can do it blindly, without thinking about the meaning, and then read the result. This is exactly what formulas are for.

## The definitions you may remember

Mathematics is full of alternating quantifiers, and that's why its definitions seem hard:

> For every ε > 0 there's a δ > 0 such that for all x with |x − a| < δ we have |f(x) − f(a)| < ε.

∀ε ∃δ ∀x: three moves. The opponent names a tolerance, you answer with a distance, the opponent picks any point within it, and you must be right.

Service-level objectives are the same game: *for every* allowed response time the customer names, *is there* a budget of servers such that *for all* loads up to the agreed maximum the time holds? It matters who chooses first.

Big O, too: f is O(g) if ∃c ∃n₀ ∀n ≥ n₀: f(n) ≤ c·g(n). The constants are chosen **once**, before n. If you were allowed to choose c after n, every function would be O(1).

## Reading aloud

| Formula | Read it as |
|---|---|
| ∀x ∃y | for every x there's *some* y, possibly a different one each time |
| ∃y ∀x | there's a *single* y that works for every x |

Add the words "possibly different" and "the same" in your specifications as well. "Each region has a backup server": the same one, or one each? The bill depends on it.

## Summary

- ∃y ∀x is stronger than ∀x ∃y: one for all, against one for each.
- The outer quantifier is the outer loop.
- To negate, flip every quantifier and negate the inside.
