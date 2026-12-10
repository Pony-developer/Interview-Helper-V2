A page draws fifty cards, and each asks for its own user: fifty requests. Write `createBatcher(loadMany)`, which returns a function `load(id)`:

- all the calls made in one tick of the event loop are collected (use `queueMicrotask`), and `loadMany(ids)` is called **once** with unique ids;
- `loadMany` returns a promise of an object "id → value". If there is no id in it, that `load` is rejected with `Error("No result for x")`;
- if `loadMany` fails, all the calls of the batch fail.

## Expected output

```text
request for [ 1, 2, 3 ]
[ 'Ann', 'Bob', 'Ann', 'Eva' ]
request for [ 2 ]
Bob
request for [ 1, 99 ]
[ 'Ann', 'No result for 99' ]
request for [ 1, 2 ]
[ 'database is down', 'database is down' ]
```
