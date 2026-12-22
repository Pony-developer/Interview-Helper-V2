## Calculating with truth

In 1847 George Boole noticed that reasoning follows laws much like those of arithmetic. You already use some of them without a name. Learning the rest lets you transform a condition step by step, as you simplify 2x + 3x to 5x, and be certain that it still means the same.

## The laws

| Law | For "and" | For "or" |
|---|---|---|
| identity | p ∧ T ≡ p | p ∨ F ≡ p |
| domination | p ∧ F ≡ F | p ∨ T ≡ T |
| idempotence | p ∧ p ≡ p | p ∨ p ≡ p |
| complement | p ∧ ¬p ≡ F | p ∨ ¬p ≡ T |
| commutativity | p ∧ q ≡ q ∧ p | p ∨ q ≡ q ∨ p |
| associativity | (p ∧ q) ∧ r ≡ p ∧ (q ∧ r) | (p ∨ q) ∨ r ≡ p ∨ (q ∨ r) |
| distributivity | p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r) | p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r) |
| absorption | p ∧ (p ∨ q) ≡ p | p ∨ (p ∧ q) ≡ p |
| De Morgan | ¬(p ∧ q) ≡ ¬p ∨ ¬q | ¬(p ∨ q) ≡ ¬p ∧ ¬q |
| double negation | ¬¬p ≡ p | |

The two columns mirror each other: swap ∧ with ∨ and T with F, and every law turns into its partner. This is **duality**. You need to remember only half of the table.

One law has no twin in arithmetic: "or" distributes over "and". In numbers, 2 + 3·4 isn't (2 + 3)·(2 + 4). In logic both directions work.

## Distributivity is factoring out

You'll use it from right to left most often: take out what's repeated.

```js
if ((user.active && user.isAdmin) || (user.active && user.isOwner)) …

if (user.active && (user.isAdmin || user.isOwner)) …
```

## Absorption finds the useless part

```js
if (isAdmin || (isAdmin && hasPermission)) …
```

If `isAdmin` is false, both sides are false. If it's true, the first side has already decided. `hasPermission` never matters: the condition is just `isAdmin`. Whenever a part of a condition repeats something next to it, suspect absorption, and suspect that the author meant something else.

A close relative is worth remembering too:

**p ∨ (¬p ∧ q) ≡ p ∨ q**

```js
if (!user || (user && !user.active)) …     // the second "user &&" is redundant
if (!user || !user.active) …
```

You know the user exists whenever you reach the right side, because the left side was false.

## A derivation

Simplify `(p && q) || (p && !q)`:

| Step | Law |
|---|---|
| (p ∧ q) ∨ (p ∧ ¬q) | |
| ≡ p ∧ (q ∨ ¬q) | distributivity |
| ≡ p ∧ T | complement |
| ≡ p | identity |

In words: something that happens both when q holds and when it doesn't, doesn't depend on q. Two branches that do the same thing are one branch.

And a longer one, `!(!a && b) && (a || b)`:

| Step | Law |
|---|---|
| ¬(¬a ∧ b) ∧ (a ∨ b) | |
| ≡ (a ∨ ¬b) ∧ (a ∨ b) | De Morgan, double negation |
| ≡ a ∨ (¬b ∧ b) | distributivity (factoring out a) |
| ≡ a ∨ F | complement |
| ≡ a | identity |

Two variables, five operators, and in the end only `a` mattered.

## Laws or a table?

- With two or three atoms, a table is faster and leaves no doubt.
- With many atoms, or when you want to *find* a shorter form, use the laws.
- In a code review, a derivation persuades better: every step is small enough to agree with.

One warning. The laws describe **values**. In code, operands can throw, be slow or have side effects, so `f() && g()` isn't always interchangeable with `g() && f()`. We'll come back to this in the lecture on short-circuiting.

## Summary

- The laws come in pairs; ∧ and ∨ mirror each other.
- Distributivity removes repetition, absorption and complement remove whole parts.
- Something that holds both with q and without q doesn't depend on q.
