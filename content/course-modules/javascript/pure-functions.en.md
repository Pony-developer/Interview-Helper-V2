A **pure function**:

1. for the same arguments always returns the same result;
2. changes nothing outside (no **side effects**).

```js
const add = (a, b) => a + b;                  // pure

let total = 0;
const addToTotal = (n) => { total += n; };    // impure: changes the outside world
const stamp = (msg) => `${Date.now()} ${msg}`; // impure: depends on the clock
```

Why care? A pure function can be tested with one line, cached, run in parallel and understood without reading the rest of the program. A program without side effects would be useless, though: somebody has to save and display data. So the goal is **pure logic in the middle, effects at the edges**.

```js
// Before: logic and effects are mixed
async function applyDiscount(id) {
  const cart = await load(id);
  if (cart.total > 1000) cart.total *= 0.9;
  await save(cart);
}
// After: the decision is a pure function that is trivial to test
const withDiscount = (cart) => cart.total > 1000 ? { ...cart, total: cart.total * 0.9 } : cart;
const applyDiscount2 = async (id) => save(withDiscount(await load(id)));
```

## Immutability

Don't change data, create new data. Then:

- nobody can unexpectedly change your object;
- "did it change?" is answered by `===`, which is how React and Redux decide what to redraw;
- history and undo are free: keep the old versions.

| Change | Immutable way |
| --- | --- |
| a field | `{ ...o, name: "x" }` |
| remove a field | `const { x, ...rest } = o` |
| add to an array | `[...a, item]` |
| remove from an array | `a.filter((x) => x.id !== id)` |
| update in an array | `a.map((x) => x.id === id ? { ...x, done: true } : x)` |
| sort | `a.toSorted(...)` |

Copying isn't as expensive as it seems: only the changed path is copied, everything else is shared. But inside a function, changing a **local** array with `push` is perfectly fine: nobody sees it.
