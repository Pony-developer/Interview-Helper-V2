A synchronous error stops the program, so it is hard to miss. An error in a promise is quiet: it sits inside the object and waits for somebody to ask. This lecture is about not losing it.

## Where rejections come from

- `reject(error)` in an executor;
- `throw` in an executor, in any `then`, `catch`, `finally` or `async` function;
- any error of the engine in the same places: `undefined.name`, `JSON.parse("{")`;
- a returned promise that was itself rejected.

For `catch` they are all the same. That is why it catches both "no network" and a typo in a variable name.

## Handle your own, throw the rest further

```js
class HttpError extends Error {
  constructor(status) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}
const load = (status) => Promise.reject(new HttpError(status));

const loadOrNull = (status) =>
  load(status).catch((error) => {
    if (error instanceof HttpError && error.status === 404) return null; // expected
    throw error;                                                        // not ours
  });

loadOrNull(404).then((v) => console.log(v));                // null
loadOrNull(500).catch((e) => console.log("up:", e.message)); // up: HTTP 500
```

An empty `catch(() => {})` turns any failure into a success with `undefined`. It is the most expensive line in a codebase: the next step will fail with an error nobody understands.

## fetch isn't rejected by a 404

The promise from `fetch` is rejected only when there is **no** response: the network is gone, CORS blocked it, the request was aborted. A 404 or 500 is a response too, so check the status yourself:

```js
const getJson = (url) =>
  fetch(url).then((response) => {
    if (!response.ok) throw new HttpError(response.status);
    return response.json();
  });
```

## An unhandled rejection

If a rejected promise still has no handler once the microtask queue is empty, the environment raises an alarm: a browser fires `unhandledrejection`, and Node ends the process.

```js
window.addEventListener("unhandledrejection", (event) => {
  report(event.reason);     // the error
  event.preventDefault();   // don't print it to the console
});
```

Notice the word "once". A handler added **later** will run, but the alarm has already been raised:

```js
const p = Promise.reject(new Error("early"));
setTimeout(() => p.catch(() => console.log("too late")), 100);
```

## The trap: two awaits for promises already started

```js
const user = getUser();     // takes 100 ms
const news = getNews();     // fails after 10 ms
console.log(await user);
console.log(await news);    // nobody was listening for 90 ms!
```

While the code waits for `user`, the promise `news` is rejected without any handler. In Node this ends the process, even with a `try...catch` around it. The right way is to wait for both at once:

```js
const [user, news] = await Promise.all([getUser(), getNews()]);
```

`Promise.all` subscribes to everybody at once. After the first rejection the following ones count as handled, although you won't see them. If you need all the reasons, use `allSettled`.

## try...catch and promises

`try...catch` sees only what you **await** inside it:

```js
const fail = async () => { throw new Error("oops"); };
async function demo() {
  try {
    fail().catch((e) => console.log("own catch:", e.message)); // no await
    await fail();
  } catch (e) {
    console.log("try...catch:", e.message);
  }
}
demo();
// own catch: oops
// try...catch: oops
```

Without `await` and without its own `catch`, the first error would be unhandled.

## Check yourself

- Every chain either ends with a `catch` or is **returned** to the caller.
- In a `catch` you either recover with a meaningful value or throw further.
- You reject only with `Error` objects.
- There is a global handler, but it reports, it doesn't cure.

Read more: [Error handling with promises](https://javascript.info/promise-error-handling).
