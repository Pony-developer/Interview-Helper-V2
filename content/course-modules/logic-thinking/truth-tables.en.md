## Checking every case

A formula with n atoms has 2ⁿ combinations of values. That's all the "world" there is for it. If you check them all, you *know*; there's no room for a forgotten case. A truth table is an exhaustive test.

## Building a table

Take `!(p && q) || r`.

**1. The rows.** Three atoms give 2³ = 8 rows. To list them without omissions, use a fixed pattern: the last column alternates T F T F…, the one before changes every 2 rows, the first every 4.

**2. The columns.** Add one for each subformula, from the inside out: `p && q`, then `!(p && q)`, then the whole.

| p | q | r | p ∧ q | ¬(p ∧ q) | ¬(p ∧ q) ∨ r |
|---|---|---|---|---|---|
| T | T | T | T | F | T |
| T | T | F | T | F | **F** |
| T | F | T | F | T | T |
| T | F | F | F | T | T |
| F | T | T | F | T | T |
| F | T | F | F | T | T |
| F | F | T | F | T | T |
| F | F | F | F | T | T |

The only false row is p = T, q = T, r = F. So the formula says: "it's not the case that p and q hold and r doesn't". In other words: *if p and q, then r*. The table explained the formula to us.

## Shortcuts

You rarely need every column:

- An **and** is false as soon as one part is false. Find rows where one part is false and fill in F straight away.
- An **or** is true as soon as one part is true.
- To see **when a formula is false**, work backwards. `A || B` is false only if both are false; push that inwards until you have the values of the atoms.

Working backwards on the formula above: the "or" is false when `!(p && q)` is false and r is false. The first means `p && q` is true, so p = T, q = T. One row, found without a table.

## From a table back to a formula

Sometimes you know the results and need the condition. Suppose a discount applies in these cases:

| member | coupon | discount |
|---|---|---|
| T | T | F |
| T | F | T |
| F | T | T |
| F | F | F |

For each true row, write an "and" that describes it, and join them with "or":

`(member && !coupon) || (!member && coupon)`

This always works. It's called the **disjunctive normal form** (DNF). It proves something remarkable: *any* yes/no rule on booleans, however strange, can be written with only not, and, or. Here the result is an old friend: `member ^ coupon`.

If there are few false rows, do the opposite: exclude each false row and join with "and" (the **conjunctive normal form**, CNF). Solvers, which you'll meet in module 12, work with CNF.

## How far does it scale?

| Atoms | Rows |
|---|---|
| 2 | 4 |
| 3 | 8 |
| 5 | 32 |
| 10 | 1,024 |
| 20 | about a million |
| 60 | more than a billion billion |

By hand, four atoms is the practical limit. For a computer, 20 is nothing:

```js
function rows(n) {
  return Array.from({ length: 2 ** n }, (_, i) =>
    Array.from({ length: n }, (_, j) => Boolean((i >> (n - 1 - j)) & 1)));
}

const oldRule = (a, b, c) => !(a && b) || c;
const newRule = (a, b, c) => !a || !b || c;

console.log(rows(3).every((r) => oldRule(...r) === newRule(...r)));   // true
```

Four lines, and the refactoring is **proved** correct, not "tested on a few examples". Whenever a condition depends on a handful of flags, you can afford to check everything.

This also says something about design. A function with ten boolean parameters has 1,024 behaviours. Nobody tests them, and nobody can hold them in their head. Reducing the number of independent flags reduces complexity more than any formatting does.

## Summary

- n atoms, 2ⁿ rows: a truth table is a complete test.
- To find when something fails, work backwards from "false".
- Every table can be turned into a formula: "or" together the true rows.
- With few flags, let the computer check all cases of a refactoring.
