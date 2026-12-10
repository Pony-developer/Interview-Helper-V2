Every `then` returns a **new** promise. What the callback returns decides its fate:

| The callback | The next promise |
| --- | --- |
| returns a value | is fulfilled with it |
| returns a promise | waits for it |
| throws | is rejected |
| returns nothing | is fulfilled with `undefined` |

```js
Promise.resolve(2)
  .then((n) => n * 10)                     // value
  .then((n) => Promise.resolve(n + 1))     // promise: the chain waits
  .then((n) => console.log(n));            // 21
```

## The most common mistake: a forgotten return

```js
Promise.resolve()
  .then(() => { new Promise((r) => setTimeout(r, 100)); }) // braces, no return!
  .then(() => console.log("doesn't wait 100 ms"));
```

A promise that nobody returned is "floating": nobody waits for it and nobody sees its errors.

## Errors travel down

A rejection skips every `then` until the nearest `catch`:

```js
Promise.reject(new Error("no network"))
  .then(() => console.log("skipped"))
  .catch((e) => {
    console.log("caught:", e.message);
    return "default";               // recovered
  })
  .then((v) => console.log("continue with", v)); // continue with default
```

After a `catch` that doesn't throw, the chain is healthy again. If you can't handle the error, throw it further.

## Where to put catch

`then(ok, fail)` doesn't catch errors thrown **inside `ok` itself**. `then(ok).catch(fail)` does. That is why the second form is almost always right.

An error with no `catch` at all triggers the `unhandledrejection` event in a browser and ends the process in Node.

## finally

`finally(fn)` gets no arguments and passes the result through unchanged. It is the place for clean-up.
