**Middleware** is a function that runs before the route handler, with access to the request, the response and `next()`. It's the same concept as in Express; with the default platform it literally is Express middleware.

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

A middleware must do one of two things: call `next()` to pass control on, or end the response (`res.status(429).json(...)`). If it does neither, the request hangs. Calling `next(error)` or throwing sends the error to the exception filters.

## Applying it

Middleware isn't listed in `@Module()`. A module applies it in `configure()`:

```ts
@Module({ controllers: [CatsController] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware, CorrelationIdMiddleware)   // run in this order
      .exclude({ path: "health", method: RequestMethod.GET })
      .forRoutes("*");                                    // every route

    consumer.apply(AuditMiddleware).forRoutes(CatsController);             // all routes of a controller
    consumer.apply(RawBodyMiddleware).forRoutes({ path: "webhooks/*", method: RequestMethod.POST });
  }
}
```

`forRoutes()` takes path strings (wildcards allowed), objects with a path and a method, or controller classes. Class middleware is created with DI, so it can inject services; it lives in the module that applies it.

## Functional middleware

When a middleware needs no dependencies, a plain function is simpler:

```ts
export function requestTimer(req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Started-At", Date.now().toString());
  next();
}

consumer.apply(requestTimer).forRoutes("*");
```

## Global middleware and Express packages

`app.use()` in `main.ts` registers middleware for every route, before module middleware. That's where the Express ecosystem plugs in:

```ts
app.use(helmet());            // security headers
app.use(compression());       // gzip responses
app.use(cookieParser());      // req.cookies
```

Middleware registered with `app.use()` can't use DI. If it needs providers, apply it from a module with `forRoutes("*")`.

## What middleware is good for, and what it isn't

Middleware runs **before routing information is known to Nest's pipeline**: it doesn't know which controller or handler will run, and it can't read decorators like `@Roles()`. That makes it right for things that apply to the raw HTTP exchange:

- logging and timing;
- request ids and correlation ids;
- CORS, security headers, compression, cookies, body parsing quirks (raw bodies for webhook signatures);
- simple rate limiting by IP.

For "may this user call this handler?" use a **guard**; for "change what the handler returns" use an **interceptor**. In interviews, the difference between middleware, guards and interceptors is a favourite question.

## Order

1. middleware registered with `app.use()`, in order;
2. module middleware: modules deeper in the import tree first, and within a module in the order of `apply()` calls;
3. then guards, interceptors, pipes and the handler.
