You asked a language model to read an invoice and answer in JSON. It mostly does: with a friendly text around it, prices as strings, and sometimes a wrong total.

- `Item`: `price` is positive; `quantity` is at least 1, and 1 by default;
- `Invoice`: `number` isn't empty; `currency` is `EUR`, `UAH` or `USD`, but accept `eur` as well; there is at least one item;
- if `total` isn't equal to the sum of the items, raise `ValueError("total is 99, but the items cost 10")` in a validator;
- `parse_invoice(text)` takes the part from the first `{` to the last `}`. Without one, it raises `InvoiceError("no JSON object found")`;
- a `ValidationError` becomes an `InvoiceError` with one line per problem, `place: message`: the place is joined by dots, and is `invoice` when it's empty.

Prices are `Decimal`, so `10.25 * 2` is exact. Such a message can go straight back to the model: "fix these problems".

## Expected output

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
