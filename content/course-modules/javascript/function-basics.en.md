## Three ways to write a function

```js
function add(a, b) {            // declaration
  return a + b;
}
const sub = function (a, b) {   // expression
  return a - b;
};
const mul = (a, b) => a * b;    // arrow
console.log(add(2, 3), sub(5, 1), mul(2, 4)); // 5 4 8
```

- A **declaration** is hoisted with its body: you can call it above the line where it is written.
- An **expression** exists only after its line runs.
- An **arrow** is short and has no own `this`, `arguments` or `new`. More on that in the module about `this`.

## Parameters and arguments

JavaScript doesn't check the number of arguments. Missing ones are `undefined`, extra ones are ignored.

```js
function greet(name = "guest", ...titles) {
  return [...titles, name].join(" ");
}
console.log(greet());                    // guest
console.log(greet("Franko", "Dr", "Prof")); // Dr Prof Franko
console.log(greet(undefined), greet(null)); // guest, then an empty string
```

- A **default** is used only for `undefined`, not for `null`. It is computed on every call, so `(list = [])` gives a fresh array each time.
- A **rest parameter** `...titles` collects the remaining arguments into a real array. It replaces the old array-like `arguments` object.

## Options object

More than two or three parameters? Pass an object and destructure it. Order stops mattering, and calls explain themselves:

```js
function createUser({ name, role = "user", active = true } = {}) {
  return `${name}:${role}:${active}`;
}
console.log(createUser({ name: "Ann", active: false })); // Ann:user:false
```

The `= {}` at the end allows calling `createUser()` without arguments.

## Returning

A function without `return` gives `undefined`. To return several values, return an object or an array and destructure it at the call.

A good function does one thing, has a verb in its name (`getUser`, `isValid`, `calcTotal`) and is short enough to read without scrolling.
