A promise starts working when it is **created**, not when you wait for it. So several operations can run at the same time, and you only need to combine the results.

| Method | Succeeds when | Fails when |
| --- | --- | --- |
| `Promise.all` | all succeed → an array of values | any one fails |
| `Promise.allSettled` | all finished → an array of reports | never |
| `Promise.race` | the first to finish succeeded | the first to finish failed |
| `Promise.any` | the first **success** | all failed → `AggregateError` |

```js
const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
const fail = (ms, m) => new Promise((_, rej) => setTimeout(rej, ms, new Error(m)));

const all = await Promise.all([wait(30, "a"), wait(10, "b"), "c"]);
console.log(all); // [ 'a', 'b', 'c' ]: the order of the input, not of finishing

const reports = await Promise.allSettled([wait(5, "ok"), fail(5, "no")]);
console.log(reports.map((r) => r.status)); // [ 'fulfilled', 'rejected' ]

console.log(await Promise.any([fail(5, "x"), wait(20, "backup")])); // backup
```

## Which one to choose

- Everything is needed to continue: `all`.
- A dashboard where one widget may fail: `allSettled`.
- A time limit: `race` with a timer.
- Several mirrors of the same data: `any`.

## A timeout with race

```js
function withTimeout(promise, ms) {
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(reject, ms, new Error(`timeout ${ms} ms`));
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}
```

Important: `all` and `race` don't **cancel** the losers. They keep running; you just ignore their result. Real cancellation needs an `AbortController` (see the next module).

Empty arrays: `Promise.all([])` is fulfilled at once, `Promise.race([])` hangs forever, `Promise.any([])` is rejected.
