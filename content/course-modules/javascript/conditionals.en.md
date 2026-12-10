## if / else

```js
const age = 20;
if (age < 13) {
  console.log("child");
} else if (age < 18) {
  console.log("teen");
} else {
  console.log("adult"); // adult
}
```

The condition is converted to boolean, so `if (list.length)` means "if the list isn't empty". Careful with numbers: `if (count)` is false for a perfectly valid `0`.

## Early return beats nesting

A function reads best when special cases leave first and the main path isn't indented:

```js
function shippingCost(order) {
  if (!order) return 0;
  if (order.total > 1000) return 0;
  if (order.express) return 150;
  return 80;
}
```

## Ternary

`condition ? a : b` is an **expression**: it produces a value, so it fits inside other expressions. Use it for short choices and don't nest it.

```js
const n = 5;
const label = n === 1 ? "item" : "items";
```

## switch

`switch` compares with `===`. Without `break`, execution **falls through** into the next case: useful for grouping, a bug anywhere else.

```js
function daysIn(month) {
  switch (month) {
    case 2:
      return 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}
console.log(daysIn(9)); // 30
```

All cases share **one** block scope. If two cases declare the same `const`, wrap each in `{ }`.

## Often better: a lookup object

```js
const prices = { small: 10, medium: 15, large: 20 };
const price = prices["medium"] ?? 0;
console.log(price); // 15
```

When a switch only maps a key to a value, an object or a `Map` is shorter and can be extended without touching the logic.
