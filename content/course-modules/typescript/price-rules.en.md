A shop builds prices from small rules. Each rule is a `PriceRule`: a function from a price to a new price. Write:

- `formatPrice`: the overloads are given. A number becomes the currency sign and two decimals (`₴5.00`); an array of numbers becomes an array of such strings. The currency defaults to `"UAH"`;
- `makeDiscount(percent)`: a rule that takes `percent` off and rounds to cents (`Math.round(price * (100 - percent)) / 100`);
- `minus(amount)`: a rule that subtracts a fixed amount but never goes below 0;
- `applyAll(price, ...rules)`: applies the rules left to right. With no rules the price stays the same.

## Expected output

```text
₴5.00
$1234.50
[ '€1.00', '€2.50' ]
180 74.99
200
0
42
```
