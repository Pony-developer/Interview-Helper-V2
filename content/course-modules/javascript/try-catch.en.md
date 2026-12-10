When something goes wrong, JavaScript **throws**: it stops the current function and goes up the call stack looking for a `catch`. If there is none, the script stops (in Node the whole process exits).

```js
function parse(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    console.log(error.name);  // SyntaxError
    return null;
  } finally {
    console.log("done");      // runs in any case
  }
}
console.log(parse("{bad"));   // SyntaxError, done, null
```

`finally` runs even after `return`, so it is the place for clean-up: closing a file, hiding a spinner. Don't `return` from `finally`: that overrides the result and swallows the error.

## What an Error contains

`name` (the type), `message` (for people), `stack` (where it happened) and, optionally, `cause`. The common built-in types:

| Type | When |
| --- | --- |
| `ReferenceError` | an unknown variable, or the TDZ |
| `TypeError` | a wrong type: `null.x`, calling a non-function |
| `RangeError` | a number out of range, stack overflow |
| `SyntaxError` | bad code or bad JSON |

## Throwing your own

```js
function divide(a, b) {
  if (b === 0) throw new Error("division by zero");
  return a / b;
}
```

You may throw anything, but throw only `Error` objects: a string has no stack.

## Three rules

1. **Catch only what you can handle.** An empty `catch {}` hides bugs for months. Check the type and throw the rest further:

```js
try {
  risky();
} catch (error) {
  if (!(error instanceof SyntaxError)) throw error; // not mine
  console.log("bad input");
}
```

2. **`try` is synchronous.** It doesn't catch an error in a callback that runs later: by then the `try` block has long finished. Inside `async` functions, `await` in `try` works.
3. **Fail early and loudly.** Check arguments at the start of a function instead of returning a mysterious `undefined`.
