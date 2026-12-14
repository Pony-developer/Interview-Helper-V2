A shop API has a database module, a users module and a root module that reads configuration. Make it start up and shut down in the right order, and give it its configuration:

- in `AppModule`, import a **global** `ConfigModule` that loads `appConfig` and the `databaseConfig` namespace;
- `DatabaseService` logs `database: connected to <url> (pool <poolSize>)` when its module initializes, and `database: connection closed` when the application shuts down;
- `UsersService` logs `users: cache warmed` when its module initializes, and `users: flushing the cache` **before** the application shuts down;
- `AppModule` logs `app: <appName> is ready` once every module is initialized (read the name with `ConfigService`).

Implement the matching interfaces (`OnModuleInit`, …) and log with `console.log`. The checks print markers between the phases, so you can see when each hook runs. Notice which module initializes first.

## Expected output

```text
--- compiled
database: connected to postgres://db:5432/shop (pool 5)
users: cache warmed
app: shop-api is ready
--- initialized
GET /features -> 200 { app: 'shop-api', signups: false, poolSize: 5, smtp: 'not configured' }
users: flushing the cache
database: connection closed
--- closed
```
