Write `ok(value)` and `fail(error)`, which return objects with the methods:

- `map(fn)`: changes the value; a failure passes by unchanged;
- `then2(fn)`: `fn` returns a new result (`ok` or `fail`);
- `or(fallback)`: the value, or `fallback` for a failure;
- `match({ ok, fail })`: calls the appropriate function and returns its result.

And `all(results)`: `ok` with an array of values, or the **first** failure. Then finish `register` without a single `if` inside.

## Expected output

```text
welcome, Ann (30)
error: only for adults
error: age must be a whole number
error: name is required
20 0
false []
```
