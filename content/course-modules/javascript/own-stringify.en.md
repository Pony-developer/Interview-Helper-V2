Write `stringify(value)`, which gives the same as `JSON.stringify(value)` for strings, numbers, booleans, `null`, arrays, objects, dates and objects with `toJSON`. Remember `undefined`, functions and `NaN`. A circular reference throws `TypeError("circular")`; the same object met twice **not** in a circle is fine.

Strings may be escaped with `JSON.stringify` for strings only.

## Expected output

```text
true "a \"quoted\" text"
true [1,null,null,null,null]
true {"d":"1970-01-01T00:00:00.000Z","b":{"c":[true]},"x":{"s":1},"y":{"s":1}}
true {"custom":1}
true undefined
true 0
TypeError circular
```
