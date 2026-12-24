To predict a result, ask one question: **what does this operator want?** Not "what happens to the string", but "who is asking for it".

## The main table

| Where | Converts to |
| --- | --- |
| `-` `*` `/` `%` `**`, unary `+x` and `-x`, `++`, `--` | number |
| binary `+` | string if at least one side is a string; otherwise number |
| `<` `>` `<=` `>=` | number, unless both sides are strings |
| `==` `!=` | depends on the pair, mostly number |
| `===` `!==`, `switch` | converts nothing |
| `if` `while` `? :` `!` `&&` `\|\|` | boolean |
| `??` `?.` | nothing: they only look for `null` and `undefined` |
| `&` `\|` `^` `~` `<<` `>>` | a 32-bit integer |
| `` `${x}` `` | string |
| `obj[x]`, `x in obj` | string (or a symbol) |

## Plus: the algorithm

1. Both sides become primitives.
2. If at least one of them is a **string**, the other becomes a string too, and they are joined.
3. Otherwise both become numbers and are added.

```js
console.log(1 + null);        // 1
console.log(1 + undefined);   // NaN
console.log(true + true);     // 2
console.log("1" + null);      // 1null
console.log([1, 2] + [3]);    // 1,23
console.log([] + 1);          // 1 (it is a string)
```

Evaluation goes **from left to right**, so it matters where the first string appears:

```js
console.log(2 + 3 + " items");   // 5 items
console.log("items: " + 2 + 3);  // items: 23
console.log("5" + - "2");        // 5-2: the unary minus works first
```

## All other arithmetic is numeric

```js
console.log("6" / "2", "10" - 1, "3" * "4"); // 3 9 12
console.log([5] * 2, [] * 2, {} * 2);        // 10 0 NaN
let s = "5";
s++;
console.log(s, typeof s);     // 6 number
let t = "5";
t += 1;
console.log(t, typeof t);     // 51 string
```

`s++` and `s += 1` are not the same: the first is always numeric, the second is an ordinary plus.

## BigInt doesn't mix

`1n + 1` throws a TypeError: the language won't guess which precision to lose. Comparing is fine, though: `1n == 1` and `2n > 1` are true. And `1n + "1"` gives `"11"`, because the string rule applies.

## Logical operators don't return a boolean

`&&` and `||` convert an operand to a boolean only **to make a choice**, and return it as it was: `"a" && 5` is `5`. Only `!` really returns `true` or `false`.

## Hidden conversions

It isn't only operators:

```js
console.log([10, 9, 1].sort());       // [ 1, 10, 9 ]: compares as strings
console.log(isNaN("abc"));            // true: converts to a number first
console.log(Number.isNaN("abc"));     // false: converts nothing
console.log([null, undefined, 1].join("-")); // --1: empty, not "null"
const o = { 1: "a" };
console.log(o[1], o["1"], o[true]);   // a a undefined
console.log("7.9" | 0, ~~"abc");      // 7 0: a 32-bit integer
```

`Math.max("5", 3)`, `setTimeout(fn, "100")` and `"ab".repeat("2")` quietly convert their arguments to numbers as well.

## How to solve it in an interview

1. Add parentheses by precedence: unary first, then `* /`, then `+ -`, then comparisons.
2. Take **one** operator at a time, left to right.
3. For each one, name the type it wants and substitute the value from the table.

`+"3" + "4" * 2 + "5"` → `3 + 8 + "5"` → `11 + "5"` → `"115"`.

Read more: [Basic operators, maths](https://javascript.info/operators).
