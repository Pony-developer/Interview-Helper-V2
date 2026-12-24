The catalogue filter behaves strangely: products disappear, the page after the first one is number eleven, and an unknown stock is shown as "sold out". Every value from a form is a **string**, and each of the six functions fell into a different coercion trap.

Fix the functions without changing the data or the check:

- `inRange(product, query)`: the price is between `min` and `max` as **numbers**;
- `nextPage(query)`: a number, the next page;
- `onlyInStock(query)`: whether the box is ticked; `"false"` means no;
- `isSoldOut(product)`: only when the stock is known and equals zero; `null` means "unknown";
- `sortedPrices(list)`: numbers in ascending order;
- `discountOf(query)`: a number, or `null` if the field is empty or isn't a number.

## Expected output

```text
[ 'pen', 'bag', 'cup' ]
2 false true
[ 'pen' ]
[ 9, 10, 95, 1000 ]
null 0 15 null
```
