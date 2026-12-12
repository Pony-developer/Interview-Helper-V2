Налаштування й переклади часто зберігають пласкими ключами. Напишіть:

- `flatten(obj)`: `{ a: { b: 1, c: [10, 20] } }` → `{ "a.b": 1, "a.c.0": 10, "a.c.1": 20 }`. Порожні об'єкти й масиви лишаються значеннями;
- `unflatten(flat)`: зворотне. Частина, що складається лише з цифр, створює масив.

`unflatten(flatten(x))` має давати рівний об'єкт.

## Очікуваний вивід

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
