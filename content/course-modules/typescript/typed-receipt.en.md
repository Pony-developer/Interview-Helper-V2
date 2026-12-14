A shop sends you a cart: a list of `Item` objects. `discount` is optional and is a percentage. Write:

- `lineTotal(item)`: `price × qty`, minus the discount if there is one, rounded to cents (`Math.round(x * 100) / 100`);
- `receipt(items, currency)`: one line per item in the form `Tea x2: 91.00 UAH`, then `Total: <sum> <currency>`. Amounts have exactly two decimals. An empty cart gives `["Nothing to pay"]`.

Keep the types from the starter: `Currency` allows only `"UAH"` and `"USD"`.

## Expected output

```text
91 108 449.98
Tea x2: 91.00 UAH
Cake x1: 108.00 UAH
Mug x3: 449.98 UAH
Total: 648.98 UAH
Pen x5: 6.00 USD
Total: 6.00 USD
[ 'Nothing to pay' ]
```
