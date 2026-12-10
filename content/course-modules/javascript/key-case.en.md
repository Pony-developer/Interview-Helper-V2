A server sends keys in `snake_case`, and JavaScript prefers `camelCase`. Write:

- `toCamel(text)` and `toSnake(text)` for one name;
- `mapKeys(value, fn)`, which renames all the keys at any depth, also inside arrays. Dates and other values stay as they are.

## Expected output

```text
firstName aBC id
first_name user_id2 id
{
  userId: 7,
  fullName: { firstName: 'Ann' },
  orderList: [ { totalSum: 5 }, null, 'as_is' ],
  createdAt: 1970-01-01T00:00:00.000Z
}
true
```
