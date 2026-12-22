## every, some and their pitfalls

Loops with a flag are quantifiers in disguise:

```js
let found = false;
for (const x of list) if (test(x)) found = true;      // ∃: list.some(test)

let ok = true;
for (const x of list) if (!test(x)) ok = false;       // ∀: list.every(test)
```

A beginner's version of the second one is a bug that everybody writes once:

```js
let ok = true;
for (const x of list) ok = test(x);                    // only the last element counts!
```

And another one:

```js
function allPositive(list) {
  for (const x of list) {
    if (x > 0) return true;                            // that's "some"
    else return false;                                 // …and it looks only at the first
  }
}
```

A loop may stop early **only when the answer is decided**. For ∀ that's the first exception (return false inside, true after the loop). For ∃ it's the first example (return true inside, false after the loop). `every` and `some` do exactly this, including the right answer for an empty list.

## Choosing the direction

"Is everything fine?" and "is anything wrong?" are negations of each other:

```js
list.every((x) => valid(x))   ===   !list.some((x) => !valid(x))
```

Use the form without inner negations. If you also want to show *what* is wrong, ask for the exception itself; `find` returns the witness:

```js
const invalid = list.find((x) => !valid(x));
if (invalid) throw new Error(`Invalid item: ${invalid.id}`);
```

A validator that says "something is invalid" has found a counterexample and thrown it away.

## Combining conditions

Can a quantifier be distributed over "and"/"or"?

| | Same? |
|---|---|
| ∀x (P ∧ Q) and ∀x P ∧ ∀x Q | yes |
| ∃x (P ∨ Q) and ∃x P ∨ ∃x Q | yes |
| ∃x (P ∧ Q) and ∃x P ∧ ∃x Q | **no** |
| ∀x (P ∨ Q) and ∀x P ∨ ∀x Q | **no** |

The third line is a well-known bug in database queries:

```js
// a product that is red and in size M
variants.some((v) => v.color === "red" && v.size === "M")      // one variant has both
variants.some((v) => v.color === "red") &&
  variants.some((v) => v.size === "M")                          // perhaps two different ones
```

If a product has a red L and a blue M, the second condition says yes, and the customer finds no red M. In SQL the same happens with two separate `EXISTS`, and in document databases when a filter on an array isn't written with `$elemMatch`.

## Quantifiers in SQL

SQL has `EXISTS` but no "for all". You use the double negation, ∀x P ≡ ¬∃x ¬P:

```sql
-- customers all of whose orders are paid
SELECT * FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND NOT o.paid
);
```

Customers with no orders are included: vacuous truth again. If they shouldn't be, add `AND EXISTS (SELECT 1 FROM orders …)`.

"Students who took **every** course" needs two levels: there's no course such that there's no enrolment.

```sql
WHERE NOT EXISTS (SELECT 1 FROM courses k
  WHERE NOT EXISTS (SELECT 1 FROM enrolments e
    WHERE e.student_id = s.id AND e.course_id = k.id))
```

It looks like a puzzle until you write ∀k ∃e, and negate twice.

## Performance

Nested quantifiers are nested loops, so ∀x ∃y over two lists costs n·m. When the inner question is "is there a y equal to…", a `Set` or an index answers it in one step:

```js
const ids = new Set(users.map((u) => u.id));
orders.every((o) => ids.has(o.userId));              // n + m
```

The logic is unchanged; only the way of finding the witness got faster.

## Tests are quantifiers as well

- An example test: *there's* an input for which the function gives the expected result.
- A **property-based** test: *for all* inputs x, a relation holds, such as `decode(encode(x)) === x`. The library generates hundreds of x and hunts for a counterexample. If it finds one, it shrinks it to the smallest.

Thinking of the "for all" version of a test is often more useful than ten more examples.

## Summary

- ∀: leave the loop at the first exception. ∃: at the first example.
- "Some x has P and some x has Q" isn't "some x has both".
- In SQL, "every" is `NOT EXISTS (… NOT …)`, and empty sets pass.
- Return the counterexample, not just "false".
