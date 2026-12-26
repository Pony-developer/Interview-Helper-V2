To see where a request to an AI application spends its time, one records **spans**: named steps with a start, an end and some data, nested in each other. Finish the context manager `Tracer.span(name, **data)`:

- add to `self.spans` a dictionary with the keys `name`, `depth` (0 for the outer span), `data`, `status` and `seconds`; spans go in the order they **started**;
- give the dictionary `data` to the block, which may add to it;
- `status` is `"ok"`, or the name of the exception's class;
- read `self.clock()` once at the start and once at the end;
- an exception must come through, and the tracer must still work after it, with the right depth.

The clock is fake: each look at it moves it one second forward.

## Expected output

```text
request: 7s ok user=ada fallback=True
  search: 1s ok found=3
  model: 1s TimeoutError
  fallback model: 1s ok
the error came through
broken: 3s ZeroDivisionError
  inner: 1s ZeroDivisionError
next: 1s ok
```
