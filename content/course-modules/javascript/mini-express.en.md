Write `createApi()` with the methods `get(path, handler)`, `post(path, handler)` and `handle({ method, path, body })`, which returns a promise of `{ status, body }`.

- A handler gets `{ params, body }` and returns data (status 200), or `{ status, body }` if it needs another status. Parameters look like `:id`.
- No such path: `404 { error: "not found" }`. The path exists, but not with this method: `405 { error: "method not allowed" }`.
- An exception with the field `status` gives that status and `{ error: message }`; any other gives `500 { error: "internal error" }`, without details.

## Expected output

```text
GET /users/1 -> 200 { name: 'Ann' }
GET /users/99 -> 404 { error: 'no such user' }
POST /users -> 201 { id: '2' }
POST /users -> 400 { error: 'name is required' }
POST /users/1 -> 405 { error: 'method not allowed' }
GET /crash -> 500 { error: 'internal error' }
GET /nowhere -> 404 { error: 'not found' }
```
