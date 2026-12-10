Write the class `ValidationError` (extends `Error`, has a correct `name` and a `field`) and the function `validateUser(user)`:

- `name` must be a non-empty string, otherwise field `name`, message `"required"`;
- `age` must be an integer from 0 to 150, otherwise field `age`, message `"out of range"`;
- returns `user` if everything is fine.

Then write `tryValidate(user)`, which returns `"ok"` or `"<field>: <message>"`, and lets **any other** error through.

## Expected output

```text
ok
name: required
age: out of range
passed through: TypeError
ValidationError f m true
```
