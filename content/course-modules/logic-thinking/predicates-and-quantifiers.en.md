## Where propositional logic stops

> Every admin has two-factor authentication. Olha is an admin. So Olha has two-factor authentication.

Obviously valid. But in propositional logic it's just `p, q ∴ r`, which proves nothing. The strength of the argument is hidden *inside* the sentences: who has which property, and "every". We need two new tools.

## Predicates

A **predicate** is a statement with holes, a function that returns true or false:

- `admin(x)`: x is an admin
- `has2fa(x)`: x has two-factor authentication
- `reviews(x, y)`: x reviews y's code

The things x can stand for form the **domain**: users, orders, numbers. Always settle the domain first. "Everyone has a manager" is false in a company and true among its interns.

## Quantifiers

| | Read | True when |
|---|---|---|
| ∀x P(x), `all x: P(x)` | for every x, P(x) | P holds for each element of the domain |
| ∃x P(x), `some x: P(x)` | there is an x with P(x) | P holds for at least one |

For a finite domain, ∀ is a long "and" and ∃ a long "or":

- ∀x P(x) = P(a) ∧ P(b) ∧ P(c)
- ∃x P(x) = P(a) ∨ P(b) ∨ P(c)

In JavaScript they're `every` and `some`, in C# `All` and `Any`, in Python `all` and `any`, in SQL `EXISTS` (and `NOT EXISTS … NOT` for "every").

## The two patterns

Nearly all quantified sentences have one of these shapes:

| English | Formula |
|---|---|
| Every admin has 2FA. | ∀x (admin(x) **→** has2fa(x)) |
| Some admin has 2FA. | ∃x (admin(x) **∧** has2fa(x)) |

**"Every" goes with an arrow, "some" with an "and".** Mixing them up gives a formula that says something quite different:

- ∀x (admin(x) ∧ has2fa(x)): everybody is an admin with 2FA. Much too strong.
- ∃x (admin(x) → has2fa(x)): there's someone who, *if* they're an admin, has 2FA. True as soon as one user isn't an admin. Much too weak.

In code, the arrow is a filter:

```js
users.filter((u) => u.admin).every((u) => u.has2fa);
users.every((u) => !u.admin || u.has2fa);          // the same: ¬p ∨ q
users.some((u) => u.admin && u.has2fa);
```

## The four classic forms

| Form | Formula | Example |
|---|---|---|
| All A are B | ∀x (A → B) | All interns are employees. |
| No A is B | ∀x (A → ¬B) | No guest is an admin. |
| Some A is B | ∃x (A ∧ B) | Some orders are unpaid. |
| Some A isn't B | ∃x (A ∧ ¬B) | Some tests aren't automated. |

"All" and "Some … isn't" contradict each other: exactly one of them is true. So do "No" and "Some".

## Vacuous truth

"All unicorns are pink": ∀x (unicorn(x) → pink(x)). There are no unicorns, so the arrow's left side is always false, and the statement is **true**. "All unicorns are blue" is true too.

Programming languages agree:

```js
[].every((x) => x > 100);   // true
[].some((x) => x > 100);    // false
```

It's the only sensible definition: "every" is false only if there's an exception, and an empty list contains none. But it surprises people in tests and permission checks:

```js
if (approvals.every((a) => a.ok)) deploy();        // deploys when nobody has reviewed!
if (approvals.length > 0 && approvals.every((a) => a.ok)) deploy();
```

In everyday English "every" suggests that there are some. In logic it doesn't. If you need both, say both.

## Numbers of things

| English | Idea |
|---|---|
| at least one | ∃x P(x) |
| none | ¬∃x P(x) |
| at least two | ∃x ∃y (x ≠ y ∧ P(x) ∧ P(y)) |
| at most one | ∀x ∀y (P(x) ∧ P(y) → x = y) |
| exactly one | at least one ∧ at most one |

"At most one" is worth a second look: *any two that qualify are the same one*. It's how you state uniqueness: an email belongs to at most one user. Two variables may always stand for the same element, so say x ≠ y when you mean different ones.

## Summary

- A predicate is a function to true or false; fix the domain first.
- "Every" takes →, "some" takes ∧.
- "Every" over an empty domain is true. Check for emptiness if that's not what you want.
