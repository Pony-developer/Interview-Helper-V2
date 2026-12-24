You know the four methods from the overview lecture. Now for what gets asked next: edge cases, error reports and the newer methods.

## Common rules

- They take **any iterable**: an array, a `Set`, a generator.
- They wrap ordinary values with `Promise.resolve`, so promises and values can be mixed.
- They **don't start** the work. It began when you created the promises; the method only collects the results.
- They **don't cancel** those that were too slow.

| | `[]` | One is rejected | All are rejected |
| --- | --- | --- | --- |
| `all` | `[]` | is rejected at once | the first reason |
| `allSettled` | `[]` | waits for the rest | an array of reports |
| `race` | **hangs forever** | the first in time decides | the first reason |
| `any` | AggregateError | ignores it | AggregateError |

## all: order and strict failure

The results come in the order of the **input**, not of finishing. So they are easy to destructure:

```js
const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
const [user, posts] = await Promise.all([wait(20, "Ann"), wait(5, ["hi"])]);
console.log(user, posts); // Ann [ 'hi' ]
```

An object instead of an array isn't hard either:

```js
async function allProps(object) {
  const entries = Object.entries(object).map(async ([k, p]) => [k, await p]);
  return Object.fromEntries(await Promise.all(entries));
}
console.log(await allProps({ a: Promise.resolve(1), b: 2 })); // { a: 1, b: 2 }
```

## allSettled: read the reports

Each report is `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`:

```js
const jobs = [Promise.resolve(1), Promise.reject(new Error("disk full")), 3];
const reports = await Promise.allSettled(jobs);
const values = reports.filter((r) => r.status === "fulfilled").map((r) => r.value);
const errors = reports.filter((r) => r.status === "rejected").map((r) => r.reason.message);
console.log(values, errors); // [ 1, 3 ] [ 'disk full' ]
```

It is never rejected itself, so a `catch` after it won't catch anything. Checking the reports is your job.

## any: all the reasons in an AggregateError

```js
try {
  await Promise.any([
    Promise.reject(new Error("mirror 1")),
    Promise.reject(new Error("mirror 2")),
  ]);
} catch (e) {
  console.log(e.name, e.errors.map((x) => x.message));
  // AggregateError [ 'mirror 1', 'mirror 2' ]
}
```

`race` takes the first to **finish**, `any` the first to **succeed**. For mirrors and backup servers you need `any`: a quick failure of one must not win.

## resolve and reject

`Promise.resolve(x)` makes a promise out of anything and returns a real promise **unchanged**:

```js
const p = Promise.resolve(1);
console.log(Promise.resolve(p) === p);            // true
console.log(new Promise((r) => r(p)) === p);      // false: a new one
```

This helps when a function sometimes has the answer right away: it always returns a promise, and the caller writes the same code.

## Promise.try: a synchronous error becomes a rejection too

```js
const parse = (text) => JSON.parse(text);   // may throw synchronously

// Promise.resolve(parse("{")) would throw before any promise exists
Promise.try(parse, "{").catch((e) => console.log(e.name)); // SyntaxError
```

`Promise.try(fn, ...args)` calls `fn` at once and wraps everything: a value, a promise or an exception. In older environments `new Promise((r) => r(fn()))` does the same.

## Promise.withResolvers

Gives a promise together with its `resolve` and `reject`, for when somebody else will settle it:

```js
const { promise, resolve } = Promise.withResolvers();
setTimeout(resolve, 5, "closed by the user");
console.log(await promise); // closed by the user
```

## How to choose

1. You can't go on without all the results → `all`.
2. A part is useful too → `allSettled`.
3. Equal sources, one is enough → `any`.
4. A time limit → `race`, or `AbortSignal.timeout(ms)`, which also cancels the request.
5. Hundreds of items → none of them: take a pool so as not to start everything at once.

Read more: [Promise API](https://javascript.info/promise-api).
