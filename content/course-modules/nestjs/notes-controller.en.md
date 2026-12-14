`NotesController` keeps notes in memory, but most of its routes are unfinished, and one of them can never be reached. Make it behave like a proper REST resource:

- `GET /notes` returns every note, or only those with the given tag for `?tag=work`, and sets the `X-Total-Count` response header to the number of notes returned (use `@Res({ passthrough: true })`);
- `GET /notes/latest` returns the last note. Find out why it is never called now and fix it;
- `GET /notes/:id` returns one note: `404` with the message `Note <id> not found` for an unknown id, and `400` for an id that isn't a number (a built-in pipe does that);
- `POST /notes` creates a note from the body `{ title, tag }` with the next free id and returns it with status `201`;
- `DELETE /notes/:id` removes the note and answers `204` with an empty body.

## Expected output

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
