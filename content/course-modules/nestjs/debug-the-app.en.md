A teammate's pull request adds reviews to the products API, and almost nothing works. The checks show the symptoms:

- `GET /products/9` answers `200` with an empty body instead of a `404`;
- `GET /products/search?q=lamp` fails with "numeric string is expected";
- every `POST /reviews` ends in a `500` with "Cannot read properties of undefined";
- once that is fixed, the application refuses to start at all;
- an invalid review (`rating` must be an integer from 1 to 5, `text` at least 3 characters) is accepted, even though a global `ValidationPipe` is registered.

Find and fix **five** bugs. Each one is a classic from the previous lecture, and each fix is small: don't rewrite the services or change the checks.

## Expected output

```text
GET /products/1 -> 200 {"id":1,"name":"Desk lamp"}
GET /products/9 -> 404 {"message":"Product 9 not found","error":"Not Found","statusCode":404}
GET /products/search?q=lamp -> 200 [{"id":1,"name":"Desk lamp"}]
POST /reviews -> 201 {"review":{"id":1,"productId":2,"rating":5,"text":"Comfortable"},"product":"Office chair"}
POST /reviews invalid -> 400 {"message":["rating must not be greater than 5","text must be longer than or equal to 3 characters"],"error":"Bad Request","statusCode":400}
POST /reviews unknown product -> 404 {"message":"Product 9 not found","error":"Not Found","statusCode":404}
```
