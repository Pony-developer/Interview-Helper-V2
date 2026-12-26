Ви попросили мовну модель прочитати рахунок і відповісти в JSON. Здебільшого так і є: з дружнім текстом довкола, з цінами-рядками, а подекуди й з неправильною сумою.

- `Item`: `price` додатна; `quantity` щонайменше 1, типово 1;
- `Invoice`: `number` не порожній; `currency` — `EUR`, `UAH` або `USD`, але приймайте й `eur`; є щонайменше одна позиція;
- якщо `total` не дорівнює сумі позицій, киньте у валідаторі `ValueError("total is 99, but the items cost 10")`;
- `parse_invoice(text)` бере частину від першої `{` до останньої `}`. Якщо її немає, кидає `InvoiceError("no JSON object found")`;
- `ValidationError` стає `InvoiceError` з одним рядком на проблему, `place: message`: частини місця з'єднано крапками, а порожнє місце — це `invoice`.

Ціни мають тип `Decimal`, тож `10.25 * 2` рахується точно. Таке повідомлення можна одразу повернути моделі: «виправ ці проблеми».

## Очікуваний результат

```text
INV-7 EUR 30.50 2
{"number":"INV-7","currency":"EUR","total":"30.50","items":[{"name":"Tokens","price":"10.25","quantity":2},{"name":"Support","price":"10","quantity":1}]}
---
invoice: Value error, total is 99, but the items cost 10
---
number: String should have at least 1 character
currency: Input should be 'EUR', 'UAH' or 'USD'
total: Field required
items.0.price: Input should be greater than 0
items.0.quantity: Input should be a valid integer, unable to parse string as an integer
---
items: List should have at least 1 item after validation, not 0
---
no JSON object found
```
