An interview favourite. Write two functions without using the built-in `bind`:

- `bind(fn, context, ...preset)` returns a function that calls `fn` with `this = context` and with the preset arguments before the new ones;
- `call(fn, context, ...args)` calls the function with the given `this` and **without** `fn.call` / `fn.apply` / `Reflect`. Hint: the rule "what stands before the dot" and a temporary `Symbol` key. Leave no trace on the object.

## Expected output

```text
Ann: one two
Ann: one three
Ann: 1 2
[ 'name' ]
```
