"Are these two values the same?" JavaScript has **four** answers to this question. They differ in three things only: type conversion, `NaN` and negative zero.

| | `==` | `===` | SameValueZero | `Object.is` |
| --- | --- | --- | --- | --- |
| `"1"` and `1` | `true` | `false` | `false` | `false` |
| `null` and `undefined` | `true` | `false` | `false` | `false` |
| `NaN` and `NaN` | `false` | `false` | **`true`** | **`true`** |
| `0` and `-0` | `true` | `true` | `true` | **`false`** |
| two different `{}` | `false` | `false` | `false` | `false` |

SameValueZero is a name from the specification. There is no function called that, but you use it every day.

## Who uses what

| Algorithm | Where it works |
| --- | --- |
| `===` | `switch`, `indexOf`, `lastIndexOf` |
| SameValueZero | `includes`, the keys of `Map`, the values of `Set`, `Map.groupBy` |
| `Object.is` | comparing dependencies and state in React, `Object.defineProperty` |

Hence the difference between two checks that look the same:

```js
const list = [1, NaN, 3];
console.log(list.indexOf(NaN));       // -1
console.log(list.includes(NaN));      // true
console.log(new Set([NaN, NaN]).size); // 1
```

## switch doesn't convert

```js
const input = "2";              // from a form
switch (input) {
  case 2: console.log("two"); break;
  default: console.log("other"); // other: "2" !== 2
}
```

## Keys: Map versus an object

An object converts a key to a string, `Map` doesn't:

```js
const obj = {};
obj[1] = "number";
obj["1"] = "string";
console.log(Object.keys(obj).length);  // 1: overwritten

const map = new Map([[1, "number"], ["1", "string"]]);
console.log(map.size, map.get("1"));   // 2 string
```

That is why an id from JSON (a number) and an id from the page address (a string) match in an object but not in a `Map`. Bring keys to one type when you put them in.

## Negative zero

`-0` appears when small negative numbers are rounded or something is multiplied by zero: `Math.round(-0.2)`, `0 * -5`. For `===` it is the same zero, so you notice it only where `Object.is` works:

```js
console.log(-0 === 0, Object.is(-0, 0));  // true false
console.log(1 / -0);                      // -Infinity
console.log(String(-0), JSON.stringify(-0)); // 0 0
```

This sometimes breaks `expect(result).toBe(0)` in tests. Add `+ 0`: `-0 + 0` gives `0`.

## Objects by contents

None of the four compares contents. The options are:

- compare a known field: `a.id === b.id`;
- compare the keys shallowly (state libraries do this);
- deeply: a function like `isDeepStrictEqual` from `node:util` or your own (the course has a "Deep equality" practice).

`JSON.stringify(a) === JSON.stringify(b)` depends on the order of keys and loses `undefined`, `Map` and dates. It is good for a quick attempt at most.

## What to choose

1. `===` by default.
2. `x == null` for "there is no value".
3. `Number.isNaN(x)` for `NaN`.
4. `Object.is` when `NaN` or `-0` really matter: in tests, caches, libraries.
