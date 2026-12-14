Build the smallest complete Nest application: a service, a controller that uses it, and a module that registers both.

- `AppService.getHello()` returns the text `Hello, Nest!`;
- turn `AppController` into a controller with two routes: `GET /` returns what `appService.getHello()` returns, and `GET /about` returns the object `{ name: "notes-api", framework: "NestJS" }`;
- list the controller and the service in `AppModule`.

The checks at the end start the application with `@nestjs/testing` and send three `GET` requests with supertest. An unknown path must still answer with Nest's standard 404.

Hint: a controller without a path prefix is `@Controller()`, and `@Get("about")` maps a method to `/about`.

## Expected output

```text
GET / -> 200 Hello, Nest!
GET /about -> 200 { name: 'notes-api', framework: 'NestJS' }
GET /missing -> 404 { message: 'Cannot GET /missing', error: 'Not Found', statusCode: 404 }
```
