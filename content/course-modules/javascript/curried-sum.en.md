Write `sum` so that it can be called any number of times, and the result turns into a number when it is used as one:

`sum(1)(2)(3) + 0` is `6`. Different chains must not affect each other, even if they share the beginning.

Hint: a function can have `Symbol.toPrimitive`.

## Expected output

```text
6
6
11 12 10
```
