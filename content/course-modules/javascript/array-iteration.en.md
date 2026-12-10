These methods replace most loops. Each takes a callback `(element, index, array)`.

```js
const orders = [
  { id: 1, sum: 120, paid: true },
  { id: 2, sum: 80, paid: false },
  { id: 3, sum: 200, paid: true },
];
console.log(orders.map((o) => o.sum));             // [ 120, 80, 200 ]
console.log(orders.filter((o) => o.paid).length);  // 2
console.log(orders.find((o) => o.sum > 100).id);   // 1
console.log(orders.some((o) => !o.paid));          // true
console.log(orders.every((o) => o.sum > 50));      // true
```

| Question | Method | Returns |
| --- | --- | --- |
| Change every element | `map` | a new array of the same length |
| Keep some | `filter` | a new shorter array |
| Find one | `find`, `findLast` | the element or `undefined` |
| Where is it? | `findIndex`, `indexOf` | an index or `-1` |
| Is there any? / Are all? | `some` / `every` | a boolean; stops early |
| Combine into one value | `reduce` | anything |
| Just do something | `forEach` | `undefined` |
| Map and flatten one level | `flatMap` | a new array |

## reduce

`reduce` carries an **accumulator** from element to element:

```js
const total = orders.reduce((sum, o) => sum + o.sum, 0);
console.log(total); // 400
```

Always pass the initial value. Without it, the first element becomes the accumulator, and an empty array throws a TypeError. If a `reduce` takes more than three lines, a `for...of` loop is usually clearer.

## Grouping

```js
const byStatus = Object.groupBy(orders, (o) => (o.paid ? "paid" : "open"));
console.log(byStatus.paid.length, byStatus.open.length); // 2 1
```

## Two mistakes

- Forgetting `return` in a callback with braces: `map((x) => { x * 2 })` gives an array of `undefined`.
- Using `map` when you don't need the result. That is what `for...of` and `forEach` are for.

`every` on an empty array is `true`, and `some` is `false`.
