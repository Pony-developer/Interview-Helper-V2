## Five words that carry the logic

Compound statements are built with connectives. Each one is defined completely by a table: for every combination of values of its parts, it says whether the whole is true.

### Not: ¬p, `!p`

Negation flips the value. In English it's rarely enough to put "not" somewhere:

| Statement | Its negation |
|---|---|
| The door is open. | The door isn't open. |
| x < 5 | x ≥ 5 (not x > 5!) |
| The list is sorted. | Somewhere in the list, an element is smaller than the one before it. |

The negation must be true in **exactly** the cases where the original is false. "x > 5" fails that test for x = 5: both "x < 5" and "x > 5" are false there. Forgetting the boundary is a classic off-by-one bug, and it's a logic mistake before it's a coding mistake.

### And: p ∧ q, `p && q`

True only when both parts are true. The words "but", "although" and "yet" mean the same thing with a different mood: "the build is slow but stable" says `slow && stable`.

### Or: p ∨ q, `p || q`

True when **at least one** part is true. It's false in a single case: when both are false.

### Exclusive or: p ⊕ q, `p ^ q`

True when **exactly one** part is true, in other words when the values differ. In JavaScript, for two booleans, that's simply `a !== b`:

```js
const exactlyOne = hasPhone !== hasEmail;
```

With more than two operands, a chain of xor means "an **odd number** of them is true", not "exactly one". `true ^ true ^ true` is true. That is why xor is used for parity checks, and why it's the wrong tool for "exactly one of these five checkboxes".

### Exactly when: p ↔ q, `p <-> q`

True when both sides have the same value. It's the negation of xor. For booleans in code: `a === b`.

The sixth, **p → q**, gets a lecture of its own.

## All of them in one table

| p | q | ¬p | p ∧ q | p ∨ q | p ⊕ q | p ↔ q |
|---|---|---|---|---|---|---|
| T | T | F | T | T | F | T |
| T | F | F | F | T | T | F |
| F | T | T | F | T | T | F |
| F | F | T | F | F | F | T |

## Precedence

Formulas need rules for omitted brackets, as arithmetic does. From the tightest:

1. ¬
2. ∧
3. ∨ (and ⊕)
4. →
5. ↔

So `!p && q || r -> s` means `(((!p) && q) || r) -> s`. JavaScript, C#, Java and most others agree that `!` binds tightest and `&&` binds tighter than `||`. This is why `a || b && c` means `a || (b && c)`. The compiler is never confused by it. People are, so **put the brackets in** when you mix the two.

A favourite trap:

```js
if (!user.role === "admin") { … }     // (!user.role) === "admin": always false
if (!(user.role === "admin")) { … }   // what was meant
if (user.role !== "admin") { … }      // better
```

## From sentence to formula

> The report is sent if it is complete and either the manager approved it or the deadline has passed, and nobody has put it on hold.

Atoms: C complete, M manager approved, D deadline passed, H on hold.

`C && (M || D) && !H`

A method that works even for monsters:

1. Underline the connecting words.
2. Name the atoms, positively.
3. Find the **main connective**, the one that joins the largest parts. Here it's "and".
4. Repeat inside every part.
5. Read the formula back in plain English and compare.

Step 5 finds most mistakes. Reading `C && (M || D) && !H` aloud: "it's complete, and it's approved or overdue, and it isn't on hold". That's the sentence we started with.

## Summary

- Each connective is defined by its table; "or" is inclusive, xor means "different".
- A negation covers exactly the opposite cases, boundaries included.
- Mixing `&&` and `||` without brackets is legal and unkind.
- To translate, find the main connective first and read the result back.
