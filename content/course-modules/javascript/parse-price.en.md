Form fields always contain strings. Write `parsePrice(input)`:

- trims the text and accepts a comma as the decimal separator (`"12,50"`);
- returns a number rounded to 2 decimals;
- returns `null` for empty, missing (`null`/`undefined`), negative or non-numeric input.

Then write `withDefault(price, fallback)`, which returns `fallback` only when the price is `null` or `undefined`. A price of `0` is valid.

## Expected output

```text
"100" -> 100
" 12,50 " -> 12.5
"3.14159" -> 3.14
"" -> null
"   " -> null
"abc" -> null
"-5" -> null
"0" -> 0
null -> null
undefined -> null
0 99
```
