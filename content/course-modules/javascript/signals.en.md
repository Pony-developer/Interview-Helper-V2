The heart of Vue, Solid and Excel: cells that recalculate by themselves. Write three functions:

- `signal(value)` returns an object with the getter and setter `value`;
- `computed(fn)` returns an object with the getter `value`. It calculates **lazily** and caches the result until one of the signals it has read changes;
- `effect(fn)` runs `fn` at once and again after any change of the signals it has read; returns a function that stops it.

Dependencies are found automatically: while `fn` runs, remember it in a variable, and a signal being read subscribes it. Dependencies may change from run to run. Assigning the same value (`Object.is`) does nothing.

## Expected output

```text
  computing
total: 20
  computing
total: 30
cached: 30 30
  computing
after stop: 300
shown: a
shown: hidden
shown: b
```
