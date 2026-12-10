`async`/`await` is a way to write promise code that reads from top to bottom.

```js
const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));

async function loadProfile(id) {
  try {
    const user = await wait(10, { id, name: "Ann" });
    const posts = await wait(10, ["hello"]);
    return `${user.name}: ${posts.length} post`;
  } catch (error) {
    return "failed";
  }
}
console.log(await loadProfile(1)); // Ann: 1 post
```

Two rules:

- an `async` function **always returns a promise**: a returned value fulfils it, a thrown error rejects it;
- `await` pauses **this function** (not the whole program) until the promise settles, then gives its value or throws its error.

## What await really does

Everything after `await` is like the body of a `then`: it becomes a microtask.

```js
async function f() {
  console.log("2");
  await null;           // even a non-promise makes the rest asynchronous
  console.log("4");
}
console.log("1");
f();
console.log("3");       // 1 2 3 4
```

## return or return await

Inside `try`, the difference matters:

```js
async function safe() {
  try {
    return await risky();   // the error is caught here
  } catch {
    return "fallback";
  }
}
```

With `return risky()` the promise would leave the function before it fails, and `catch` wouldn't see it.

## Where await is allowed

Inside `async` functions and at the top level of ES modules. Not in an ordinary callback:

```js
// items.forEach((x) => { await save(x); });  // SyntaxError
for (const x of [1, 2]) await wait(1, x);      // fine: one after another
```

Beware of `forEach(async ...)`: it compiles, but `forEach` ignores the returned promises, so nobody waits and errors are lost.
