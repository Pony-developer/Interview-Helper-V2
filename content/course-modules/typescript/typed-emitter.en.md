A classic interview task: an event emitter where the compiler knows which arguments each event takes. `Events` maps an event name to a tuple of arguments, so `form.emit("change", "name", "Contoso")` is checked and `form.emit("change", 42)` isn't allowed. Implement:

- `on(event, listener)`: subscribes and returns a function that unsubscribes (calling it twice is harmless);
- `once(event, listener)`: like `on`, but the listener is removed before its first call;
- `emit(event, ...args)`: calls the listeners in the order they subscribed and returns how many were called. A listener added or removed during `emit` doesn't change the current round. If a listener throws, emit `"error"` with that error and go on with the others; if a listener of `"error"` throws, rethrow it;
- `listenerCount(event)`.

Inside the class you'll need a cast or two (storing listeners of different events in one map); keep them there, so the public API stays fully typed.

## Expected output

```text
change name=Contoso
1
saved once
error: listener failed
save listener after the failing one
3
error: listener failed
save listener after the failing one
2
0 0 2
```
