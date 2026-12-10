Write `mapLimit(items, limit, worker)`, which processes the list with at most `limit` operations at a time and returns results in the order of the input. If a worker fails, the returned promise is rejected.

## Expected output

```text
[ 10, 20, 30, 40, 50, 60 ]
peak: 2
[]
[ 10 ]
error: bad item
```
