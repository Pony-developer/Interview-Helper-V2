Write a mini-framework:

- `expect(value)` with the checks `toBe(x)` (`Object.is`), `toEqual(x)` (deep comparison of plain objects and arrays) and `toThrow(text)` (the value is a function; its error message must contain the text). A failed check throws an Error. All of them also exist after `.not`;
- `test(name, fn)` registers a test, possibly asynchronous;
- `await run()` runs the tests in order, prints `ok <name>` or `FAIL <name>`, and finally `<passed>/<total>`.

## Expected output

```text
ok toBe
ok toEqual
ok toThrow
FAIL must fail
FAIL async must fail
3/5
```
