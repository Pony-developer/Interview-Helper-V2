## Створення проєкту

У Nest є інструмент командного рядка, який генерує проєкти й код:

```bash
npm i -g @nestjs/cli
nest new notes-api        # запитає npm, yarn чи pnpm
cd notes-api
npm run start:dev         # режим спостереження: перезапуск після кожної зміни
```

Відкрийте `http://localhost:3000` і побачите `Hello World!`. Проєкт виглядає так:

```text
src/
  app.controller.ts        контролер з одним маршрутом
  app.controller.spec.ts   його модульний тест
  app.service.ts           провайдер
  app.module.ts            кореневий модуль
  main.ts                  точка входу
test/
  app.e2e-spec.ts          наскрізний тест із supertest
nest-cli.json, tsconfig.json, package.json
```

Домовленість така: **один клас на файл** і назви файлів на кшталт `cats.controller.ts`, `cats.service.ts`, `cats.module.ts`, згруповані за функціональністю в теки, як-от `src/cats/`.

## main.ts: запуск

```ts
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

`NestFactory.create()` читає граф модулів, що починається з `AppModule`, створює всі провайдери й контролери в правильному порядку (спершу залежності) і загортає їх у HTTP-застосунок. `listen()` запускає сервер. Між цими викликами ви налаштовуєте застосунок загалом:

```ts
app.setGlobalPrefix("api");                       // кожен маршрут починається з /api
app.useGlobalPipes(new ValidationPipe());         // перевіряти тіло кожного запиту
app.enableCors();                                 // дозволити браузерам з інших доменів
```

Під час запуску Nest пише в журнал, що зробив:

```text
[Nest] LOG [NestFactory] Starting Nest application...
[Nest] LOG [InstanceLoader] AppModule dependencies initialized
[Nest] LOG [RoutesResolver] AppController {/}:
[Nest] LOG [RouterExplorer] Mapped {/, GET} route
[Nest] LOG [NestApplication] Nest application successfully started
```

Читайте цей журнал, коли маршрут повертає 404: якщо його немає серед рядків «Mapped», Nest про нього не знає (зазвичай контролер не вказано в жодному модулі).

## Кореневий модуль, контролер і сервіс

```ts
// app.service.ts
@Injectable()
export class AppService {
  getHello(): string {
    return "Hello World!";
  }
}

// app.controller.ts
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

// app.module.ts
@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

Усе працює завдяки трьом речам:

1. `@Controller()` позначає клас, методи якого обробляють маршрути; `@Get()` прив'язує метод до `GET /`.
2. `@Injectable()` позначає клас, який Nest може створити й впровадити.
3. Модуль **перелічує** обидва. Клас, якого немає в жодному модулі, для Nest не існує, навіть якщо він має декоратор.

## Що повертає обробник

Ви не викликаєте `res.json()`. Усе, що повертає обробник, стає відповіддю:

- об'єкт чи масив надсилається як **JSON**;
- рядок чи число надсилається як текст;
- `Promise` спершу очікується, тож `async`-обробники просто працюють;
- статус — **200**, або **201** для `@Post()`, якщо ви не зміните його через `@HttpCode()`.

Якщо кинути `new NotFoundException()`, клієнт отримає 404 із JSON-описом помилки. Усе це ви побачите в наступному модулі.

## Генерація коду

```bash
nest generate module cats        # nest g mo cats
nest generate controller cats    # nest g co cats
nest generate service cats       # nest g s cats
nest generate resource cats      # усе перелічене + DTO, сутність і заготовки CRUD
```

CLI ще й додає новий контролер і сервіс у потрібний модуль, що рятує від найпоширенішої помилки початківців.

## Скрипти, якими ви користуватиметеся

| Скрипт | Що робить |
| --- | --- |
| `npm run start:dev` | запуск у режимі спостереження |
| `npm run build` | компіляція в `dist/` через `tsc` (або SWC) |
| `npm run start:prod` | запуск `node dist/main` |
| `npm test` / `npm run test:e2e` | модульні / наскрізні тести з Jest |
| `npm run lint` | ESLint із пресетом Nest |

У продакшні запускають скомпільований JavaScript (`node dist/main`), а не TypeScript.
