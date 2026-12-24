`==` doesn't "compare loosely": it runs a precise algorithm. It looks for a common language for each pair of types, and that language is nearly always **numbers**.

## The algorithm for a == b

Take the first rule that fits:

| No. | Pair | What happens |
| --- | --- | --- |
| 1 | the same type | like `===` |
| 2 | `null` and `undefined` | `true` |
| 3 | `null` or `undefined` with anything else | `false`, **no conversion** |
| 4 | number and string | string → number |
| 5 | BigInt and string | string → BigInt |
| 6 | boolean and anything | boolean → number, start again |
| 7 | object and primitive | object → primitive, start again |
| 8 | BigInt and number | their mathematical values are compared |
| 9 | the rest (a symbol and a number, for example) | `false` |

Notice what isn't there: `==` **never converts to a boolean** and never turns a number into a string.

## Step by step

```js
console.log("5" == 5);        // true   rule 4: 5 == 5
console.log("" == 0);         // true   rule 4: 0 == 0
console.log("abc" == 0);      // false  rule 4: NaN == 0
console.log(true == "1");     // true   rule 6: 1 == "1", then rule 4
console.log(true == "true");  // false  rule 6: 1 == "true" -> 1 == NaN
console.log(null == 0);       // false  rule 3
console.log(null == false);   // false  rule 3 again
console.log([5] == 5);        // true   rule 7: "5" == 5
console.log([1, 2] == "1,2"); // true   rule 7: "1,2" == "1,2"
console.log(1n == "1");       // true   rule 5
```

## The trap: == true

`if (value == true)` doesn't ask "is value truthy?" but "does it equal **one**?":

```js
const answer = "yes";
if (answer) console.log("truthy");               // truthy
if (answer == true) console.log("never printed"); // "yes" -> NaN, true -> 1
```

It happens the other way round too: `[] == false` is true, although `[]` is a truthy value. These are two different questions: `if` looks at the list of falsy values, `==` calculates.

## This equality isn't transitive

If `a == b` and `b == c`, is `a == c`? With `==`, not necessarily:

```js
console.log("" == 0, 0 == "0", "" == "0"); // true true false
```

The first two pairs are compared as numbers, but the last one is two strings, so rule 1 applies. That alone is reason enough not to use `==` for searching or sorting.

## Two objects

By rule 1 objects are compared **by reference**, and nothing is converted:

```js
console.log([] == [], {} == {});          // false false
const a = [1];
const b = a;
console.log(a == b);                      // true: the same object
console.log(new Date(0) == new Date(0));  // false
```

Compare dates with `a.getTime() === b.getTime()`.

## NaN

`NaN` equals nothing, not even itself. So `x !== x` is true only for `NaN`, and the proper check is `Number.isNaN(x)`.

## Cheat sheet

| | `0` | `""` | `"0"` | `false` | `null` | `undefined` | `[]` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `0` | ✓ | ✓ | ✓ | ✓ | · | · | ✓ |
| `""` | ✓ | ✓ | · | ✓ | · | · | ✓ |
| `"0"` | ✓ | · | ✓ | ✓ | · | · | · |
| `false` | ✓ | ✓ | ✓ | ✓ | · | · | ✓ |
| `null` | · | · | · | · | ✓ | ✓ | · |

The whole table follows from the nine rules. Try to explain the cell `"0" == []`: the array becomes `""`, and `"0"` and `""` are different strings.

## When == is fine

One case is widely accepted: `value == null` catches both `null` and `undefined`, but not `0` or `""`. Everywhere else write `===` and convert the type explicitly **before** comparing.

Read more: [Comparisons](https://javascript.info/comparison).
