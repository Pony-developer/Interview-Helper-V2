**Middleware** — це функція, що виконується перед обробником маршруту й має доступ до запиту, відповіді та `next()`. Це те саме поняття, що й в Express; зі стандартною платформою це буквально middleware Express.

```ts
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger("HTTP");

  use(req: Request, res: Response, next: NextFunction) {
    const started = Date.now();
    res.on("finish", () => this.logger.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`));
    next();
  }
}
```

Middleware мусить зробити одне з двох: викликати `next()`, щоб передати керування далі, або завершити відповідь (`res.status(429).json(...)`). Якщо не зробить жодного, запит зависне. Виклик `next(error)` або кинутий виняток передає помилку фільтрам винятків.

## Як застосувати

Middleware не перелічують у `@Module()`. Модуль застосовує його в `configure()`:

```ts
@Module({ controllers: [CatsController] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware, CorrelationIdMiddleware)   // виконуються в цьому порядку
      .exclude({ path: "health", method: RequestMethod.GET })
      .forRoutes("*");                                    // кожен маршрут

    consumer.apply(AuditMiddleware).forRoutes(CatsController);             // усі маршрути контролера
    consumer.apply(RawBodyMiddleware).forRoutes({ path: "webhooks/*", method: RequestMethod.POST });
  }
}
```

`forRoutes()` приймає рядки шляхів (з шаблонами), об'єкти зі шляхом і методом або класи контролерів. Middleware-клас створюється з DI, тож може впроваджувати сервіси; він живе в модулі, який його застосовує.

## Функціональне middleware

Коли middleware не потрібні залежності, простіше написати звичайну функцію:

```ts
export function requestTimer(req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Started-At", Date.now().toString());
  next();
}

consumer.apply(requestTimer).forRoutes("*");
```

## Глобальне middleware і пакети Express

`app.use()` у `main.ts` реєструє middleware для кожного маршруту, раніше за middleware модулів. Саме тут підключається екосистема Express:

```ts
app.use(helmet());            // заголовки безпеки
app.use(compression());       // gzip-стиснення відповідей
app.use(cookieParser());      // req.cookies
```

Middleware, зареєстроване через `app.use()`, не може використовувати DI. Якщо йому потрібні провайдери, застосуйте його з модуля через `forRoutes("*")`.

## Для чого middleware підходить, а для чого ні

Middleware виконується **ще до того, як конвеєр Nest знає про маршрут**: воно не знає, який контролер чи обробник виконається, і не може читати декоратори на кшталт `@Roles()`. Тому воно підходить для того, що стосується сирого HTTP-обміну:

- логування й вимірювання часу;
- ідентифікатори запитів і кореляції;
- CORS, заголовки безпеки, стиснення, cookie, особливості розбору тіла (сирі тіла для підписів вебхуків);
- просте обмеження частоти запитів за IP.

Для «чи може цей користувач викликати цей обробник?» використовуйте **гард**; для «змінити те, що повертає обробник» — **інтерсептор**. Різниця між middleware, гардами та інтерсепторами — улюблене питання на співбесідах.

## Порядок

1. middleware, зареєстроване через `app.use()`, у порядку реєстрації;
2. middleware модулів: спершу модулі, глибші в дереві імпортів, а в межах модуля — у порядку викликів `apply()`;
3. далі гарди, інтерсептори, пайпи й обробник.
