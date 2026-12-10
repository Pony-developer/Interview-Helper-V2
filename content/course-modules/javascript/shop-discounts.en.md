Write `checkout(items, promos)`. `items` is an array of `{ name, price, qty }`. Promos apply in the order of the array:

- `{ type: "threeForTwo", name }`: each third unit of the product is free;
- `{ type: "percent", value, from }`: a discount on the whole sum, if the sum at that moment is at least `from`;
- `{ type: "fixed", value }`: minus a fixed sum, but the total never goes below 0.

Return `{ total, saved }`, rounded to 2 decimals. An unknown promo is ignored.

## Expected output

```text
{ total: 379.99, saved: 0 }
{ total: 299.99, saved: 80 }
{ total: 299.99, saved: 80 }
{ total: 291.99, saved: 88 }
{ total: 0, saved: 379.99 }
```
