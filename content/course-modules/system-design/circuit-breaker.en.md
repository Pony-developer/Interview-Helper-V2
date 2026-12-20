Protect the checkout service from a failing payment provider with a **circuit breaker**. `createBreaker({ failureThreshold, resetTimeout })` returns `state(now)` and `call(now, fn)`. Time is passed in seconds; `fn()` returns `true` (success) or `false` (failure).

States and rules:

- **closed**: call `fn`. On success reset the failure counter and return `success`. On failure increase it; if it reaches `failureThreshold` (consecutive failures), switch to **open**, remember the time, and return `failure, circuit opened`; otherwise return `failure`.
- **open**: don't call `fn`; return `rejected`. Once `now − openedAt >= resetTimeout`, the breaker is **half-open** instead.
- **half-open**: allow one trial call. Success → **closed** (counter reset), return `trial success, circuit closed`. Failure → **open** again from `now`, return `trial failure, circuit reopened`.

`state(now)` returns the current state name, applying the open → half-open transition if the timeout has passed.

## Expected output

```text
t=0 closed: success
t=1 closed: failure
t=2 closed: failure
t=3 closed: failure, circuit opened
t=4 open: rejected
t=6 open: rejected
t=8.5 half-open: trial failure, circuit reopened
t=9 open: rejected
t=14 half-open: trial success, circuit closed
t=15 closed: failure
t=16 closed: success
t=17 closed: failure
t=18 closed: failure
t=19 closed: failure, circuit opened
t=20 open: rejected
```
