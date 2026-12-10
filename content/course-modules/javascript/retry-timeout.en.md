Write two functions:

- `withTimeout(promise, ms)` is rejected with `Error("timeout")` if the promise isn't settled in `ms`. Don't leave a running timer behind;
- `retry(fn, { times, timeout, delay })` calls `fn(attempt)` up to `times` times, giving each attempt `timeout` ms, with a pause of `delay` ms between attempts. If all fail, it throws the **last** error.

## Expected output

```text
attempt 1
attempt 2
attempt 3
success
failed 3
in time
```
