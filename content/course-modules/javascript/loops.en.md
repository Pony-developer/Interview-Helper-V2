## The three basic loops

```js
for (let i = 0; i < 3; i++) console.log(i);  // 0 1 2

let n = 3;
while (n > 0) n--;           // checks first, may run zero times

do {
  n++;
} while (n < 3);             // runs at least once
```

## for...of and for...in

```js
const letters = ["a", "b"];
for (const value of letters) console.log(value);             // a, b
for (const [i, value] of letters.entries()) console.log(i, value);

const user = { name: "Ann", age: 30 };
for (const key in user) console.log(key, user[key]);
for (const [key, value] of Object.entries(user)) console.log(key, value);
```

- `for...of` walks the **values** of anything iterable: arrays, strings, `Map`, `Set`.
- `for...in` walks the **keys** of an object, *including inherited ones*. Don't use it on arrays: keys are strings, and the order isn't what you mean.

## break, continue and labels

```js
outer: for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 3; col++) {
    if (col === 2) continue outer; // next row
    if (row === 2) break outer;    // leave both loops
    console.log(row, col);
  }
}
```

A label is rare but is the cleanest way to leave two loops at once. Usually, moving the loops into a function and using `return` is better.

## Which loop to choose

| Task | Use |
| --- | --- |
| Do something with every element | `for...of` |
| Build a new array | `map`, `filter` (see the arrays module) |
| Need to stop early | `for...of` with `break`, or `some` / `find` |
| A counter or a step other than 1 | `for` |
| Repeat until something happens | `while` |

Note that `forEach` can't be stopped with `break` and doesn't wait for `await`.

## Off-by-one errors

The last index is `length - 1`. Write `i < arr.length`, not `<=`. To walk backwards: `for (let i = arr.length - 1; i >= 0; i--)`. Going backwards is also the safe way to remove elements while looping, because the indexes you haven't visited don't shift.
