Nearly every asynchronous task is made of five building blocks. Learn them, and the practices of this module turn into assembling a construction set.

## 1. A pause

```js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
```

## 2. A promise that somebody else will complete

When the moment of completion comes from outside (a message, a click), take `resolve` out:

```js
function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}
```

## 3. Storing a promise rather than a result

If you put the **promise** in a cache at once, the second caller receives the same one and doesn't start a second request:

```js
const inFlight = new Map();
function loadOnce(id) {
  if (!inFlight.has(id)) {
    inFlight.set(id, load(id).finally(() => inFlight.delete(id)));
  }
  return inFlight.get(id);
}
```

## 4. A chain as a queue

Each new task is attached to the end of the previous one:

```js
let tail = Promise.resolve();
function inOrder(task) {
  const result = tail.then(task);
  tail = result.catch(() => {});   // an error must not block the queue
  return result;
}
```

## 5. A counter of active tasks

For a limit on parallel work: start a task if there's room, otherwise put it in an array; on finishing, take the next one from there.

## Mistakes to watch for

| Symptom | Cause |
| --- | --- |
| Everything hangs forever | nobody calls `resolve` in one of the branches |
| The queue stops after an error | no `catch` at the tail |
| A result is sometimes old | a late answer wasn't discarded |
| The test is green with broken code | a forgotten `await` |

Draw a timeline on paper: what starts when, and who waits for whom. It saves hours.
