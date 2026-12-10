A variable is a named label attached to a value. JavaScript has three keywords to declare one.

```js
const taxRate = 0.2; // can't be reassigned
let total = 100;     // can be reassigned
total = total + total * taxRate;
console.log(total);  // 120
```

## Which one to use

Use `const` by default, `let` when you must reassign, and never `var` in new code. A reader who sees `const` knows the name keeps pointing to the same value, which makes code easier to follow.

## const doesn't mean frozen

`const` fixes the **binding**, not the value. The contents of an object or array can still change:

```js
const cart = ["apple"];
cart.push("bread");   // fine: the same array
console.log(cart);    // [ 'apple', 'bread' ]
cart = [];            // TypeError: Assignment to constant variable.
```

## What is wrong with var

| | `var` | `let` / `const` |
| --- | --- | --- |
| Scope | the whole function | the nearest `{ }` block |
| Use before the declaration | `undefined` | ReferenceError |
| Declaring twice | allowed silently | SyntaxError |
| At the top level of a script | becomes a property of `window` | doesn't |

```js
if (true) {
  var a = 1;
  let b = 2;
}
console.log(a);        // 1: var ignores the block
console.log(typeof b); // "undefined": b lives only inside the block
```

## Assigning several values

```js
let x = 1, y = 2;
[x, y] = [y, x];    // swap without a temporary variable
console.log(x, y);  // 2 1
```

Assignment **copies the value** for primitives (numbers, strings, booleans) and **copies the reference** for objects. This difference explains many bugs, and the module on objects returns to it.
