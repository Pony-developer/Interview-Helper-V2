Write `spy(impl = () => undefined)`, a function that behaves like `impl` and remembers its use:

- `calls`: an array of argument lists; `results`: an array of `{ type: "return", value }` or `{ type: "throw", value }`;
- `callCount` (a getter) and `calledWith(...args)`: was it ever called with exactly these arguments (compare with `Object.is`, element by element)?
- `returns(value)` replaces the implementation with one that returns `value`, `throws(error)` with one that throws; both return the spy;
- `reset()` forgets the calls.

`this` must pass through to the implementation.

## Expected output

```text
4 10
[ [ 2 ], [ 5 ] ] 2 true false
stubbed [ 4, 10, 'stubbed' ]
caught disk full throw
0 []
3 false true
```
