Під час виконання типи зникають, тож дані треба перевіряти насправді. Напишіть мінібібліотеку `s`:

- `s.string()`, `s.number()` (не `NaN`), `s.boolean()`;
- `s.array(item)`, `s.object({ поле: схема })` (зайві поля відкидаються);
- кожна схема має `.optional()`, що дозволяє `undefined`;
- кожна схема має `.parse(value)` → `{ ok: true, value }` або `{ ok: false, errors }`, де `errors` — масив **усіх** помилок на кшталт `"user.age: expected number"`. Шлях на верхньому рівні — `value`, а індекс масиву пишеться `tags[1]`.

## Очікуваний вивід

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
