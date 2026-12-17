Build the core of a test framework, typed so that `expect(user.name).toBe(42)` wouldn't compile. `test` and the types are given; implement:

- `expect(actual)`: returns the matchers, plus the same matchers under `not` that pass when the plain ones would fail. A failing matcher throws an `Error`:
  - `toBe(expected)`: `Object.is` equality; message `expected <actual> to be <expected>`;
  - `toEqual(expected)`: deep equality of plain objects and arrays; message `expected <actual> to equal <expected>`;
  - `toThrow(fragment?)`: `actual` must be a function that throws, with `fragment` in the error message if given; messages `expected function to throw` and `expected error "<message>" to include "<fragment>"`;
  - under `not`, the message says `not to` instead of `to`. Show values with `JSON.stringify`.
- `fn(impl)`: a mock with the exact signature of `impl` that records the arguments of every call in `calls`;
- `run()`: runs the tests in order (awaiting async ones) and prints `✓ <name>` or `✗ <name>: <message>`, then `<passed> passed, <failed> failed`.

## Expected output

```text
✓ adds VAT
✓ formats a name
✓ compares deeply
✗ toBe is identity: expected {"id":1} to be {"id":1}
✓ loads a user
✓ rejects a negative price
✗ wrong message: expected error "net price can't be negative" to include "zero"
✓ not
✗ not, failing: expected [1,2] not to equal [1,2]
6 passed, 3 failed
```
