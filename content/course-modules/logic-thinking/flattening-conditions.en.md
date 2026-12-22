## Nesting is an implicit "and"

Code inside nested blocks runs only if **all** enclosing conditions hold. The reader has to collect them:

```js
function price(order) {
  if (order) {
    if (order.items.length > 0) {
      if (!order.cancelled) {
        return total(order) * (order.user.vip ? 0.9 : 1);
      } else {
        throw new Error("cancelled");
      }
    } else {
      return 0;
    }
  } else {
    throw new Error("no order");
  }
}
```

To understand `return 0`, you scroll up and conclude: there's an order, and it has no items. To understand the last `throw`, you count brackets.

## Guard clauses

Handle the special cases first and leave. What remains is the normal path, with no indentation:

```js
function price(order) {
  if (!order) throw new Error("no order");
  if (order.items.length === 0) return 0;
  if (order.cancelled) throw new Error("cancelled");

  return total(order) * (order.user.vip ? 0.9 : 1);
}
```

Why is this allowed? After `if (p) return;` every following line can rely on ¬p. Each guard adds a fact:

| After the line | We know |
|---|---|
| 1 | order exists |
| 2 | … and has items |
| 3 | … and isn't cancelled |

Compilers know this too. TypeScript and C# *narrow* types the same way: after the first guard, `order` is no longer possibly null.

## else-if chains: order is part of the condition

```js
if (score >= 90) return "A";
if (score >= 75) return "B";
if (score >= 60) return "C";
return "F";
```

The real condition for "B" is `score < 90 && score >= 75`: each branch includes the negation of everything above it. That's convenient, and dangerous. Move the `>= 60` line to the top and A and B become unreachable. When the order matters, keep the branches adjacent and don't mix subjects; when it shouldn't matter, make the conditions exclude each other.

Two questions to ask about any chain:

1. **Do the branches cover everything?** What reaches the end?
2. **Do they overlap?** If two conditions can hold at once, is the first really the one that should win?

Module 9 turns these two questions into a method (decision tables).

## Replace flags with data

When the branches differ only in values, a table says the same with no logic at all:

```js
const RATE = { basic: 0.05, silver: 0.1, gold: 0.15 };
const discount = RATE[user.level] ?? 0;
```

The logic you don't write has no bugs.

## Equivalent restructurings

| From | To | Justification |
|---|---|---|
| `if (a) { if (b) X }` | `if (a && b) X` | exportation, if there's no `else` |
| `if (a) X; else if (b) X;` | `if (a \|\| b) X` | both branches do X |
| `if (a) X; else Y;` | `if (!a) Y; else X;` | swapping branches |
| `if (a) return X; if (!a) return Y;` | `if (a) return X; return Y;` | after the guard, ¬a is known |
| `if (a && b) X; if (a && !b) Y;` | `if (a) { if (b) X else Y }` | factoring out a (and X mustn't change a or b!) |

The last note matters. In logic, a stays the same forever. In code, X may modify something that a depends on, and then the second `if` sees a new value. Two `if`s in sequence aren't always an `if … else`.

## When not to flatten

Guards work for *preliminary* cases: invalid input, nothing to do, no access. If two branches are equally important ("card payment" and "invoice"), an honest `if … else` or a `switch` shows that better than a `return` in the middle. The aim is that the structure of the code matches the structure of the thinking.

## Summary

- Nested ifs are a conjunction the reader must assemble; guard clauses state it line by line.
- After `if (p) return;` you may rely on ¬p.
- In a chain, each branch silently includes the negation of the earlier ones.
- Check: is everything covered, and does anything overlap?
