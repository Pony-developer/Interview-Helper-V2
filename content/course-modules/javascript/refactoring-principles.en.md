**Refactoring** is improving code without changing what it does. The order is important: first tests, then small steps, and run the tests after each.

## Smells, and what cures them

| Smell | Cure |
| --- | --- |
| A function of a hundred lines | split it, giving names to the parts |
| The same code in three places | one function (two places may still be left alone) |
| A long `switch` over a type | an object of functions |
| Five parameters | an object of parameters |
| "Magic" numbers | named constants |
| One change touches ten files | gather what changes together |
| Code "for the future" | delete it |

## SOLID in plain words

- **S**ingle responsibility: a module has one reason to change. Calculations of prices and drawing of prices live apart.
- **O**pen/closed: new behaviour is added by new code, not by editing the old. A table of strategies instead of `if`s.
- **L**iskov substitution: a child can stand in wherever its parent is expected. If `Penguin extends Bird` throws in `fly()`, the hierarchy is wrong.
- **I**nterface segregation: don't force anybody to depend on what they don't use. Pass `{ name }`, not the whole `app`.
- **D**ependency inversion: important code doesn't know about details. `createOrder({ save })` doesn't care whether it's a database or a test.

## Three more

- **DRY**, don't repeat yourself: every *piece of knowledge* lives in one place. But two pieces of code that look alike by chance aren't repetition.
- **KISS**: the simplest thing that works.
- **YAGNI**, you aren't gonna need it: don't write for an imaginary future.

They contradict each other at times, and that's normal. Wrong generalisation costs more than repetition: a function with six flags is harder to fix than three similar functions.

## Errors as values

Expected failures may be returned rather than thrown. Then nobody forgets about them:

```js
const ok = (value) => ({ ok: true, value });
const fail = (error) => ({ ok: false, error });

function parseAge(text) {
  const n = Number(text);
  if (!Number.isInteger(n)) return fail("not a whole number");
  if (n < 0 || n > 150) return fail("out of range");
  return ok(n);
}
const result = parseAge("abc");
console.log(result.ok ? result.value : `Error: ${result.error}`); // Error: not a whole number
```

## The boy scout rule

Leave code a bit cleaner than you found it. One clear name a day works better than a great rewriting once a year, which usually never ends.
