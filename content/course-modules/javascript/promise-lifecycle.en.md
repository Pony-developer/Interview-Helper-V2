A promise is neither an "asynchronous function" nor a "task". It is a **box for a future result**. Somebody else does the work (a timer, the network, your code), and the box only remembers how it ended and tells those who asked.

## The executor

```js
const promise = new Promise((resolve, reject) => {
  console.log("executor");             // runs now, synchronously
  setTimeout(() => resolve("done"), 10);
});
console.log("after new");
promise.then(console.log);
// executor, after new, done
```

- The engine calls the **executor** function at once, even before `new Promise` returns the object.
- The engine itself supplies `resolve` and `reject`. Your job is to call one of them when the result is ready.
- You may call it right away, with nothing asynchronous at all: `resolve(cache.get(key))`.

## Only once

```js
new Promise((resolve, reject) => {
  resolve("first");
  reject(new Error("ignored"));
  resolve("ignored too");
  console.log("the code goes on");     // resolve isn't return
}).then(console.log);
// the code goes on, first
```

`resolve` **doesn't stop** the function. If nothing should happen after it, write `return resolve(value)`.

There is only one result as well: `resolve(1, 2)` loses the two. Pass several values as an array or an object.

## "Resolved" isn't "fulfilled" yet

Words that are often confused:

| Term | Meaning |
| --- | --- |
| pending | there is no result yet |
| fulfilled | there is a value |
| rejected | there is a reason for the failure |
| settled | fulfilled or rejected: final |
| resolved | the fate is decided: either there is a result, or the promise is **tied to another one** |

```js
const slow = new Promise((r) => setTimeout(r, 20, "slow result"));
const p = new Promise((resolve) => {
  resolve(slow);          // p is resolved, but still pending: it follows slow
  resolve("too late");    // ignored: the fate is already decided
});
p.then(console.log);      // slow result
```

So `resolve(promise)` never puts a promise inside a promise: it always unwraps it. `reject(promise)` unwraps nothing: the reason will be the promise itself. Reject only with an `Error` object, because it has a stack.

## An error in the executor

The executor is surrounded by an invisible `try...catch`, but it works only for **synchronous** code:

```js
new Promise(() => {
  throw new Error("sync");             // becomes a rejection
}).catch((e) => console.log(e.message)); // sync

new Promise((resolve, reject) => {
  setTimeout(() => {
    try {
      JSON.parse("{");                 // without this try the promise would hang
    } catch (e) {
      reject(e);
    }
  });
}).catch((e) => console.log(e.name));  // SyntaxError
```

A timer's callback runs later, when that `try` is long gone. The exception would fly to the global `error` event, and the promise would hang forever.

## What a promise can't do

- **Tell its state synchronously.** There is no `promise.state`: you get the result with `then` or `await`.
- **Be cancelled.** You cancel the work itself with an `AbortController`, and then the promise is rejected.
- **Start again.** A promise describes one attempt. To retry you need a function that creates a new one.
- **Report several times.** For progress or a stream of events use a callback, an `EventTarget` or an async iterator.

## You can subscribe at any time

An event you were too late to subscribe to is lost. A promise remembers its result, so a late `then` works too. And there can be many subscribers:

```js
const config = Promise.resolve({ lang: "uk" });
config.then((c) => console.log("menu:", c.lang));
setTimeout(() => config.then((c) => console.log("late:", c.lang)), 10);
// menu: uk, late: uk
```

Read more: [Promise](https://javascript.info/promise-basics).
