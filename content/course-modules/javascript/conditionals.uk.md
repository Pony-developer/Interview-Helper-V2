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

Умова перетворюється на булеве, тож `if (list.length)` означає «якщо список не порожній». Обережно з числами: `if (count)` хибне для цілком чинного `0`.

## Ранній вихід кращий за вкладеність

Функція читається найлегше, коли особливі випадки виходять першими, а основний шлях не має відступів:

```js
function shippingCost(order) {
  if (!order) return 0;
  if (order.total > 1000) return 0;
  if (order.express) return 150;
  return 80;
}
```

## Тернарний оператор

`умова ? a : b` — це **вираз**: він дає значення, тож вбудовується в інші вирази. Вживайте його для коротких виборів і не вкладайте один в одного.

```js
const n = 5;
const label = n === 1 ? "item" : "items";
```

## switch

`switch` порівнює через `===`. Без `break` виконання **провалюється** в наступний case: для групування це зручно, а деінде — баг.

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

Усі case мають **одну спільну** блокову область видимості. Якщо два з них оголошують однаковий `const`, загорніть кожен у `{ }`.

## Часто краще: об'єкт-довідник

```js
const prices = { small: 10, medium: 15, large: 20 };
const price = prices["medium"] ?? 0;
console.log(price); // 15
```

Коли switch лише зіставляє ключ зі значенням, об'єкт чи `Map` коротший і розширюється без змін у логіці.
