## The problem with callbacks

Asynchronous code used to take a callback for "what to do next". Three steps in a row already look like this:

```js
getUser(id, (err, user) => {
  if (err) return fail(err);
  getOrders(user, (err, orders) => {
    if (err) return fail(err);
    show(orders, () => {});
  });
});
```

The deeper problem isn't the nesting but **trust**: you hand your function to somebody else's code and hope it will be called exactly once, with the right arguments, and that errors will reach you.

## A promise

A **promise** is an object that stands for a result which isn't ready yet. Instead of giving your callback away, you get an object back and decide yourself what to do with it.

It is in one of three states:

- **pending**: still waiting;
- **fulfilled** with a value;
- **rejected** with a reason (an error).

Once settled, it never changes again. And its callbacks always run asynchronously, even if the result is already there.

```js
function wait(ms, value) {
  return new Promise((resolve, reject) => {
    if (ms < 0) reject(new RangeError("negative time"));
    else setTimeout(() => resolve(value), ms);
  });
}
wait(50, "tea is ready")
  .then((text) => console.log(text))
  .catch((error) => console.log("failed:", error.message))
  .finally(() => console.log("cleaning up"));
```

- The function passed to `new Promise` runs **at once**, synchronously.
- Only the first `resolve` or `reject` counts.
- An exception inside it becomes a rejection.

You seldom write `new Promise` yourself: mostly when wrapping old callback APIs (**promisification**). If you already have a promise, just return it. Wrapping it in another one is a known anti-pattern.
