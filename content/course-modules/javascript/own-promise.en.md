The most serious interview task about async code. Write the class `MyPromise`:

- the constructor takes `(resolve, reject) => ...`; an exception inside it rejects the promise; only the first call counts;
- `then(onOk, onFail)` returns a new `MyPromise`; callbacks always run asynchronously (`queueMicrotask`), and their result or exception decides the fate of the new promise;
- if a callback (or `resolve`) gives an object with a `then` method, wait for it;
- missing callbacks pass the value or the error on;
- `catch(fn)` and the static `MyPromise.resolve(value)`.

## Expected output

```text
executor
sync end
TypeError
first x
second x
value 20
caught oops
recovered
```
