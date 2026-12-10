In JavaScript a function is a **value**. You can store it in a variable, put it in an array, pass it to another function and return it.

```js
const operations = {
  "+": (a, b) => a + b,
  "*": (a, b) => a * b,
};
console.log(operations["*"](6, 7)); // 42
```

## Callbacks

A function that you pass to be called later is a **callback**.

```js
function repeat(times, action) {
  for (let i = 0; i < times; i++) action(i);
}
repeat(3, (i) => console.log("step", i));
```

Mind the parentheses: `repeat(3, log)` passes the function, while `repeat(3, log())` calls it at once and passes its result. This is the most common beginner mistake with event handlers.

## Higher-order functions

A function that takes or returns another function is **higher-order**. It lets you separate *what* from *how*:

```js
const not = (fn) => (...args) => !fn(...args);
const isEven = (n) => n % 2 === 0;
const isOdd = not(isEven);
console.log([1, 2, 3].filter(isOdd)); // [ 1, 3 ]
```

## A trap: extra arguments

Array methods call your callback with `(element, index, array)`. A function that accepts more than one parameter can misread them:

```js
console.log(["10", "10", "10"].map(parseInt)); // [ 10, NaN, 2 ]
console.log(["10", "10", "10"].map(Number));   // [ 10, 10, 10 ]
```

`parseInt` took the index as the number base.

## Functions are objects

They have properties: `fn.name` and `fn.length` (the number of parameters before the first default one). You may add your own, for example a cache. And every function can be called in four ways: `fn()`, `obj.fn()`, `new fn()`, `fn.call(obj)`. The module about `this` explains the difference.
