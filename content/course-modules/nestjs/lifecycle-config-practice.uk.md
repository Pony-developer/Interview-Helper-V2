API магазину має модуль бази даних, модуль користувачів і кореневий модуль, що читає конфігурацію. Зробіть так, щоб він запускався й завершувався в правильному порядку, і дайте йому конфігурацію:

- в `AppModule` імпортуйте **глобальний** `ConfigModule`, що завантажує `appConfig` і простір імен `databaseConfig`;
- `DatabaseService` пише `database: connected to <url> (pool <poolSize>)`, коли ініціалізується його модуль, і `database: connection closed`, коли застосунок завершується;
- `UsersService` пише `users: cache warmed`, коли ініціалізується його модуль, і `users: flushing the cache` **перед** завершенням застосунку;
- `AppModule` пише `app: <appName> is ready`, коли всі модулі ініціалізовано (ім'я прочитайте через `ConfigService`).

Реалізуйте відповідні інтерфейси (`OnModuleInit`, …) і пишіть через `console.log`. Перевірки друкують позначки між фазами, тож ви побачите, коли виконується кожен хук. Зверніть увагу, який модуль ініціалізується першим.

## Очікуваний результат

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
