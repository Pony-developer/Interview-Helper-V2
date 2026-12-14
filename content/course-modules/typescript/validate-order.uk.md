Інтернет-магазин надсилає замовлення у вашу інтеграцію як JSON. Перевірте їх **один раз**, на межі, і дайте решті коду надійний `Order`. `OrderId` і `Email` — брендовані рядки: створювати їх можуть лише `asOrderId` і `asEmail`.

- `isRecord(value)`: type guard для «звичайного об'єкта» (не `null` і не масив);
- `asOrderId(value)`: `ORD-`, а за ним цифри, інакше киньте `Error("Not an order id: <value>")`;
- `asEmail(value)`: щось на кшталт `name@domain.tld`; повертає його **малими літерами**; інакше кидає виняток;
- `parseOrder(input)`: повертає `{ ok: true, value }` або `{ ok: false, errors }` з **усіма** проблемами в такому порядку й з такими текстами:
  - не звичайний об'єкт → лише `order: expected an object`;
  - `id: expected ORD-<number>`, `customer: expected an email`;
  - `lines: expected at least one line` для відсутнього чи порожнього масиву; інакше для кожного рядка: `lines[1]: expected an object` або для його полів `lines[0].sku: expected a non-empty string`, `lines[0].qty: expected a positive integer`, `lines[0].price: expected a number >= 0`;
  - `note: expected a string`, коли примітка є, але це не рядок.

  Невідомі поля (як-от `extra`) відкидаються. `note` додається лише тоді, коли вона є.

## Очікуваний результат

```text
{
  ok: true,
  value: {
    id: 'ORD-1042',
    customer: 'ann@contoso.com',
    lines: [
      { sku: 'T-1', qty: 2, price: 45.5 },
      { sku: 'M-2', qty: 1, price: 199 }
    ]
  }
}
290
{
  ok: false,
  errors: [
    'id: expected ORD-<number>',
    'customer: expected an email',
    'lines[0].sku: expected a non-empty string',
    'lines[0].qty: expected a positive integer',
    'lines[0].price: expected a number >= 0',
    'lines[1]: expected an object',
    'note: expected a string'
  ]
}
{ ok: false, errors: [ 'lines: expected at least one line' ] }
{ ok: false, errors: [ 'order: expected an object' ] } { ok: false, errors: [ 'order: expected an object' ] }
Not an order id: 7
```
