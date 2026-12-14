The front-end team wants every response of the products API in one shape. Successful results become `{ "success": true, "data": … }`, errors `{ "success": false, "error": { "status", "message" }, "path" }`. The controller is done; write the interceptors, the exception and the filters:

- `EnvelopeInterceptor` wraps every successful result;
- `CacheInterceptor` (already applied to `GET /products`) answers from a `Map` keyed by the request URL **without calling the handler**, and remembers results it didn't have yet. The handler prints `(loading the products)`, so you'll see it runs once;
- `OutOfStockException` is a `409 Conflict` whose message is `<product> is out of stock`;
- `HttpErrorFilter` handles every `HttpException`, including the built-in ones and validation errors from pipes; `message` is the string from the exception's response;
- `AllExceptionsFilter` handles everything else: it logs the error message with its `Logger` and answers `500` with the message `Something went wrong`, never the internal one;
- in `setupApp`, register the interceptor and both filters globally. Mind the order of the filters.

## Expected output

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
