Зберіть найменший завершений застосунок на Nest: сервіс, контролер, що ним користується, і модуль, який реєструє обидва.

- `AppService.getHello()` повертає текст `Hello, Nest!`;
- перетворіть `AppController` на контролер із двома маршрутами: `GET /` повертає те, що повертає `appService.getHello()`, а `GET /about` повертає об'єкт `{ name: "notes-api", framework: "NestJS" }`;
- вкажіть контролер і сервіс в `AppModule`.

Перевірки наприкінці запускають застосунок через `@nestjs/testing` і надсилають три запити `GET` за допомогою supertest. Невідомий шлях має й далі отримувати стандартну відповідь 404 від Nest.

Підказка: контролер без префікса шляху — це `@Controller()`, а `@Get("about")` прив'язує метод до `/about`.

## Очікуваний результат

```text
GET / -> 200 Hello, Nest!
GET /about -> 200 { name: 'notes-api', framework: 'NestJS' }
GET /missing -> 404 { message: 'Cannot GET /missing', error: 'Not Found', statusCode: 404 }
```
