A synchronisation compares what **is** with what **should be**, and produces a plan. That's three set operations.

Write:

- `plan(current, desired)`: both are arrays of `{ id, value }`. Return an object with three sorted arrays of ids: `create` (only in `desired`), `remove` (only in `current`) and `update` (in both, but with a different `value`).
- `affected(changed, dependsOn)`: `dependsOn` maps a module to the modules it uses. Return the sorted list of all modules that depend on `changed` directly or indirectly. There may be cycles; the module itself isn't included.

## Expected output

```text
{"create":["d"],"update":["b"],"remove":["a"]}
{"create":[],"update":[],"remove":[]}
{"create":["b","c","d"],"update":[],"remove":[]}
app tests ui
api app log tests
0
```
