## When there are many ifs

> Shipping is free for members. Others pay $5, unless the order is over $50. Express always costs $10, but members pay half.

You could start typing `if`. Ten minutes later you would discover that you don't know what a non-member with a $60 express order pays. A **decision table** makes you discover it in the first minute.

## Building one

**1. The conditions:** member (yes/no), over $50 (yes/no), express (yes/no).
**2. All combinations:** 2 · 2 · 2 = 8.
**3. The result for each.**

| member | over $50 | express | price |
|---|---|---|---|
| yes | yes | yes | 5 |
| yes | yes | no | 0 |
| yes | no | yes | 5 |
| yes | no | no | 0 |
| no | yes | yes | 10 ("always")? |
| no | yes | no | 0 |
| no | no | yes | 10 |
| no | no | no | 5 |

One row carries a question mark. That row is the question for the product owner, and it's better asked now than after the first angry customer.

## Merging rows

If two rows differ in only one condition and have the same result, that condition doesn't matter there. Replace it with "–":

| member | over $50 | express | price |
|---|---|---|---|
| yes | – | yes | 5 |
| yes | – | no | 0 |
| no | – | yes | 10 |
| no | yes | no | 0 |
| no | no | no | 5 |

It's the law (p ∧ q) ∨ (p ∧ ¬q) ≡ p from module 3, applied to rows. Eight rows have become five, and the code writes itself:

```js
function shipping({ member, total, express }) {
  if (express) return member ? 5 : 10;
  if (member || total > 50) return 0;
  return 5;
}
```

## Two checks

**Completeness:** does each combination have a row? Count: a row with k dashes covers 2ᵏ combinations. In the table above: 2 + 2 + 2 + 1 + 1 = 8. ✓

**Consistency:** does each combination have *only one* result? Two rows overlap if they could both match. Overlaps with the same result are harmless; with different results the specification contradicts itself, or it has a hidden priority ("the first rule that matches wins"). If there's a priority, write it down.

A third check comes free: **an impossible row**. "Under 16 and has a driving licence". Mark it as impossible, and decide what the program does when it happens anyway. It will.

## More than yes and no

Conditions may have several values: a role with 4 values and a status with 3 give 12 rows. Numbers have to be cut into ranges first: *up to 50*, *over 50*. The next lecture shows how to choose the cuts.

When a table gets too long, look for its structure:

- a condition that decides everything on its own (blocked → no): put it first, and take it out of the table;
- parts that don't influence each other (price and delivery time): two small tables instead of one big one. 8 + 8 rows instead of 64;
- many different results with no pattern: keep the table as data and look it up.

## The table as the test plan

Each row is a test case. A parameterised test is almost a copy of the table:

```js
test.each([
  [true,  60, true,  5],
  [true,  10, false, 0],
  [false, 60, true, 10],
  [false, 60, false, 0],
  [false, 10, false, 5],
])("member %s, $%s, express %s → $%s", (member, total, express, price) => {
  expect(shipping({ member, total, express })).toBe(price);
});
```

A colleague from the business side can read this and say "the third one is wrong". They could never do that with nested ifs.

## Where to use it

- pricing, discounts, taxes, permissions;
- "what do we show when…" in user interfaces: loading × error × empty × data;
- merging: exists on the left × exists on the right × equal;
- replacing old code: fill the table from the old code, show it to people, then write the new.

## Summary

- Conditions as columns, combinations as rows: gaps become visible.
- Merge rows that differ in one condition with the same result.
- Check completeness by counting, and consistency by looking for overlaps.
- The rows are your tests.
