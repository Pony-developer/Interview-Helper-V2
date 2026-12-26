Finish a small REST API that keeps notes in memory.

| Request | Answer |
| --- | --- |
| `POST /notes` | 201 and the note with a new `id`: 1, 2, 3… Ids are never used again |
| `GET /notes` | a list of notes, in the order of creation |
| `GET /notes?tag=ai&limit=1` | only notes with this tag, at most `limit` of them: from 1 to 100, 10 by default |
| `GET /notes/{note_id}` | the note, or 404 `note not found` |
| `DELETE /notes/{note_id}` | 204 with an empty body, or 404 |

Wrong data must give 422; declare the parameters properly, and FastAPI will do it for you.

The first run downloads FastAPI, so it takes a few seconds more.

## Expected output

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
