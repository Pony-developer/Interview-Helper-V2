A function in JavaScript is an object that can be called. So it has properties, it can be passed around, stored in a `Map` and even given fields of your own.

## name and length

```js
const sum = (a, b) => a + b;
const api = { load() {}, save: function () {} };
console.log(sum.name, api.load.name, api.save.name); // sum load save
console.log(sum.length);                             // 2
console.log(((a, b = 1, ...rest) => {}).length);     // 1
```

- The engine takes `name` from the place where the function was assigned. It is the name you see in an error's stack.
- `length` is the number of parameters **before** the first one with a default value or the rest parameter. Currying relies on it, and Express recognises an error handler by its four parameters.

## Properties of your own

```js
function track() {
  track.calls = (track.calls ?? 0) + 1;
}
track();
track();
console.log(track.calls); // 2
```

A property is **not a variable**: `track.calls` and a local `calls` have nothing in common. Compared with a closure the difference is access: a property can be seen and changed from outside, a variable in a closure only from inside.

This is how libraries give their main function extra methods: `$()` and `$.ajax()`, `test()` and `test.each()`.

## A named function expression

```js
const factorial = function fact(n) {
  return n <= 1 ? 1 : n * fact(n - 1);
};
console.log(factorial(5));  // 120
console.log(typeof fact);   // undefined here: the name lives only inside
```

Why have an inner name when there is `factorial`? Because somebody may overwrite the outer variable:

```js
let hello = function (name) {
  return name ? `Hi, ${name}` : hello("guest");
};
const copy = hello;
hello = null;
try {
  copy();
} catch (e) {
  console.log(e.name);   // TypeError: hello is null
}

let safe = function inner(name) {
  return name ? `Hi, ${name}` : inner("guest");
};
const copy2 = safe;
safe = null;
console.log(copy2());    // Hi, guest
```

The inner name can't be reassigned and isn't visible outside. It also appears in the call stack instead of `anonymous`.

A declaration (`function f() {}`) has no inner name: it has one name for everything.

Read more: [Function object, NFE](https://javascript.info/function-object).
