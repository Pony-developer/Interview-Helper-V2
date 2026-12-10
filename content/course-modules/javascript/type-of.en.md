Write a function `typeName(value)` that fixes the weak spots of `typeof`:

- `null` gives `"null"`;
- arrays give `"array"`;
- `NaN` gives `"nan"`;
- everything else gives what `typeof` gives.

## Expected output

```text
null
array
nan
number
string
undefined
object
function
bigint
string
```
