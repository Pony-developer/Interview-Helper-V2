## Symbols

A symbol is a unique value, used as a property key that can't collide with anything.

```js
const id = Symbol("id");
const user = { name: "Ann", [id]: 7 };
console.log(user[id]);                        // 7
console.log(Object.keys(user));               // [ 'name' ]: hidden
console.log(Symbol("id") === Symbol("id"));   // false: always unique
console.log(Symbol.for("x") === Symbol.for("x")); // true: global registry
```

A library can mark your object with its own symbol without any risk of overwriting your fields. Symbols are skipped by `for...in`, `Object.keys` and `JSON.stringify`, but not secret: `Object.getOwnPropertySymbols` shows them.

## Well-known symbols

Built-in symbols let an object plug into the language:

| Symbol | Lets you customise |
| --- | --- |
| `Symbol.iterator` | `for...of` and spread |
| `Symbol.asyncIterator` | `for await...of` |
| `Symbol.toPrimitive` | conversion to a number or string |
| `Symbol.hasInstance` | `instanceof` |
| `Symbol.toStringTag` | the text of `Object.prototype.toString` |

## How objects become primitives

When an operator needs a primitive, JavaScript asks the object with a **hint**:

- `"string"`: template literals, `String(obj)`, property keys;
- `"number"`: maths, `<` and `>`, `Number(obj)`;
- `"default"`: binary `+` and `==`.

It calls `obj[Symbol.toPrimitive](hint)` if there is one. Otherwise, for `"string"` it tries `toString` and then `valueOf`; for the others, `valueOf` and then `toString`.

```js
const money = {
  amount: 50,
  currency: "UAH",
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? `${this.amount} ${this.currency}` : this.amount;
  },
};
console.log(`${money}`);  // 50 UAH
console.log(money + 10);  // 60
console.log(money > 40);  // true
```

This is also why `new Date() - start` gives milliseconds: dates turn into numbers. And why `[] + []` is an empty string: both arrays become `""`.
