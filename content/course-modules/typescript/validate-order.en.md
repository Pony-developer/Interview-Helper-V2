An online shop posts orders to your integration as JSON. Check them **once**, at the border, and give the rest of the code a trusted `Order`. `OrderId` and `Email` are branded strings: only `asOrderId` and `asEmail` may create them.

- `isRecord(value)`: a type guard for "a plain object" (not `null`, not an array);
- `asOrderId(value)`: `ORD-` followed by digits, otherwise throw `Error("Not an order id: <value>")`;
- `asEmail(value)`: like `name@domain.tld`; returns it in **lower case**; otherwise throws;
- `parseOrder(input)`: returns `{ ok: true, value }` or `{ ok: false, errors }` listing **every** problem, in this order and with these texts:
  - not a plain object → only `order: expected an object`;
  - `id: expected ORD-<number>`, `customer: expected an email`;
  - `lines: expected at least one line` for a missing or empty array; otherwise per line: `lines[1]: expected an object`, or for its fields `lines[0].sku: expected a non-empty string`, `lines[0].qty: expected a positive integer`, `lines[0].price: expected a number >= 0`;
  - `note: expected a string` when a note is present but isn't a string.

  Unknown fields (like `extra`) are dropped. `note` is included only when it is present.

## Expected output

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
