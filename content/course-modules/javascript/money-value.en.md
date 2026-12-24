Teach the class `Money` to behave like a quantity:

- in a string (`` `${price}` ``) it shows the amount with two decimals and the currency: `12.50 UAH`;
- in maths and comparisons it behaves like a number;
- `equals(other)` compares the amount **and** the currency, because `==` between two objects compares references;
- `add(other)` returns a new `Money` and throws a `TypeError` with the text `UAH + USD` for different currencies.

Notice the last line of the check: a plain `+` doesn't see the currency. That is exactly why money is added with a method.

## Expected output

```text
12.50 UAH 50.00 UAH
true 37.5 50
12.50 UAH, 50.00 UAH
false true false
62.50 UAH
TypeError UAH + USD
no currency check: 25
```
