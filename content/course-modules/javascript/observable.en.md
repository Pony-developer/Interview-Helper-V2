Write `observable(target, onChange)` on `Proxy`:

- after a property **really changes** (compare with `Object.is`), calls `onChange(path, newValue, oldValue)`; after `delete` the new value is `undefined`;
- works on any depth: the path is joined with dots, like `"user.name"`;
- deleting a missing property calls nothing;
- reading the same nested object twice gives **the same** proxy.

## Expected output

```text
count: 0 -> 1
user.name: Ann -> Bob
user.tags.0: a -> z
user.name: Bob -> undefined
true 1
```
