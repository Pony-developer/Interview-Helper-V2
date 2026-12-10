## Logical operators return values, not booleans

`a || b` gives the first **truthy** operand, `a && b` the first **falsy** one, or the last operand if none matches. Evaluation stops as soon as the answer is known (**short-circuiting**).

```js
console.log("" || "guest");        // guest
console.log("Ann" && "logged in"); // logged in
console.log(0 && neverCalled());   // 0: the function isn't called
```

## ?? instead of || for defaults

`||` replaces every falsy value, including a valid `0` or `""`. The nullish operator `??` replaces only `null` and `undefined`.

```js
const settings = { volume: 0 };
console.log(settings.volume || 50);  // 50, a bug: 0 is a real setting
console.log(settings.volume ?? 50);  // 0
```

`??` can't be mixed with `||` or `&&` without parentheses: that is a SyntaxError by design.

## Optional chaining

```js
const user = { address: null };
console.log(user.address?.city);   // undefined instead of a TypeError
console.log(user.getName?.());     // undefined: calls only if it exists
console.log(user.tags?.[0]);       // undefined
```

Don't put `?.` everywhere. If `user` must exist, let the error happen: silent `undefined` hides bugs.

## Assignment shortcuts

```js
let n = 10;
n += 5;        // 15
n ??= 1;       // assigns only if null/undefined
n ||= 1;       // assigns only if falsy
n &&= n * 2;   // assigns only if truthy
console.log(n);       // 30
console.log(2 ** 10); // 1024
console.log(-7 % 3);  // -1: the sign follows the left operand
```

## Increment: before or after

`i++` returns the old value, `++i` returns the new one. Avoid them inside larger expressions.

## Precedence

Multiplication goes before addition, comparison before `&&`, `&&` before `||`. When in doubt, add parentheses; nobody should need a table to read your code.

## Bitwise operators

`&`, `|`, `^`, `~`, `<<`, `>>` work on 32-bit integers. You meet them in permission flags: `if (flags & CAN_EDIT)`.
