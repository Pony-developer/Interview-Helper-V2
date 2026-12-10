All ordinary numbers are 64-bit floating point (IEEE 754). There is no separate integer type.

## Why 0.1 + 0.2 isn't 0.3

```js
console.log(0.1 + 0.2);          // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);  // false
```

In binary, 0.1 is an endless fraction, just like 1/3 in decimal, so it is stored rounded. Two ways to live with that:

```js
const same = (a, b) => Math.abs(a - b) < Number.EPSILON;
console.log(same(0.1 + 0.2, 0.3));  // true
const priceInCents = 1999;          // money: count whole cents
```

## Special values

- `NaN` ("not a number") is the result of failed maths: `Number("abc")`. It is the only value not equal to itself, so check it with `Number.isNaN(x)`.
- `Infinity` is what `1 / 0` gives. Division by zero doesn't throw.
- `-0` exists; `0 === -0` is true, and only `Object.is(0, -0)` tells them apart.

## Safe integers

Integers are exact only up to `Number.MAX_SAFE_INTEGER` (2⁵³ − 1). Beyond that, use BigInt:

```js
console.log(9007199254740991 + 2);    // 9007199254740992 (wrong)
console.log(9007199254740991n + 2n);  // 9007199254740993n
```

BigInt can't be mixed with numbers in arithmetic: `1n + 1` throws a TypeError. Large database IDs should travel as strings, because `JSON.parse` would round them.

## Parsing and rounding

```js
console.log(Number("12px"), parseInt("12px", 10)); // NaN 12
console.log(Number(""));                 // 0, a frequent surprise
console.log((2.345).toFixed(1));         // "2.3": a string!
console.log(Math.trunc(-4.7), Math.floor(-4.7)); // -4 -5
console.log(Math.round(2.5), Math.round(-2.5));  // 3 -2
console.log(1_000_000);                  // 1000000
```

A random integer from `min` to `max` inclusive:

```js
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
```

`Math.random` is predictable, so for passwords and tokens use `crypto.getRandomValues` or `crypto.randomUUID`.
