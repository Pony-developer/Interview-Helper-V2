## AbortController

A promise can't be cancelled. But the operation behind it can, if it agreed to listen to a signal:

```js
const controller = new AbortController();
fetch("/api/report", { signal: controller.signal })
  .catch((e) => { if (e.name !== "AbortError") throw e; });
controller.abort();   // the request is really interrupted

// a ready-made time limit
fetch("/api/report", { signal: AbortSignal.timeout(5000) });
```

Supporting it in your own function takes a few lines:

```js
function wait(ms, { signal } = {}) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}
```

One signal can stop many operations, and `addEventListener` accepts it too: `el.addEventListener("click", fn, { signal })`.

## A race condition on one thread

There is one thread, but between `await`s other code runs. The typical bug is search as you type: the answer for "ca" arrives **after** the answer for "cat", and the old results overwrite the new ones.

```js
let current = 0;
async function search(query) {
  const id = ++current;
  const results = await request(query);
  if (id !== current) return;   // a newer search has started: this one is stale
  show(results);
}
```

Either ignore stale answers, as above, or abort the previous request with `AbortController`.

## Read, wait, write

```js
let balance = 100;
async function withdraw(sum) {
  const before = balance;         // read
  await wait(10);                 // somebody else runs meanwhile
  balance = before - sum;         // write an outdated value
}
await Promise.all([withdraw(30), withdraw(50)]);
console.log(balance); // 50, and not 20!
```

Don't keep a copy of shared state across an `await`: read it again afterwards, or make such operations wait in a queue.
