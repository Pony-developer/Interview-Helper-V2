Every value in JavaScript has one of eight types. Seven are **primitive**, one is not.

| Type | Examples | `typeof` |
| --- | --- | --- |
| Number | `42`, `3.14`, `NaN`, `Infinity` | `"number"` |
| BigInt | `10n` | `"bigint"` |
| String | `"hi"`, `'hi'` | `"string"` |
| Boolean | `true`, `false` | `"boolean"` |
| Undefined | `undefined` | `"undefined"` |
| Null | `null` | `"object"` (a historical mistake) |
| Symbol | `Symbol("id")` | `"symbol"` |
| Object | `{}`, `[]`, functions, dates | `"object"` or `"function"` |

## Types belong to values

JavaScript is **dynamically typed**: a variable has no type of its own, the value inside it does.

```js
let x = 5;
console.log(typeof x); // number
x = "five";
console.log(typeof x); // string
```

## Primitives are immutable

You can't change a primitive, only replace it. String methods always return a new string:

```js
const word = "java";
word.toUpperCase();
console.log(word); // java: the result was thrown away
```

How can a primitive have methods at all? On the dot, the engine wraps it in a temporary object (`String`, `Number`…), calls the method and drops the wrapper. Never create these wrappers yourself: `new Boolean(false)` is an object and therefore truthy.

## undefined vs null

- `undefined` means "nobody has set this": a declared variable without a value, a missing property or argument, a function without `return`.
- `null` means "empty on purpose": you assign it yourself.

## Reliable type checks

```js
console.log(typeof null);            // object
console.log(Array.isArray([1]));     // true
console.log(Number.isInteger(5.0));  // true
const isObject = (v) => typeof v === "object" && v !== null;
```

`typeof` on a name that was never declared returns `"undefined"` instead of throwing, which makes it handy for feature detection: `typeof window !== "undefined"`.
