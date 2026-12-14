Nest has a built-in **exceptions layer**: any exception thrown in a guard, interceptor, pipe or handler that nobody catches is turned into an HTTP response.

## HttpException and its family

```ts
throw new HttpException("Forbidden", HttpStatus.FORBIDDEN);
// 403 { "statusCode": 403, "message": "Forbidden" }

throw new HttpException({ status: 403, error: "Not your cat", code: "CAT_OWNER" }, 403);
// 403 { "status": 403, "error": "Not your cat", "code": "CAT_OWNER" }   (an object is sent as is)
```

Built-in subclasses set the status and a standard body:

```ts
throw new NotFoundException("Cat 5 not found");
// 404 { "message": "Cat 5 not found", "error": "Not Found", "statusCode": 404 }
```

`BadRequestException` (400), `UnauthorizedException` (401), `ForbiddenException` (403), `NotFoundException` (404), `ConflictException` (409), `GoneException` (410), `PayloadTooLargeException` (413), `UnprocessableEntityException` (422), `InternalServerErrorException` (500), `ServiceUnavailableException` (503) and more. They accept a second argument with a `cause` (the original error, for logs) and a `description`.

Anything that **isn't** an `HttpException` (a `TypeError`, a database error) becomes:

```json
{ "statusCode": 500, "message": "Internal server error" }
```

and is logged by `ExceptionsHandler`. The client never sees the internal message or stack, which is what you want.

## Your own exception classes

```ts
export class InsufficientFundsException extends HttpException {
  constructor(balance: number) {
    super({ statusCode: 422, message: "Insufficient funds", balance }, HttpStatus.UNPROCESSABLE_ENTITY);
  }
}
```

A design question you'll meet in reviews: should **services** throw HTTP exceptions? It's convenient and very common. Purists keep services HTTP-free (they may also be called by a queue consumer or a CLI) by throwing domain errors (`class InsufficientFundsError extends Error`) and mapping them to HTTP in a filter or an interceptor. Either way, be consistent across the codebase.

## Exception filters

A filter takes over the response for the exceptions it catches:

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

- `@Catch(A, B)` lists the exception classes it handles; `@Catch()` with no arguments catches **everything**;
- `ArgumentsHost` gives access to the request and response (and works for RPC and WebSocket contexts too);
- the filter must send the response itself.

A catch-all filter is the place for error reporting (Sentry, logs with a request id) and for turning domain errors into HTTP:

```ts
@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof InsufficientFundsError) {
      return super.catch(new UnprocessableEntityException(exception.message), host);
    }
    this.reporter.capture(exception);
    super.catch(exception, host);          // the default behaviour for the rest
  }
}
```

To stay independent of Express, inject `HttpAdapterHost` and answer with `httpAdapter.reply(ctx.getResponse(), body, status)`.

## Binding and order

```ts
@UseFilters(HttpExceptionFilter)                  // method or controller
app.useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter());   // global, no DI
providers: [{ provide: APP_FILTER, useClass: AllExceptionsFilter }]           // global, with DI
```

Only **one** filter handles an exception: Nest tries method filters, then controller filters, then global ones, and takes the first whose `@Catch()` matches. Within one list, the filter registered **last** is tried first. So register the catch-all **before** the specific ones (`useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter())`), or it would swallow everything.

Exceptions thrown in middleware are handled by global filters only.

## Validation errors

`ValidationPipe` throws a `BadRequestException` whose `message` is an **array**. A custom filter that does `exception.message` gets only "Bad Request Exception"; read `exception.getResponse()` to keep the details.
