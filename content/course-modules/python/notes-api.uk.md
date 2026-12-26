Завершіть невелике REST API, що тримає нотатки в пам'яті.

| Запит | Відповідь |
| --- | --- |
| `POST /notes` | 201 і нотатка з новим `id`: 1, 2, 3… Номери не використовуються повторно |
| `GET /notes` | список нотаток у порядку створення |
| `GET /notes?tag=ai&limit=1` | лише нотатки з цим тегом, щонайбільше `limit`: від 1 до 100, типово 10 |
| `GET /notes/{note_id}` | нотатка або 404 `note not found` |
| `DELETE /notes/{note_id}` | 204 з порожнім тілом або 404 |

Неправильні дані мають давати 422; правильно оголосіть параметри, і FastAPI зробить це за вас.

Перший запуск завантажує FastAPI, тож триває на кілька секунд довше.

## Очікуваний результат

```text
POST /notes -> 201 {'text': 'Read about RAG', 'tags': ['ai', 'todo'], 'id': 1}
POST /notes -> 201 {'text': 'Buy milk', 'tags': [], 'id': 2}
POST /notes -> 201 {'text': 'Try pgvector', 'tags': ['ai'], 'id': 3}
POST /notes -> 422 [['body', 'text'], ['body', 'tags']]
GET /notes -> 200 [{'text': 'Read about RAG', 'tags': ['ai', 'todo'], 'id': 1}, {'text': 'Buy milk', 'tags': [], 'id': 2}, {'text': 'Try pgvector', 'tags': ['ai'], 'id': 3}]
GET /notes?tag=ai&limit=1 -> 200 [{'text': 'Read about RAG', 'tags': ['ai', 'todo'], 'id': 1}]
GET /notes?limit=0 -> 422 [['query', 'limit']]
GET /notes/2 -> 200 {'text': 'Buy milk', 'tags': [], 'id': 2}
DELETE /notes/2 -> 204 
GET /notes/2 -> 404 {'detail': 'note not found'}
DELETE /notes/2 -> 404 {'detail': 'note not found'}
GET /notes/two -> 422 [['path', 'note_id']]
POST /notes -> 201 {'text': 'A new one', 'tags': [], 'id': 4}
```
