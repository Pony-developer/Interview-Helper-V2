A condition with a few flags can be checked **completely**. Write a small tool that proves a refactoring, or finds the case that breaks it.

- `rows(n)` returns all 2ⁿ rows of a truth table with n variables as arrays of booleans. The first row is all `true`, the last all `false`; the last variable changes fastest.
- `difference(f, g, n)` returns the first row in which `f` and `g` give different results, or `null` if there's none.

**Hint.** Row number `i` written in binary gives the values. A 0 bit stands for `true`, so that row 0 is all `true`.

## Expected output

```text
[[true,true],[true,false],[false,true],[false,false]]
32
null
[true,false]
[false,true,true]
null
```
