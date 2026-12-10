## Partial application and currying

**Partial application** fixes some of the arguments now and takes the rest later. **Currying** turns `f(a, b, c)` into `f(a)(b)(c)`.

```js
const log = (level) => (time) => (msg) => `[${level}] ${time} ${msg}`;
const error = log("ERROR");
const errorNow = error("12:00");
console.log(errorNow("disk is full")); // [ERROR] 12:00 disk is full
```

The benefit: specialised functions out of general ones, ready to be passed to `map` and `filter`:

```js
const prop = (key) => (obj) => obj[key];
const gt = (n) => (x) => x > n;
const people = [{ age: 20 }, { age: 40 }];
console.log(people.map(prop("age")).filter(gt(30))); // [ 40 ]
```

## Composition

Small functions combine into larger ones. `pipe` reads from left to right, `compose` from right to left:

```js
const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);
const cleanName = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replace(/\s+/g, " "),
);
console.log(cleanName("  Ivan   FRANKO ")); // ivan franko
```

Every function in the pipe takes exactly one value, which is why currying and composition are friends: a function of two arguments is curried to fit.

## The style without arguments

`list.map((x) => double(x))` can be written as `list.map(double)`. Pretty, but remember the `parseInt` trap: the callback receives more arguments than you think.

## Don't overdo it

| Good | Too much |
| --- | --- |
| `users.filter(isActive).map(getName)` | five nested `compose(curry(flip(...)))` |
| a curried `prop("id")` | currying every function in the project |

JavaScript isn't Haskell. If a colleague has to run the code in their head for a minute, a plain `for` loop was better.
