A frequent interview task. Implement three functions with a plain loop, without the built-in methods:

- `map(arr, fn)` and `filter(arr, fn)`: the callback receives `(element, index)`;
- `reduce(arr, fn, initial)`: if `initial` isn't passed at all, the first element becomes the accumulator. On an empty array without `initial`, throw `new TypeError("Empty array")`.

Hint: rest parameters or `arguments.length` tell "not passed" from "passed `undefined`".

## Expected output

```text
[ 0, 2, 6 ]
[ 5, 7 ]
16
abc
undefined-1-2
TypeError Empty array
```
