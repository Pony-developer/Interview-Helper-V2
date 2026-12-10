## A thenable

To JavaScript a promise is anything with a `then` method. That is how different libraries get along: `await` works with any such object.

```js
const thenable = { then(resolve) { setTimeout(resolve, 10, "done"); } };
console.log(await thenable); // done
```

It is also a trap: an ordinary object with a method called `then` will behave like a promise when returned from an `async` function.

## resolve isn't the same as fulfil

`resolve(value)` with an ordinary value fulfils the promise. But `resolve(anotherPromise)` only **locks** it to the other one: it stays pending until that one settles. Such unwrapping takes extra microtasks:

```js
const p = Promise.resolve();
p.then(() => Promise.resolve("returned promise")).then(console.log);
p.then(() => "a").then(console.log);
p.then(() => "b").then(() => console.log("b1")).then(() => console.log("b2"));
// a, b1, b2, returned promise
```

Returning a promise from `then` costs about two extra microtasks. Don't build program logic on this: if the order matters, make it explicit.

## How await is built on generators

`async`/`await` can be assembled by hand: a generator yields promises, and a small "runner" waits for them and puts the results back.

```js
function runGenerator(gen) {
  return new Promise((resolve, reject) => {
    const it = gen();
    function step(method, arg) {
      let result;
      try {
        result = it[method](arg);          // "next" or "throw"
      } catch (error) {
        return reject(error);
      }
      if (result.done) return resolve(result.value);
      Promise.resolve(result.value).then(
        (value) => step("next", value),
        (error) => step("throw", error),
      );
    }
    step("next");
  });
}
runGenerator(function* () {
  const a = yield Promise.resolve(2);
  const b = yield 3;
  return a * b;
}).then(console.log); // 6
```

That is what Babel used to generate for old browsers.

## Floating promises

`save()` without `await` inside an `async` function means: nobody waits and nobody will see the error. If that is intended, say so: `void save().catch(report)`. The ESLint rule `no-floating-promises` finds the rest.
