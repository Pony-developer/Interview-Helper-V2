Write `race(items)` and `any(items)` with `new Promise`, without using `Promise.race` and `Promise.any`.

- `items` is any iterable, not only an array; there may be ordinary values among the items;
- `race` repeats the fate of the first to finish, whether success or failure;
- `any` gives the first **successful** value. If all are rejected or there are no items, it is rejected with `new AggregateError(errors, "All promises were rejected")`, where the reasons are in the order of the **input**.

## Expected output

```text
ok: fast
Error: quick failure 
ok: plain value
ok: mirror 2
AggregateError: All promises were rejected [ 'first', 'second' ]
AggregateError: All promises were rejected []
```
