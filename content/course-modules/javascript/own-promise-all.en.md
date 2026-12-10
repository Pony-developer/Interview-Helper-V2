A top interview task. Without the built-in `Promise.all`, `allSettled`, `race` and `any`, write:

- `all(items)`: fulfilled with results in the order of the input; rejected with the first error. Items may be plain values; an empty array is fulfilled at once;
- `allSettled(items)`: always fulfilled, with objects `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.

## Expected output

```text
[ 'slow', 'fast', 'plain' ]
[]
rejected: first
fulfilled 1
rejected bad
fulfilled 3
```
