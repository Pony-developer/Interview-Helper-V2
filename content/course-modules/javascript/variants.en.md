A screen has three impossible-to-mix states: `{ status: "loading" }`, `{ status: "error", message, retries }` and `{ status: "ready", items }`. Write:

- `view(state)`: `"Loading..."`; `"Error: <message>"`, with ` (gave up)` added if `retries` is 3 or more; for `ready`, the items joined by `", "`, or `"Nothing here"` if the list is empty. An unknown status throws `Error("Unknown status: x")`;
- `next(state, event)`: a **new** state. Events: `{ type: "loaded", items }` and `{ type: "failed", message }` work only from `loading`; `{ type: "retry" }` works only from `error` with fewer than 3 retries. Other events return **the same** state. Remember the number of failures in a row: a state `loading` after a `retry` also stores `retries`.

## Expected output

```text
failed -> Error: no network 
loaded -> Error: no network (same)
retry  -> Loading... 
failed -> Error: no network 
retry  -> Loading... 
failed -> Error: server is down (gave up) 
retry  -> Error: server is down (gave up) (same)
tea, bun
Nothing here
Unknown status: sleeping
```
