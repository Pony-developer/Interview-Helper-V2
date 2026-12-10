`cached(fn)` remembers results by a single argument, but:

1. it recalculates results such as `0`, `""` or `null`;
2. it breaks on the argument `"constructor"`;
3. it confuses the number `1` with the string `"1"`, and one object with another.

Fix it. Two different objects are different arguments.

## Expected output

```text
calls: 1
string number string
1 2
```
