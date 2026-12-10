Напишіть `checkout(items, promos)`. `items` — масив `{ name, price, qty }`. Акції діють у порядку масиву:

- `{ type: "threeForTwo", name }`: кожна третя одиниця товару безкоштовна;
- `{ type: "percent", value, from }`: знижка на всю суму, якщо сума на цю мить не менша за `from`;
- `{ type: "fixed", value }`: мінус стала сума, але підсумок не опускається нижче 0.

Поверніть `{ total, saved }`, округлені до 2 знаків. Невідома акція ігнорується.

## Очікуваний вивід

```text
{ total: 379.99, saved: 0 }
{ total: 299.99, saved: 80 }
{ total: 299.99, saved: 80 }
{ total: 291.99, saved: 88 }
{ total: 0, saved: 379.99 }
```
