A server log arrives in pieces which may be cut anywhere, even in the middle of a letter (bytes!).

1. `lines(chunks)`: an async generator over an async source of `Uint8Array`, yielding whole lines without `\n`. The last line may have no `\n`. Empty lines are skipped. For split letters use `decoder.decode(chunk, { stream: true })`.
2. `stats(chunks)`: a promise of `{ total, errors, slowest }`, where a line looks like `200 /path 15ms`, errors are statuses from 500, and `slowest` is the path of the slowest request.

## Expected output

```text
"200 / 15ms"
"500 /pay 120ms"
"200 /пошук 340ms"
"503 /api 7ms"
{ total: 4, errors: 2, slowest: '/пошук' }
{ total: 0, errors: 0, slowest: null }
```
