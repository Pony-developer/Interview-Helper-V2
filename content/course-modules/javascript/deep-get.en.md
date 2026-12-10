Write two functions without changing the original object:

- `get(obj, path, fallback)` reads a nested value by a path such as `"user.tags.0"`. If any step is missing, or the value is `undefined`, it returns `fallback`;
- `setIn(obj, path, value)` returns a **new** object with the value changed. Only the objects along the path are copied; missing steps become `{}`. Assume there are no arrays.

## Expected output

```text
y 0
unknown nothing
Ann Bob
true false
{ a: { b: { c: 1 } } }
```
