The whole chain rests on one fact: `then`, `catch` and `finally` don't change a promise, they **return a new one**. Learn to see that new promise, and the magic is gone.

## The full table

| Method | When it calls the callback | What happens if it doesn't |
| --- | --- | --- |
| `then(ok)` | success | the error passes through it |
| `then(ok, fail)` | success → `ok`, error → `fail` | — |
| `catch(fail)` | error; the same as `then(undefined, fail)` | the value passes through it |
| `finally(fn)` | always | — |

And it is the same for `ok` and `fail`: returned a value → **success**, threw → **error**, returned a promise → wait for it. So a `catch` that didn't throw makes the chain successful again.

## A chain or branches

```js
const p = Promise.resolve(1);

// a chain: each step gets the result of the previous one
p.then((n) => n + 1).then((n) => n * 10).then(console.log);  // 20

// branches: each one gets the original value
p.then((n) => n + 1);
p.then((n) => n * 10).then(console.log);                     // 10
```

Every branch lives on its own, and **each one needs its own `catch`**:

```js
const failed = Promise.reject(new Error("no network"));
failed.catch(() => console.log("handled"));
failed.then((v) => v);   // a second branch: its rejection is unhandled!
```

## Where to catch: catch versus the second argument

```js
load()
  .then(render, showOffline)  // showOffline: only errors of load
  .catch(report);             // also errors of render and showOffline

load()
  .then(render)
  .catch(showOffline);        // errors of load AND of render
```

Both forms are correct, but they mean different things. The second one hides a bug in `render` behind a "you are offline" message. The first one is more honest when failures have different causes.

## A recovery point in the middle

A `catch` handles everything **above** it. Put it right after an optional step, and the rest of the chain goes on:

```js
const getUser = () => Promise.resolve({ name: "Ann" });
const getAvatar = () => Promise.reject(new Error("404"));

getUser()
  .then((user) =>
    getAvatar(user)
      .catch(() => "default.png")            // only the avatar is optional
      .then((avatar) => ({ ...user, avatar })),
  )
  .then(console.log);                        // { name: 'Ann', avatar: 'default.png' }
```

A nested chain is right here: it needs the variable `user` and error handling of its own. Otherwise keep the chain flat.

## finally in detail

```js
Promise.resolve("value")
  .finally(() => "ignored")                  // the returned value is dropped
  .then(console.log);                        // value

Promise.resolve("value")
  .finally(() => { throw new Error("cleanup failed"); })
  .catch((e) => console.log(e.message));     // cleanup failed
```

- No arguments: it doesn't know whether this is a success or a failure.
- A returned value is ignored, but the chain does wait for a returned **promise**.
- An exception or a rejected promise **replaces** the original result.

Turn a loading state on before the chain and off in `finally`.

## Not a function in then

`then(2)` or `then(save())` give no error: an argument that isn't a function is simply ignored, and the value goes on. In `then(save())` the function was called **at once**, and the chain got its result. You need `then(save)` or `then(() => save())`.

## A sequence of any length

When you don't know the steps in advance, a loop builds the chain:

```js
const steps = [(x) => x + 1, (x) => Promise.resolve(x * 2), (x) => `total ${x}`];
steps
  .reduce((chain, step) => chain.then(step), Promise.resolve(1))
  .then(console.log);                        // total 4
```

`reduce` runs through the array in an instant, only **planning** the steps. They will be executed one at a time.

Read more: [Promises chaining](https://javascript.info/promise-chaining).
