A model started to answer and went silent. The user shouldn't stare at half a sentence forever. Write the asynchronous generator `relay(stream, *, timeout, fallback)`:

- pass on every piece of `stream` as soon as it arrives;
- if the **next** piece doesn't come within `timeout` seconds, yield `fallback` and stop. The time is counted for each piece anew, so a long answer that keeps coming is fine;
- close the stream in any case, with `await stream.aclose()`: after the end, after a timeout and when the reader leaves early.

`await anext(stream)` waits for one piece, and raises `StopAsyncIteration` at the end.

## Expected output

```text
  (connection closed)
['Tokens', ' are', ' pieces']
  (connection closed)
['Tokens', ' are', '[the model is silent]']
  (connection closed)
['[the model is silent]']
  (connection closed)
[]
  (connection closed)
['Tokens']
```
