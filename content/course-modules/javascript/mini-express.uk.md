Напишіть `createApi()` з методами `get(path, handler)`, `post(path, handler)` і `handle({ method, path, body })`, який повертає проміс `{ status, body }`.

- Обробник отримує `{ params, body }` і повертає дані (статус 200) або `{ status, body }`, якщо потрібен інший. Параметри мають вигляд `:id`.
- Такого шляху немає: `404 { error: "not found" }`. Шлях є, але не з цим методом: `405 { error: "method not allowed" }`.
- Виняток із полем `status` дає цей статус і `{ error: message }`; будь-який інший — `500 { error: "internal error" }`, без подробиць.

## Очікуваний вивід

```text
GET /users/1 -> 200 { name: 'Ann' }
GET /users/99 -> 404 { error: 'no such user' }
POST /users -> 201 { id: '2' }
POST /users -> 400 { error: 'name is required' }
POST /users/1 -> 405 { error: 'method not allowed' }
GET /crash -> 500 { error: 'internal error' }
GET /nowhere -> 404 { error: 'not found' }
```
