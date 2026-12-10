Connect events with `await`. An emitter has `on(name, fn)` and `off(name, fn)`. Write:

- `once(emitter, name, { timeout, filter } = {})`: a promise of the first value of the event that passes `filter`. After `timeout` ms it is rejected with `Error("timeout")`. In any case the listener must be removed;
- `stream(emitter, name)`: an async generator with all the values. If the loop is busy, values aren't lost but wait in a queue. Leaving the loop removes the listener.

## Expected output

```text
30 0
timeout 0
got one
got two
got stop
listeners left: 0
```
