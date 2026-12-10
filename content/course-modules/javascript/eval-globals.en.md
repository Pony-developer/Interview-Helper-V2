## eval and new Function

Both turn a string into running code:

```js
const add = new Function("a", "b", "return a + b");
console.log(add(2, 3)); // 5
```

`eval` sees local variables, while `new Function` sees only global ones. In application code you need neither:

- **security**: a string that came from a user runs with all your rights;
- **speed**: the engine can't optimise code it can't see;
- **CSP**: a decent Content Security Policy forbids both.

Template engines and online code editors use `new Function` on purpose. Passing a *string* to `setTimeout` is a hidden `eval` too.

## globalThis

One name for the global object everywhere: `window` in a page, `self` in a worker, `global` in Node. Use it for feature detection: `if (!globalThis.structuredClone) { /* polyfill */ }`.

## Looking into an object

| Tool | What it shows |
| --- | --- |
| `Object.keys` | own, enumerable, strings |
| `Object.getOwnPropertyNames` | own strings, including hidden ones |
| `Object.getOwnPropertySymbols` | own symbols |
| `Reflect.ownKeys` | all own keys |
| `for...in` | enumerable, including inherited |

## Reference type: why the dot matters

```js
const obj = { name: "A", hi() { return this?.name; } };
console.log(obj.hi());          // A
console.log((obj.hi)());        // A: parentheses change nothing
console.log((0, obj.hi)());     // undefined: the comma made a plain value
```

`obj.hi` gives not just a function but a hidden pair "object + name". The call uses it for `this`. Any operation other than a call (assignment, comma, `||`) leaves only the function.

## Tail of rare features

- `with` and `arguments.callee` are forbidden in strict mode.
- `void 0` is a short way to write `undefined`.
- `new.target` inside a function shows whether it was called with `new`.
- `debugger;` stops execution when DevTools is open. Don't forget to remove it.
