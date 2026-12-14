The users API is about to go live, and right now it would leak password hashes and internal notes. Prepare it:

- `UserEntity` must not expose `passwordHash` and `internalNotes`; it adds a `displayName` getter (the part of the email before `@`) that appears in responses; and it sends `createdAt` as a date only, `YYYY-MM-DD`. Use the class-transformer decorators `@Exclude()`, `@Expose()` and `@Transform()`;
- the controller must return `UserEntity` **instances** (wrap each row with `new UserEntity(row)`): serialization rules only apply to class instances;
- in `setupApp`: put every route under the `/api` prefix **except** `health`, which load balancers call; allow CORS only for `https://shop.example.com`; and serialize every response globally with `ClassSerializerInterceptor`.

## Expected output

```text
GET /api/users/1 -> 200 {
  id: 1,
  email: 'ada@example.com',
  createdAt: '2024-03-15',
  displayName: 'ada'
}
CORS: https://shop.example.com
GET /api/users -> 200 [
  {
    id: 1,
    email: 'ada@example.com',
    createdAt: '2024-03-15',
    displayName: 'ada'
  },
  {
    id: 2,
    email: 'linus@example.com',
    createdAt: '2025-11-02',
    displayName: 'linus'
  }
]
GET /health -> 200 { status: 'ok' }
GET /api/health -> 404
GET /users/1 -> 404
```
