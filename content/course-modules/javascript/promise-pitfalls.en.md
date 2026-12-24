Nine mistakes that turn up in code reviews most often. Look at the "bad" version first and try to find the problem before reading on.

## 1. A wrapper around a ready promise

```js
// bad
const loadBad = () => new Promise((resolve, reject) => {
  getData().then((d) => resolve(d.items)).catch(reject);
});
// good
const load = () => getData().then((d) => d.items);
```

`new Promise` is needed only where there is **no promise yet**: timers, events, callback APIs.

## 2. An async executor

```js
// bad: an exception is lost, and the promise hangs forever
new Promise(async (resolve) => {
  const data = await getData();   // rejected? nobody will call reject
  resolve(data);
});
```

`new Promise` ignores the promise that an `async` function returns. If you need `await` inside, you don't need `new Promise`.

## 3. A forgotten return

An arrow function with braces returns nothing. The next step starts without waiting and gets `undefined`.

```js
// bad
login().then((user) => { loadCart(user); }).then(showCart);
// good
login().then((user) => loadCart(user)).then(showCart);
```

## 4. A swallowed error

```js
// bad: "saved" is shown even when saving failed
save().catch((e) => console.log(e)).then(() => show("saved"));
// good
save().then(() => show("saved")).catch(showError);
```

A `catch` that only writes to the console returns `undefined`, and that is a success.

## 5. forEach with async

`forEach` doesn't wait for its callback. One after another: `for...of` with `await`. In parallel: `Promise.all(items.map(...))`.

## 6. filter and some with async

```js
const isOk = async (n) => n > 1;
console.log([1, 2, 3].filter(isOk).length);            // 3: every promise is truthy
const flags = await Promise.all([1, 2, 3].map(isOk));
console.log([1, 2, 3].filter((_, i) => flags[i]));     // [ 2, 3 ]
```

It is the same trap in `if (checkAccess())` without `await`: a promise is an object, and an object is always truthy. That is no longer just a bug but a security hole.

## 7. One after another for no reason

Two independent `await`s in a row double the waiting time. Ask: does the second need the result of the first? If not, use `Promise.all`.

## 8. Shared state across an await

```js
let total = 0;
const delay = (v) => new Promise((r) => setTimeout(r, 5, v));
async function add(n) {
  total = total + (await delay(n));   // total was read BEFORE the wait
}
await Promise.all([add(1), add(2)]);
console.log(total);                   // 2, not 3
```

There are no threads, but there is a race: between the read and the write the function was asleep. Wait first: `const v = await delay(n); total += v;`.

## 9. A promise where a callback is called many times

Promisification works only if the callback is called **once**. For `addEventListener`, `setInterval` or download progress, a promise would see the first event and miss the rest.

## What a linter will catch

In a TypeScript project turn on the `typescript-eslint` rules `no-floating-promises` (item 3), `no-misused-promises` (5 and 6) and `await-thenable`. The ESLint rule `no-async-promise-executor` catches item 2, and `require-atomic-updates` tries to notice item 8.
