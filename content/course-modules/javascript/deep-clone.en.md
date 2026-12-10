Write `deepClone(value)` without `structuredClone` and JSON:

- copies nested objects and arrays, `Date`, `Map` and `Set`;
- keeps the prototype of class instances;
- understands **circular** references;
- functions and primitives stay as they are.

## Expected output

```text
true 1 1970 Ann
true hi, Bob true fn null
true true
```
