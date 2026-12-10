Write the class `Observable(start)`. `start(observer)` gets an object with the methods `next(value)` and `complete()`, and may return a function that stops it.

- `subscribe({ next, complete })` or `subscribe(fn)` returns a function that unsubscribes. After unsubscribing or `complete`, nothing more is delivered, and the stop function has been called **once**;
- the operators `map(fn)`, `filter(fn)`, `take(n)` (completes after `n` values and stops the source) and `scan(fn, initial)` (emits the accumulator after every value);
- the static `Observable.of(...values)`.

## Expected output

```text
value 20
value 40
complete
sum 1
sum 3
sum 6
clock stopped
clock stopped
true true
```
