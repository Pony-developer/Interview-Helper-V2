**Conversion** is when you ask for another type: `Number("5")`. **Coercion** is when an operator does it for you: `"5" * 2`. The rules are fixed, and there are only three target types.

## To boolean

Eight values are **falsy**; everything else is truthy:

`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`

So `"0"`, `"false"`, `[]` and `{}` are all **truthy**.

## To number

| Value | Becomes |
| --- | --- |
| `undefined` | `NaN` |
| `null` | `0` |
| `true` / `false` | `1` / `0` |
| `""`, `"  "` | `0` |
| `" 42 "` | `42` |
| `"42px"` | `NaN` |

## To string

Almost what you expect: `String(null)` is `"null"`, `String([1, 2])` is `"1,2"`, `String({})` is `"[object Object]"`.

## The plus sign is special

Binary `+` adds numbers **or** joins strings. If either side becomes a string, it joins. All other arithmetic operators convert to numbers.

```js
console.log("5" + 2);      // 52
console.log("5" - 2);      // 3
console.log(1 + 2 + "3");  // 33  (left to right: 3 + "3")
console.log("1" + 2 + 3);  // 123
console.log([] + {});      // [object Object]
console.log(+"7" + 1);     // 8   (unary plus converts)
```

## === and ==

`===` compares without conversion. `==` converts first, mostly to numbers:

```js
console.log(0 == "");            // true
console.log("0" == false);       // true
console.log(null == undefined);  // true
console.log(null == 0);          // false
console.log(NaN == NaN);         // false
```

Use `===` everywhere. The one popular exception is `value == null`, a short check for "null or undefined".

## Comparing strings

`<` and `>` compare two strings character by character by their codes, so `"10" < "9"` and `"Z" < "a"` are both true. If only one side is a string, both become numbers: `"10" < 9` is false. For human alphabets use `a.localeCompare(b, "uk")`.

These are the basics. Every rule, step by step, is in the module "Type coercion: all the rules".
