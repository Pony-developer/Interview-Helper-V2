Побудуйте три графіки в Matplotlib. Картинки ви тут не побачите: перевірки читають намальоване з об'єкта `Axes`. Скопіюйте готовий код на свій комп'ютер і подивіться.

- `bar_chart(totals, title, label)`: горизонтальні стовпчики для Series, **найбільший угорі** (`barh` малює знизу вгору), заголовок, `label` як назва осі x, яка починається з 0. Поставте число біля кожного стовпчика: це робить `ax.bar_label`;
- `line_chart(table, title)`: лінія для кожного стовпця таблиці з його назвою як `label` і легенда;
- `histogram(values, edges, title)`: гістограма із заданими межами. Значення понад останню межу до неї не потрапляють. Не приховуйте цього: якщо такі є, додайте через `ax.text` напис на кшталт `"2 more above 15"`. Із `transform=ax.transAxes` координати йдуть від 0 до 1.

Кожна функція створює власний figure й повертає `ax`.

## Очікуваний результат

```text
['Lviv', 'Odesa', 'Dnipro', 'Kyiv'] [40, 65, 80, 120]
title: Kyiv orders the most | x: orders
starts from zero: True
numbers on the bars: ['40', '65', '80', '120']
['right', 'wrong'] ['right', 'wrong']
bars: [4, 1, 2] | note: 2 more above 15
charts are independent: 3
```
