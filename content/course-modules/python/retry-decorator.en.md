Calls to a model fail now and then: a timeout, too many requests, a lost connection. Often the next attempt works. Write the decorator `retry(times=3, on=(Exception,), delay=0.1, sleep=time.sleep)`:

- call the function up to `times` times in total, and return the first result;
- retry only the exceptions in `on`; any other goes through at once;
- pause between attempts with `sleep(...)`: `delay`, then `delay * 2`, `delay * 4` and so on. This is **exponential backoff**: it gives an overloaded server time to recover;
- after the last attempt don't pause: let its exception through;
- keep the function's name and docstring, and pass on all arguments.

`sleep` is a parameter so that the checks can look at the pauses instead of waiting.

## Expected output

```text
large: Hi (attempt 3) [0.5, 1.0]
call | Ask the model.
ConnectionError no network [1, 2]
ValueError bad prompt []
ok
```
