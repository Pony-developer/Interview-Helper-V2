| Year | Main features |
| --- | --- |
| 2021 | `replaceAll`, `Promise.any`, `??=` `\|\|=` `&&=`, `1_000_000`, `WeakRef` |
| 2022 | class fields and `#private`, `static {}` blocks, top-level `await`, `at()`, `Object.hasOwn`, `error.cause` |
| 2023 | `toSorted`, `toReversed`, `toSpliced`, `with`, `findLast` |
| 2024 | `Object.groupBy`, `Map.groupBy`, `Promise.withResolvers`, the regex flag `v` |
| 2025 | iterator helpers, `Set` methods (`union`, `intersection`…), `Promise.try`, `RegExp.escape`, JSON imports |

## The most useful ones

```js
const last = [1, 2, 3].at(-1);                       // 3
const settings = { lang: null };
settings.lang ??= "uk";                              // set only if missing
const byFirst = Object.groupBy(["ann", "bob", "alex"], (s) => s[0]);
console.log(last, settings.lang, byFirst.a);         // 3 uk [ 'ann', 'alex' ]

const sorted = [3, 1, 2].toSorted((a, b) => a - b);  // a copy
console.log(Object.hasOwn({ x: 1 }, "x"), sorted);   // true [ 1, 2, 3 ]
```

## Promise.withResolvers

Takes `resolve` and `reject` outside, without a nested function:

```js
function withResolvers() {           // this is how it works inside
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}
```

Useful when one event completes a wait started elsewhere: a dialog closed, a message arrived.

## On the way

- **Temporal**: a replacement for `Date` with time zones, immutable.
- **Explicit resource management**: `using file = open()` closes the file by itself at the end of the block (`Symbol.dispose`).
- **Decorators**: `@logged method() {}` in classes; TypeScript already has them.

Before using something new, check "Baseline" on MDN: *Widely available* means it works in every current browser for at least 30 months.
