Захистіть невелике API за допомогою middleware, двох глобальних гардів і власного декоратора. Контролер готовий; допишіть усе довкола нього:

- `RequestIdMiddleware` записує в `req.requestId` заголовок запиту `X-Request-Id` або `req-1`, `req-2`, …, коли його немає, і повертає id у заголовку відповіді `X-Request-Id`;
- в `AppModule.configure()` застосуйте `RequestIdMiddleware` до кожного маршруту, а потім функцію `logger` — до кожного маршруту, **крім** `health`;
- `AuthGuard` пропускає маршрути з `@Public()`; для інших знаходить користувача за `Authorization: Bearer <token>` у `TOKENS`, зберігає його в `request.user` або кидає `UnauthorizedException("Missing or invalid token")`;
- `RolesGuard` дозволяє запит, лише коли користувач має одну з ролей із `@Roles()`; маршрути без `@Roles()` відкриті для будь-кого, хто увійшов;
- `@CurrentUser()` повертає `request.user`, а `@CurrentUser("name")` — одне з його полів;
- зареєструйте `AuthGuard`, а потім `RolesGuard` як глобальні гарди, що можуть впроваджувати `Reflector`.

## Очікуваний результат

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
