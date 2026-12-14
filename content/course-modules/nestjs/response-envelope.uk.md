Команда фронтенду хоче, щоб кожна відповідь API товарів мала одну форму. Успішні результати стають `{ "success": true, "data": … }`, помилки — `{ "success": false, "error": { "status", "message" }, "path" }`. Контролер готовий; напишіть інтерсептори, виняток і фільтри:

- `EnvelopeInterceptor` загортає кожен успішний результат;
- `CacheInterceptor` (уже застосований до `GET /products`) відповідає з `Map` за URL запиту, **не викликаючи обробник**, і запам'ятовує результати, яких іще не мав. Обробник друкує `(loading the products)`, тож ви побачите, що він виконується один раз;
- `OutOfStockException` — це `409 Conflict` з повідомленням `<product> is out of stock`;
- `HttpErrorFilter` обробляє кожен `HttpException`, включно з вбудованими й помилками валідації з пайпів; `message` — рядок із відповіді винятку;
- `AllExceptionsFilter` обробляє все інше: записує повідомлення помилки через свій `Logger` і відповідає `500` з повідомленням `Something went wrong`, а не внутрішнім;
- у `setupApp` зареєструйте інтерсептор і обидва фільтри глобально. Зверніть увагу на порядок фільтрів.

## Очікуваний результат

```text
  (loading the products)
GET /products -> 200 {"success":true,"data":["Lamp","Chair"]}
GET /products again -> 200 {"success":true,"data":["Lamp","Chair"]}
GET /products/1 -> 200 {"success":true,"data":{"id":1,"name":"Lamp","stock":3}}
GET /products/9 -> 404 {"success":false,"error":{"status":404,"message":"Product 9 not found"},"path":"/products/9"}
GET /products/abc -> 400 {"success":false,"error":{"status":400,"message":"Validation failed (numeric string is expected)"},"path":"/products/abc"}
POST /products/1/buy -> 201 {"success":true,"data":{"bought":"Lamp","left":2}}
POST /products/2/buy -> 409 {"success":false,"error":{"status":409,"message":"Chair is out of stock"},"path":"/products/2/buy"}
[Nest] ERROR [AllExceptionsFilter] The database is down
GET /products/crash/now -> 500 {"success":false,"error":{"status":500,"message":"Something went wrong"},"path":"/products/crash/now"}
```
