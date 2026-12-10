Types vanish at run time, so data must be checked for real. Write a mini-library `s`:

- `s.string()`, `s.number()` (not `NaN`), `s.boolean()`;
- `s.array(item)`, `s.object({ field: schema })` (extra fields are dropped);
- every schema has `.optional()`, which allows `undefined`;
- every schema has `.parse(value)` → `{ ok: true, value }` or `{ ok: false, errors }`, where `errors` is an array of **all** the errors such as `"user.age: expected number"`. The path at the top is `value`, and an array index is written `tags[1]`.

## Expected output

```text
{
  ok: true,
  value: { name: 'Ann', tags: [ 'a' ], address: { city: 'Lviv', main: true } }
}
[
  'name: expected string',
  'age: expected number',
  'tags[1]: expected string',
  'tags[2]: expected string',
  'address.main: expected boolean'
]
[ 'value: expected object' ] [ 'value: expected number' ]
{ ok: true, value: [ 1, undefined ] }
```
