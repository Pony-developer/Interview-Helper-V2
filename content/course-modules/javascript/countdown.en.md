Write `countdown(from, { onTick, onDone, interval = 10 })`:

- calls `onTick(from)` **at once**, then `onTick` with each smaller number every `interval` ms down to 1;
- `interval` ms after 1, calls `onDone()`;
- returns a function `stop()`; after it neither callback is called.

## Expected output

```text
tick 3
started
tick 2
tick 1
liftoff
second 5
second 4
end
```
