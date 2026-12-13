Three classic integer puzzles with tricky edges.

1. `ReverseDigits(x)`: reverse the decimal digits, keeping the sign; return 0 when the result doesn't fit in an `int`. Build the result in a `long`: take `x % 10` and add it to `result * 10`, then `x /= 10`, until `x` is 0. C#'s `%` keeps the sign, so negative numbers work without `Math.Abs` (which throws for `int.MinValue`).
2. `ColumnTitle(n)`: spreadsheet column names: A…Z, then AA…AZ, BA… It's base 26 without a zero digit, so subtract 1 **before** taking `n % 26` on every step, and build the string from the end.
3. `RomanToInt(s)`: add the value of each symbol, but **subtract** it when a larger symbol follows (`IV` = 4, `CM` = 900).

## Expected output

```text
321 -21 0 0 -2143847412 0
A Z AA AB AZ ZY ZZ AAA XFD
3 58 1994 4 42 3999
```
