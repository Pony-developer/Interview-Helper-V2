Write two functions:

- `wrap(message, fn)` calls `fn` and returns its result. If `fn` throws, throw a new `Error(message)` whose `cause` is the original error;
- `explain(error)` returns all messages of the chain joined by `" <- "`, from the outermost to the original cause. The cause may be not an `Error`: then use `String(cause)`.

## Expected output

```text
app failed <- config failed <- file not found
42
strange <- a string
```
