Secure a small API with middleware, two global guards and a custom decorator. The controller is finished; complete everything around it:

- `RequestIdMiddleware` sets `req.requestId` to the `X-Request-Id` request header, or to `req-1`, `req-2`, … when there is none, and sends the id back in the `X-Request-Id` response header;
- in `AppModule.configure()`, apply `RequestIdMiddleware` to every route, then the `logger` function to every route **except** `health`;
- `AuthGuard` lets `@Public()` routes through; for the others it finds the user by `Authorization: Bearer <token>` in `TOKENS`, stores it in `request.user`, or throws `UnauthorizedException("Missing or invalid token")`;
- `RolesGuard` allows the request only when the user has one of the roles from `@Roles()`; routes without `@Roles()` are open to any signed-in user;
- `@CurrentUser()` returns `request.user`, and `@CurrentUser("name")` one of its fields;
- register `AuthGuard` and then `RolesGuard` as global guards that can inject `Reflector`.

## Expected output

```text
GET /health -> 200 { status: 'ok', requestId: 'abc-123' } | X-Request-Id: abc-123
  [log] GET /me
GET /me without a token -> 401 {
  message: 'Missing or invalid token',
  error: 'Unauthorized',
  statusCode: 401
} | X-Request-Id: req-1
  [log] GET /me
GET /me as Bob -> 200 { id: 2, name: 'Bob', roles: [ 'user' ] } | X-Request-Id: req-2
  [log] GET /me/name
GET /me/name as Alice -> 200 { name: 'Alice' } | X-Request-Id: req-3
  [log] DELETE /posts/7
DELETE /posts/7 as Bob -> 403 { message: 'Forbidden resource', error: 'Forbidden', statusCode: 403 } | X-Request-Id: req-4
  [log] DELETE /posts/7
DELETE /posts/7 as Alice -> 200 { deleted: '7', by: 'Alice' } | X-Request-Id: req-5
  [log] GET /me
GET /me with a bad token -> 401 {
  message: 'Missing or invalid token',
  error: 'Unauthorized',
  statusCode: 401
} | X-Request-Id: req-6
```
