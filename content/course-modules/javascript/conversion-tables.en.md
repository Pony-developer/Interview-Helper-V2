There are many types but only three conversions: **to string**, **to number** and **to boolean**. Learn these three tables, and the rest of the module is only about *which* operator starts *which* of them.

This lecture is about primitives. An object first becomes a primitive and then follows the same tables (it has a lecture of its own).

## To string: String(value)

| Value | String |
| --- | --- |
| `null`, `undefined`, `true` | `"null"`, `"undefined"`, `"true"` |
| `42`, `-0`, `1e21` | `"42"`, `"0"`, `"1e+21"` |
| `10n` | `"10"` (no `n`) |
| `Symbol("id")` | `"Symbol(id)"`, but only explicitly |

```js
const id = Symbol("id");
console.log(String(id));        // Symbol(id)
try {
  console.log("key: " + id);    // implicit conversion is forbidden
} catch (e) {
  console.log(e.name);          // TypeError
}
```

## To number: Number(value)

| Value | Number |
| --- | --- |
| `undefined` | `NaN` |
| `null` | `0` |
| `true` / `false` | `1` / `0` |
| `10n` | `10` |
| `Symbol()` | TypeError |
| a string | by the rules below |

A **string** first loses the spaces, tabs and line breaks at its ends. Then:

| String | Number | Why |
| --- | --- | --- |
| `""`, `"  \n"` | `0` | nothing left |
| `" 42 "` | `42` | the ends are trimmed |
| `"1e3"`, `"0x1f"`, `"0b11"` | `1000`, `31`, `3` | allowed notations |
| `"Infinity"` | `Infinity` | spelled exactly like this |
| `"12px"`, `"1 000"`, `"1,5"`, `"1_000"` | `NaN` | there is an extra character |

Remember the pair people get wrong most often: **`null` → `0`, but `undefined` → `NaN`**.

## Number or parseInt

`Number` needs the **whole** string to be a number. `parseInt` and `parseFloat` read from the left as far as they can and drop the rest.

| String | `Number` | `parseInt(…, 10)` | `parseFloat` |
| --- | --- | --- | --- |
| `"12px"` | `NaN` | `12` | `12` |
| `"3.99"` | `3.99` | `3` | `3.99` |
| `""` | `0` | `NaN` | `NaN` |
| `"1e3"` | `1000` | `1` | `1000` |
| `"px12"` | `NaN` | `NaN` | `NaN` |

`parseInt` first converts its argument **to a string**, which explains two famous traps:

```js
console.log(parseInt(0.0000005));           // 5: the string is "5e-7"
console.log(["1", "2", "3"].map(parseInt)); // [ 1, NaN, NaN ]
```

In the second one `map` passes the index as the second argument, and that is the radix: `parseInt("2", 1)`, `parseInt("3", 2)`. Write `.map(Number)`.

So: use `Number` for form data and `parseFloat` for `"16px"` from styles.

## To boolean: Boolean(value)

The only conversion without any calculation: there is a list of falsy values, and everything else is truthy.

`false`, `0`, `-0`, `0n`, `NaN`, `""`, `null`, `undefined`

```js
console.log(Boolean("0"), Boolean("false"), Boolean(" ")); // true true true
console.log(Boolean([]), Boolean({}), Boolean(new Boolean(false))); // true true true
```

All objects are truthy, and nobody asks the object's methods here. So test an empty array with `list.length`, not with `if (list)`.

## Explicit or implicit

| I want | Explicit | Short |
| --- | --- | --- |
| a string | `String(x)` | `` `${x}` `` |
| a number | `Number(x)` | `+x` |
| a boolean | `Boolean(x)` | `!!x` |

They differ in small things: `Number(10n)` gives `10`, but `+10n` throws a TypeError. `String(symbol)` works, a template literal doesn't.

Read more: [Type Conversions](https://javascript.info/type-conversions).
