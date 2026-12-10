Write `createCounter({ start = 0, step = 1 } = {})`. It returns an object with the methods:

- `inc()` and `dec()` change the value by `step` and return the new value;
- `reset()` returns to `start`;
- a getter `value`.

The state must be impossible to change from outside.

## Expected output

```text
1 2 1
15 15
TypeError
1
10
2
```
