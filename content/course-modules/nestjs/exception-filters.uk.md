У Nest є вбудований **шар винятків**: будь-який виняток, кинутий у гарді, інтерсепторі, пайпі чи обробнику, якого ніхто не перехопив, перетворюється на HTTP-відповідь.

## HttpException і його родина

```ts
throw new HttpException("Forbidden", HttpStatus.FORBIDDEN);
// 403 { "statusCode": 403, "message": "Forbidden" }

throw new HttpException({ status: 403, error: "Not your cat", code: "CAT_OWNER" }, 403);
// 403 { "status": 403, "error": "Not your cat", "code": "CAT_OWNER" }   (об'єкт надсилається як є)
```

Вбудовані підкласи задають статус і стандартне тіло:

```ts
throw new NotFoundException("Cat 5 not found");
// 404 { "message": "Cat 5 not found", "error": "Not Found", "statusCode": 404 }
```

`BadRequestException` (400), `UnauthorizedException` (401), `ForbiddenException` (403), `NotFoundException` (404), `ConflictException` (409), `GoneException` (410), `PayloadTooLargeException` (413), `UnprocessableEntityException` (422), `InternalServerErrorException` (500), `ServiceUnavailableException` (503) та інші. Вони приймають другий аргумент із `cause` (початкова помилка, для журналу) і `description`.

Усе, що **не є** `HttpException` (`TypeError`, помилка бази даних), перетворюється на:

```json
{ "statusCode": 500, "message": "Internal server error" }
```

і записується в журнал `ExceptionsHandler`. Клієнт ніколи не бачить внутрішнього повідомлення чи стеку, і саме це вам і потрібно.

## Власні класи винятків

```ts
export class InsufficientFundsException extends HttpException {
  constructor(balance: number) {
    super({ statusCode: 422, message: "Insufficient funds", balance }, HttpStatus.UNPROCESSABLE_ENTITY);
  }
}
```

Питання дизайну, яке трапляється на review: чи повинні **сервіси** кидати HTTP-винятки? Це зручно й дуже поширено. Пуристи тримають сервіси без HTTP (їх може викликати й споживач черги чи CLI): вони кидають доменні помилки (`class InsufficientFundsError extends Error`) і перетворюють їх на HTTP у фільтрі чи інтерсепторі. У будь-якому разі будьте послідовними в усій кодовій базі.

## Фільтри винятків

Фільтр бере відповідь на себе для винятків, які перехоплює:

```ts
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();

    response.status(status).json({
      statusCode: status,
      path: request.url,
      timestamp: new Date().toISOString(),
      error: exception.getResponse(),
    });
  }
}
```

- `@Catch(A, B)` перелічує класи винятків, які він обробляє; `@Catch()` без аргументів перехоплює **все**;
- `ArgumentsHost` дає доступ до запиту й відповіді (і працює також для контекстів RPC і WebSocket);
- фільтр мусить сам надіслати відповідь.

Фільтр, що перехоплює все, — місце для звітів про помилки (Sentry, журнали з id запиту) і для перетворення доменних помилок на HTTP:

```ts
@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof InsufficientFundsError) {
      return super.catch(new UnprocessableEntityException(exception.message), host);
    }
    this.reporter.capture(exception);
    super.catch(exception, host);          // стандартна поведінка для решти
  }
}
```

Щоб не залежати від Express, впровадьте `HttpAdapterHost` і відповідайте через `httpAdapter.reply(ctx.getResponse(), body, status)`.

## Прив'язка й порядок

```ts
@UseFilters(HttpExceptionFilter)                  // метод або контролер
app.useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter());   // глобально, без DI
providers: [{ provide: APP_FILTER, useClass: AllExceptionsFilter }]           // глобально, з DI
```

Виняток обробляє лише **один** фільтр: Nest пробує фільтри методу, потім контролера, потім глобальні й бере перший, чий `@Catch()` збігся. У межах одного списку першим пробується фільтр, зареєстрований **останнім**. Тому реєструйте фільтр «для всього» **перед** конкретними (`useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter())`), інакше він поглине все.

Винятки, кинуті в middleware, обробляють лише глобальні фільтри.

## Помилки валідації

`ValidationPipe` кидає `BadRequestException`, чий `message` — **масив**. Власний фільтр, що бере `exception.message`, отримає лише «Bad Request Exception»; читайте `exception.getResponse()`, щоб зберегти подробиці.
