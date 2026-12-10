Пошук під час введення: відповіді надходять у будь-якому порядку, а показати треба відповідь на **останнє** запитання. Напишіть дві обгортки:

- `latest(fn)`: застарілий виклик ніколи не показує результату: його проміс виконується з `undefined` (помилки застарілих викликів теж ігноруються);
- `abortable(fn)`: `fn` отримує `(...args, signal)`; новий виклик скасовує попередній через `AbortController`. Скасований виклик дає `undefined`, інші помилки йдуть далі.

## Очікуваний вивід

```text
[ undefined, 'results for ca' ]
[
  { status: 'fulfilled', value: undefined },
  { status: 'fulfilled', value: 'results for ok' }
]
results for alone
[ undefined, undefined, 'page 3' ] finished: 1
server error
```
