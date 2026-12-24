Why does `then` never run at once, even when the result is already there? So that code behaves **the same** every time: first the current code finishes, then the handlers go. That is what the **microtask queue** is for. Once you understand it, you can solve any "in which order" puzzle.

## What gets into the queue

- a `then`/`catch`/`finally` handler when the promise **settles** (or was already settled when you called it);
- the rest of a function after `await`;
- a `queueMicrotask` callback.

The queue itself is simple: first come, first served. The next task (a timer, a click) starts only when it is empty.

## The method: write the queue down

```js
Promise.resolve()
  .then(() => console.log("a1"))
  .then(() => console.log("a2"));
Promise.resolve()
  .then(() => console.log("b1"))
  .then(() => console.log("b2"));
```

| Step | Runs | The queue after it |
| --- | --- | --- |
| synchronous code | — | a1, b1 |
| 1 | a1 | b1, a2 |
| 2 | b1 | a2, b2 |
| 3 | a2 | b2 |
| 4 | b2 | — |

The output is `a1 b1 a2 b2`. The second `then` doesn't get into the queue at once but only when **the first has run**. So two chains take turns like players at a table.

## Passing through costs a step too

```js
Promise.reject(new Error("x"))
  .then(() => console.log("never"))
  .catch(() => console.log("caught"));
Promise.resolve()
  .then(() => console.log("one"))
  .then(() => console.log("two"));
// one, caught, two
```

A `then` without an error handler still takes one microtask to pass the rejection on. That is why `caught` comes after `one`.

## await is the same then

```js
async function f() {
  console.log("f start");      // synchronous
  await null;
  console.log("f end");        // a microtask
}
console.log("start");
f();
Promise.resolve().then(() => console.log("then"));
console.log("end");
// start, f start, end, f end, then
```

In your mind replace `await x; rest` with `Promise.resolve(x).then(() => rest)`, and the puzzle is an ordinary one again.

## A returned promise is late

When `then` returns a promise, one microtask is needed to subscribe to it and one more to get the answer:

```js
Promise.resolve()
  .then(() => Promise.resolve("inner"))
  .then(console.log);
Promise.resolve()
  .then(() => console.log(1))
  .then(() => console.log(2))
  .then(() => console.log(3))
  .then(() => console.log(4));
// 1, 2, 3, inner, 4
```

`return promise` in an `async` function is slower in the same way. Interviewers ask about it; in real code never rely on it.

## Microtasks can block the page

The queue is emptied **to the end**, including those who joined it a moment ago. An endless chain of `then` stops timers and repainting just as surely as `while (true)`. Split long work with `setTimeout` or `scheduler.yield()`, not with `Promise.resolve().then`.

## Why it matters at work

- **A stable order.** A function that sometimes calls its callback at once and sometimes later creates bugs nobody can reproduce. A promise doesn't allow that.
- **Batching.** Ten changes in a row, one update at the end:

```js
let planned = false;
function scheduleRender() {
  if (planned) return;
  planned = true;
  queueMicrotask(() => {
    planned = false;
    console.log("render once");
  });
}
scheduleRender();
scheduleRender();
scheduleRender();   // render once
```

Read more: [Microtasks](https://javascript.info/microtask-queue).
