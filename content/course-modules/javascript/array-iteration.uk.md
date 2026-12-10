Ці методи замінюють більшість циклів. Кожен приймає колбек `(елемент, індекс, масив)`.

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

| Запитання | Метод | Повертає |
| --- | --- | --- |
| Змінити кожен елемент | `map` | новий масив тієї ж довжини |
| Лишити деякі | `filter` | новий коротший масив |
| Знайти один | `find`, `findLast` | елемент або `undefined` |
| Де він? | `findIndex`, `indexOf` | індекс або `-1` |
| Чи є хоч один? / Чи всі? | `some` / `every` | булеве; зупиняється раніше |
| Звести до одного значення | `reduce` | що завгодно |
| Просто щось зробити | `forEach` | `undefined` |
| Перетворити й розгорнути на рівень | `flatMap` | новий масив |

## reduce

`reduce` несе **акумулятор** від елемента до елемента:

```js
const total = orders.reduce((sum, o) => sum + o.sum, 0);
console.log(total); // 400
```

Завжди передавайте початкове значення. Без нього акумулятором стає перший елемент, а порожній масив кидає TypeError. Якщо `reduce` довший за три рядки, цикл `for...of` зазвичай зрозуміліший.

## Групування

```js
const byStatus = Object.groupBy(orders, (o) => (o.paid ? "paid" : "open"));
console.log(byStatus.paid.length, byStatus.open.length); // 2 1
```

## Дві помилки

- Забутий `return` у колбеку з дужками: `map((x) => { x * 2 })` дає масив із `undefined`.
- `map`, коли результат не потрібен. Для цього є `for...of` і `forEach`.

Для порожнього масиву `every` дає `true`, а `some` — `false`.
