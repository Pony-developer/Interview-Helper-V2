API користувачів ось-ось запуститься, а зараз воно розкрило б хеші паролів і внутрішні нотатки. Підготуйте його:

- `UserEntity` не повинен показувати `passwordHash` і `internalNotes`; він додає геттер `displayName` (частина email до `@`), що з'являється у відповідях; і надсилає `createdAt` лише як дату, `YYYY-MM-DD`. Використайте декоратори class-transformer `@Exclude()`, `@Expose()` і `@Transform()`;
- контролер має повертати **екземпляри** `UserEntity` (загорніть кожен рядок у `new UserEntity(row)`): правила серіалізації застосовуються лише до екземплярів класів;
- у `setupApp`: розмістіть усі маршрути під префіксом `/api`, **крім** `health`, який викликають балансувальники; дозвольте CORS лише для `https://shop.example.com`; і серіалізуйте кожну відповідь глобально через `ClassSerializerInterceptor`.

## Очікуваний результат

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
