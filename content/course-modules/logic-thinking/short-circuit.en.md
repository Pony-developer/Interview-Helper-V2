## Logic with a clock

In logic, p ∧ q and q ∧ p are identical. In code, evaluation happens *in time*, from left to right, and stops as soon as the answer is known:

- `a && b`: if `a` is false, `b` is **never evaluated**;
- `a || b`: if `a` is true, `b` is never evaluated.

That's **short-circuit evaluation**, and it turns connectives into control flow.

```js
if (user && user.address && user.address.city === "Kyiv") …
```

Each check guards the next. Swap them and the program crashes on a missing user, although the "truth table" is the same. We say that the left operand *guards* the right one: the right side only has to make sense when the left side is true.

For `||` it's the other way round: the right side runs when the left is **false**.

```js
if (!list || list.length === 0) return "empty";   // length is read only if the list exists
```

## Order for safety, then for cost

Whatever the language, put:

1. guards first (null checks, type checks, bounds);
2. then cheap checks;
3. then expensive ones (database, network, regular expressions on long text).

```js
if (i < a.length && a[i] === x)         // bounds before access
if (isFeatureOn && await hasAccess(id)) // a flag before a request
```

If both are safe and similar in cost, put the one that **decides more often** first: for `&&`, the one that's false most often.

## Side effects

```js
if (validateName(form) && validateEmail(form)) submit();
```

If `validateName` shows an error message and returns false, the email isn't validated and the user sees one error at a time. Perhaps you want that; perhaps not. To run both:

```js
const nameOk = validateName(form);
const emailOk = validateEmail(form);
if (nameOk && emailOk) submit();
```

A good rule: **functions used in conditions shouldn't change anything.** Then the order affects only safety and speed, and the laws of logic apply again.

## Truthy isn't true

In JavaScript, `&&` and `||` don't return booleans. They return one of their operands:

- `a && b` is `a` if `a` is falsy, otherwise `b`;
- `a || b` is `a` if `a` is truthy, otherwise `b`.

Falsy values: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Everything else is truthy, including `[]`, `{}`, `"0"` and `"false"`.

Hence the famous default bug:

```js
const timeout = options.timeout || 30;   // the caller asked for 0 and got 30
const timeout = options.timeout ?? 30;   // only null and undefined are replaced
```

The question "is it given?" is not "is it truthy?". Write the condition you mean:

| You mean | Write |
|---|---|
| the value exists | `x != null` or `??` |
| the string isn't empty | `s !== ""` |
| the array isn't empty | `a.length > 0` (an empty array is truthy!) |
| the number isn't zero | `n !== 0` |

Other languages are stricter: in C#, Java, Go or Rust a condition must be a boolean, and the whole class of bugs disappears. Python has truthiness as well, but there an empty list is falsy. When you switch languages, check this first.

## Non-short-circuit operators

In C#, Java and JavaScript `&` and `|` evaluate both sides. For booleans in C# and Java, they give the same result as `&&` and `||` but never skip. You rarely want that; seeing a single `&` in a condition is usually a typo and always worth a look.

## What short-circuiting means for equivalence

A refactoring keeps the behaviour if:

1. the formulas are equivalent, **and**
2. no operand is evaluated in a situation where it used to be guarded, **and**
3. no side effect appears, disappears or changes order.

The truth table checks the first. The other two you check by eye, and they are easy to check when operands are pure and safe. That's one more reason to keep them so.

## Summary

- `&&` and `||` stop when they know the answer; the left side guards the right.
- Order: safety, then cost.
- Truthiness answers a different question than the one you usually have.
- Equivalent formulas plus pure, safe operands make a safe refactoring.
