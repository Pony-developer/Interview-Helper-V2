Pull request колеги додає відгуки до API товарів, і майже нічого не працює. Перевірки показують симптоми:

- `GET /products/9` відповідає `200` з порожнім тілом замість `404`;
- `GET /products/search?q=lamp` падає з «numeric string is expected»;
- кожен `POST /reviews` закінчується `500` з «Cannot read properties of undefined»;
- щойно це виправлено, застосунок узагалі відмовляється запускатися;
- некоректний відгук (`rating` має бути цілим числом від 1 до 5, `text` — щонайменше 3 символи) приймається, хоча глобальний `ValidationPipe` зареєстровано.

Знайдіть і виправте **п'ять** помилок. Кожна з них — класика з попередньої лекції, і кожне виправлення невелике: не переписуйте сервіси й не змінюйте перевірки.

## Очікуваний результат

```text
GET /products/1 -> 200 {"id":1,"name":"Desk lamp"}
GET /products/9 -> 404 {"message":"Product 9 not found","error":"Not Found","statusCode":404}
GET /products/search?q=lamp -> 200 [{"id":1,"name":"Desk lamp"}]
POST /reviews -> 201 {"review":{"id":1,"productId":2,"rating":5,"text":"Comfortable"},"product":"Office chair"}
POST /reviews invalid -> 400 {"message":["rating must not be greater than 5","text must be longer than or equal to 3 characters"],"error":"Bad Request","statusCode":400}
POST /reviews unknown product -> 404 {"message":"Product 9 not found","error":"Not Found","statusCode":404}
```
