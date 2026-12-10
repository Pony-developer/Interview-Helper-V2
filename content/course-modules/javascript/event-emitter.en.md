Write the class `Emitter`, the heart of many libraries:

- `on(event, fn)` subscribes and returns a function that unsubscribes;
- `once(event, fn)` subscribes for a single event;
- `off(event, fn)` unsubscribes, including a function added through `once`;
- `emit(event, ...args)` calls the listeners in order of subscription and returns `true` if there were any.

Unsubscribing during `emit` must not make another listener be skipped.

## Expected output

```text
A hello
B hello
C hello
true
A again
C again
false false
```
