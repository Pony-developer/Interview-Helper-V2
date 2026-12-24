Write `plus(a, b)` that works exactly like the binary `+`. You may use `+` itself only between two numbers or two strings.

1. `toPrimitive(value, hint)`: returns a primitive unchanged. For an object it calls `value[Symbol.toPrimitive](hint)` if there is such a method. Otherwise it tries `valueOf`, then `toString` (the other way round for the hint `"string"`). If there is no primitive, it throws a `TypeError`.
2. `plus` converts both sides with the hint `"default"` and then joins strings or adds numbers.

There are no symbols or BigInts in the check.

## Expected output

```text
256 pairs, 0 mistakes
6 21 4
5 UAH three 3
TypeError
```
