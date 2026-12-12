Settings and translations are often stored as flat keys. Write:

- `flatten(obj)`: `{ a: { b: 1, c: [10, 20] } }` → `{ "a.b": 1, "a.c.0": 10, "a.c.1": 20 }`. Empty objects and arrays are kept as values;
- `unflatten(flat)`: the reverse. A part made only of digits creates an array.

`unflatten(flatten(x))` must give an equal object.

## Expected output

```text
{
  'ui.theme': 'dark',
  'ui.sizes.0': 12,
  'ui.sizes.1': 14,
  lang: 'uk',
  extra: {},
  tags: [],
  'deep.a.b.c': null
}
{
  ui: { theme: 'dark', sizes: [ 12, 14 ] },
  lang: 'uk',
  extra: {},
  tags: [],
  deep: { a: { b: { c: null } } }
}
true
{ list: [ { name: 'a' }, { name: 'b' } ] }
```
