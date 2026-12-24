Implement the `<` algorithm from the lecture. You may use the operators `<`, `>`, `<=`, `>=` themselves only when both sides are already **numbers** or both are **strings**.

- `compare(a, b)` returns `true`, `false`, or `undefined` if one of the sides became `NaN`;
- `lessThan(a, b)` answers the same as `a < b`;
- `lessOrEqual(a, b)` answers the same as `a <= b`. Hint: `a <= b` means "it is not true that `b < a`", but with `NaN` the answer is always `false`.

Convert objects to primitives first: `valueOf`, and if it gave an object, then `toString`.

## Expected output

```text
441 pairs, 0 mistakes
true false undefined
true false true false
```
