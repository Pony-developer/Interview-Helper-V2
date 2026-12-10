Сервер надсилає ключі у `snake_case`, а в JavaScript прийнято `camelCase`. Напишіть:

- `toCamel(text)` і `toSnake(text)` для одного імені;
- `mapKeys(value, fn)`, яка перейменовує всі ключі на будь-якій глибині, зокрема в масивах. Дати та інші значення лишаються без змін.

## Очікуваний вивід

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
