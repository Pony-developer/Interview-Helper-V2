Write lazy generators `map(it, fn)`, `filter(it, test)`, `take(it, n)` and `fibonacci()` (an infinite sequence 0, 1, 1, 2, 3…). Print the first five even Fibonacci numbers squared.

The log shows how many numbers were computed: your pipeline must not compute more than needed. `take(it, 0)` must not touch the source at all.

## Expected output

```text
[ 0, 4, 64, 1156, 20736 ]
computed: 13
[]
```
