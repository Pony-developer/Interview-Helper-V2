`<`, `>`, `<=` and `>=` have an algorithm of their own, **different from `==`**. That is why `null >= 0` is true while `null == 0` is false.

## The algorithm for a < b

1. Both sides become primitives (an object is asked for `valueOf` first, then `toString`).
2. If **both** are strings, they are compared character by character.
3. Otherwise both become numbers.
4. If either became `NaN`, the answer is `false`.

There is no exception for `null` and `undefined` here: they follow the general table, `0` and `NaN`.

```js
console.log("2" > 1);          // true   2 > 1
console.log("2" > "12");       // true   strings: "2" is after "1"
console.log("2" > 12);         // false  2 > 12
console.log(true > false);     // true   1 > 0
console.log("a" < 5, "a" > 5); // false false: "a" is NaN
console.log([2] > 1);          // true   "2" -> 2
console.log([1, 2] > 1);       // false  "1,2" -> NaN
```

## Strings: one character after another

Character codes are compared from the first one to the first difference. If one string ends earlier, it is the smaller one.

```js
console.log("ant" < "bee");      // true
console.log("bee" < "been");     // true: the shorter one is less
console.log("Z" < "a");          // true: capitals come first
console.log("10" < "9");         // true: "1" < "9"
console.log("є" > "я");          // true: not the alphabet!
console.log("є".localeCompare("я", "uk") < 0); // true: the alphabet
```

Two rules follow: convert numbers from a form **before** comparing them, and sort words for people with `localeCompare` or `Intl.Collator`. ISO dates are the exception: `"2026-02-01" < "2026-11-30"` compares correctly because every part has a fixed length.

## null and undefined

| Expression | Result | Why |
| --- | --- | --- |
| `null > 0` | `false` | `0 > 0` |
| `null >= 0` | `true` | `0 >= 0` |
| `null == 0` | `false` | `==` has a special rule for `null` |
| `undefined > 0` | `false` | `NaN` |
| `undefined >= 0` | `false` | `NaN` |
| `undefined == 0` | `false` | the special rule |
| `undefined == undefined` | `true` | the same type |
| `undefined >= undefined` | `false` | `NaN >= NaN` |

So `>=` doesn't mean "`>` or `==`". It is a separate operator: `a >= b` asks whether `a < b` is **not** so, and if there is a `NaN` anywhere, it answers `false`.

Dates show the same thing:

```js
const a = new Date(0);
const b = new Date(0);
console.log(a <= b, a >= b, a == b); // true true false
```

The first two compare numbers, the third one compares references.

## NaN breaks "the other way round"

```js
const age = Number("abc");
console.log(age < 18, age >= 18);  // false false
if (!(age < 18)) console.log("adult?!"); // printed
```

For `NaN` the negation `!(a < b)` isn't the same as `a >= b`. First check that the number really is a number, and only then compare.

## There are no chains

```js
console.log(1 < 2 < 3);  // true:  true < 3  -> 1 < 3
console.log(3 > 2 > 1);  // false: true > 1  -> 1 > 1
console.log(5 < 1 < 3);  // true:  false < 3 -> 0 < 3
```

Write `a < x && x < b`.

## Comparing with undefined in data

A missing field gives no error; it quietly falls out of both branches:

```js
const items = [{ price: 5 }, {}, { price: null }];
console.log(items.filter((i) => i.price < 10).length);  // 2: null is 0
console.log(items.filter((i) => i.price >= 10).length); // 0
```

The product without a price ended up nowhere, and the one with `null` became free. Check for presence explicitly: `i.price != null && i.price < 10`.

Read more: [Comparisons](https://javascript.info/comparison).
