Напишіть `createRouter()` з методами `add(pattern, name)` (повертає маршрутизатор) і `match(url)`:

- `:id` у шаблоні відповідає одній частині шляху, `*` наприкінці — решті, зокрема порожній;
- результат — `{ name, params, query }`; значення розкодовані, а решта від `*` лежить у `params.rest`;
- перемагає маршрут, доданий **першим**; кінцевий `/` неважливий; `#...` ігнорується;
- якщо нічого не підходить, результат — `null`.

## Очікуваний вивід

```text
/ { name: 'home', params: {}, query: {} }
/users/new { name: 'createUser', params: {}, query: {} }
/users/42/?tab=info#top { name: 'user', params: { id: '42' }, query: { tab: 'info' } }
/users/7/posts/%D1%97%D0%B6 { name: 'post', params: { id: '7', post: 'їж' }, query: {} }
/files/a/b.txt { name: 'files', params: { rest: 'a/b.txt' }, query: {} }
/files { name: 'files', params: { rest: '' }, query: {} }
/nope null
/users null
```
