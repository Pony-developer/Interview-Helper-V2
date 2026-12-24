Operators can't calculate with objects. When an object gets into an expression, the engine asks it to "become a primitive". Converting an object **always gives a primitive**, not necessarily the type you need.

## Three hints

Along with the request the engine says what it would prefer:

| Hint | Who gives it |
| --- | --- |
| `"string"` | `` `${obj}` ``, `String(obj)`, `other[obj]` |
| `"number"` | `Number(obj)`, `+obj`, `-` `*` `/`, `<` `>` |
| `"default"` | binary `+`, `==` with a primitive |

`"default"` means "I don't know which is better": plus can do both. Note that `<` and `>` give `"number"`, although they can compare strings too. That is for historical reasons.

There is no `"boolean"` hint: all objects are truthy.

## The algorithm

1. If there is a method `obj[Symbol.toPrimitive]`, call it with the hint. Nothing else is needed.
2. Otherwise, for `"string"`: `toString()`, and if it gave no primitive, `valueOf()`.
3. For `"number"` and `"default"` the other way round: `valueOf()`, then `toString()`.
4. If there is still no primitive, a TypeError.

```js
const spy = {
  [Symbol.toPrimitive](hint) {
    console.log("hint:", hint);
    return hint === "string" ? "str" : 7;
  },
};
console.log(`${spy}`);   // hint: string, str
console.log(spy * 2);    // hint: number, 14
console.log(spy + 1);    // hint: default, 8
console.log(spy > 5);    // hint: number, true
console.log(spy == 7);   // hint: default, true
```

## What built-in objects do

The `valueOf()` of a plain object returns **the object itself**. That is not a primitive, so the result is ignored and `toString()` gets its turn.

| Object | `toString()` | Consequence |
| --- | --- | --- |
| `{}` | `"[object Object]"` | `{} * 1` is `NaN` |
| `[]` | `""` | `[] * 1` is `0` |
| `[7]` | `"7"` | `[7] * 1` is `7` |
| `[1, 2]` | `"1,2"` | `[1, 2] * 1` is `NaN` |
| a function | its code | `fn + ""` shows the text |
| `new Date()` | the date in words | a special case |

`Date` is the only common type with a `Symbol.toPrimitive` of its own, and it treats `"default"` as a string:

```js
const d = new Date(5);
console.log(d - 2);          // 3: number
console.log(typeof (d + 2)); // string: default
console.log(+d);             // 5
```

So the difference between dates is simply `end - start`, but `date + 1000` gives a string. Write `date.getTime() + 1000`.

## Two conversions in a row

The object returned a primitive of the wrong type? Then the ordinary rules of the operator go on:

```js
const two = { toString() { return "2"; } };
console.log(two * 2);   // 4:  "2" * 2 -> 2 * 2
console.log(two + 2);   // 22: "2" + 2 -> a string is here, so join
```

This explains all the wonders of arrays: `[2] * [3]` → `"2" * "3"` → `6`, while `[2] + [3]` → `"2" + "3"` → `"23"`.

## Only a primitive may be returned

If `toString` or `valueOf` returns an object, it is silently ignored (old behaviour). `Symbol.toPrimitive` is stricter: a TypeError at once. An object without a prototype gives a TypeError too, because it has no methods:

```js
const bare = Object.create(null);
try {
  console.log("value: " + bare);
} catch (e) {
  console.log(e.message); // Cannot convert object to primitive value
}
```

## What to do with this

- For logs and debugging a single `toString()` is enough: it works for every hint.
- `Symbol.toPrimitive` suits **quantities**: money, durations, versions, which are natural to compare with `<`.
- Don't load `+` with logic. A method like `price.add(tax)` is clearer than magic and can check the currency.

Read more: [Object to primitive conversion](https://javascript.info/object-toprimitive).
