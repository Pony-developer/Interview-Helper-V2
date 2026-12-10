Write `createValidator(schema)`. The schema is an object "field → array of rules", and a rule is a function `(value, allValues)` that returns an error text or `null`. The validator returns `{ valid, errors }`, where `errors` has **the first** error of every invalid field.

Also write the rules `required`, `minLength(n)`, `pattern(re, message)` and `sameAs(field)`. All except `required` consider an empty value to be fine.

## Expected output

```text
{ valid: true, errors: {} }
{
  valid: false,
  errors: {
    email: 'required',
    password: 'at least 6 characters',
    repeat: 'must match password',
    phone: 'digits only'
  }
}
{ valid: false, errors: { email: 'bad email', password: 'required' } }
```
