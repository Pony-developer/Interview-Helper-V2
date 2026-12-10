Write `calc(text)` without `eval` and `new Function`:

- numbers (also decimal), `+ - * /`, brackets, unary minus, any spaces;
- `^` is a power; it binds tighter than multiplication and goes from right to left: `2^3^2` = `2^9`;
- on an error throw `Error("Unexpected: X")`, where `X` is the extra token, or `end` if the text has ended too early.

Hint: recursive descent: `sum` calls `product`, which calls `power`, which calls `atom`.

## Expected output

```text
2 + 2 * 2 = 6
(2 + 2) * 2 = 8
10 / 4 - 1 = 1.5
-3 + 5 = 2
2 * -(1 + 2) = -6
2^3^2 = 512
1.5*4 = 6
8 - 3 - 2 = 3
2 + -> Unexpected: end
(1 -> Unexpected: end
1 2 -> Unexpected: 2
2 $ 2 -> Unexpected: $
) -> Unexpected: )
```
