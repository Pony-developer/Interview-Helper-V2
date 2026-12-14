`NotesController` зберігає нотатки в пам'яті, але більшість його маршрутів не завершено, а до одного з них взагалі неможливо дістатися. Зробіть так, щоб він поводився як справжній REST-ресурс:

- `GET /notes` повертає всі нотатки або лише ті, що мають заданий тег, для `?tag=work`, і задає заголовок відповіді `X-Total-Count` — кількість повернених нотаток (використайте `@Res({ passthrough: true })`);
- `GET /notes/latest` повертає останню нотатку. З'ясуйте, чому зараз він ніколи не викликається, і виправте це;
- `GET /notes/:id` повертає одну нотатку: `404` з повідомленням `Note <id> not found` для невідомого id і `400` для id, що не є числом (це робить вбудований пайп);
- `POST /notes` створює нотатку з тіла `{ title, tag }` з наступним вільним id і повертає її зі статусом `201`;
- `DELETE /notes/:id` видаляє нотатку й відповідає `204` з порожнім тілом.

## Очікуваний результат

```text
GET /notes?tag=work -> 200 [
  { id: 1, title: 'Plan the sprint', tag: 'work' },
  { id: 3, title: 'Review the PR', tag: 'work' }
]
X-Total-Count: 2
GET /notes/2 -> 200 { id: 2, title: 'Call mom', tag: 'home' }
GET /notes/42 -> 404 { message: 'Note 42 not found', error: 'Not Found', statusCode: 404 }
GET /notes/abc -> 400 {
  message: 'Validation failed (numeric string is expected)',
  error: 'Bad Request',
  statusCode: 400
}
POST /notes -> 201 { id: 4, title: 'Buy milk', tag: 'home' }
GET /notes/latest -> 200 { id: 4, title: 'Buy milk', tag: 'home' }
DELETE /notes/1 -> 204 (empty)
GET /notes -> 200 [
  { id: 2, title: 'Call mom', tag: 'home' },
  { id: 3, title: 'Review the PR', tag: 'work' },
  { id: 4, title: 'Buy milk', tag: 'home' }
]
```
