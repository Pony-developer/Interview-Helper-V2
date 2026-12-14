An **interceptor** wraps the call to the handler. It can run code before it, after it, replace its result, handle its errors, or skip it entirely. It's Nest's tool for aspect-oriented concerns: logging, timing, caching, response shaping, timeouts.

```ts
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const started = Date.now();                                  // before the handler
    const { method, url } = context.switchToHttp().getRequest();
    return next.handle().pipe(
      tap(() => console.log(`${method} ${url} took ${Date.now() - started}ms`)),   // after it
    );
  }
}
```

`next.handle()` returns an **RxJS Observable** of the handler's result. The handler (and the pipes before it) only run when that observable is subscribed, which Nest does for you at the end of the chain. Whatever the observable emits last becomes the response.

## Just enough RxJS

You don't need much of RxJS for interceptors. The operators go inside `.pipe(...)`:

| Operator | Use in an interceptor |
| --- | --- |
| `map(fn)` | change the result: `map((data) => ({ data }))` |
| `tap(fn)` | side effects without changing it: logging, metrics, caching |
| `catchError(fn)` | turn an error into another error or a fallback value |
| `timeout(ms)` | fail with `TimeoutError` if the handler is too slow |
| `finalize(fn)` | run after success or failure: release a lock, stop a timer |

And two creation functions: `of(value)` (an observable of one value) and `throwError(() => err)`.

## Typical interceptors

Wrapping every response in one envelope:

```ts
return next.handle().pipe(map((data) => ({ data, timestamp: new Date().toISOString() })));
```

Mapping errors from a library into HTTP errors:

```ts
return next.handle().pipe(
  catchError((err) => throwError(() => (err instanceof EntityNotFoundError ? new NotFoundException() : err))),
);
```

Timeouts:

```ts
return next.handle().pipe(
  timeout(5000),
  catchError((err) => throwError(() => (err instanceof TimeoutError ? new RequestTimeoutException() : err))),
);
```

Caching, which **skips the handler** on a hit:

```ts
const key = request.url;
if (this.cache.has(key)) return of(this.cache.get(key));          // the handler never runs
return next.handle().pipe(tap((data) => this.cache.set(key, data)));
```

For real caching, `@nestjs/cache-manager` ships a `CacheInterceptor` with TTLs and Redis support.

## Binding

```ts
@UseInterceptors(TimingInterceptor)                        // controller or method
app.useGlobalInterceptors(new TimingInterceptor());        // global, no DI
providers: [{ provide: APP_INTERCEPTOR, useClass: TimingInterceptor }]   // global, with DI
```

Interceptors form an onion: the first global one is the outermost. Its "before" code runs first and its "after" code runs last:

```text
global.before → controller.before → method.before → pipes → handler
global.after  ← controller.after  ← method.after  ← result
```

## Serialization

`ClassSerializerInterceptor` applies class-transformer's rules to the returned objects, so entities can hide fields:

```ts
export class UserEntity {
  id: number;
  email: string;
  @Exclude() passwordHash: string;
  @Expose() get displayName() { return this.email.split("@")[0]; }
  constructor(partial: Partial<UserEntity>) { Object.assign(this, partial); }
}

app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
```

It only works on **class instances**: return `new UserEntity(row)`, not a plain object.

## When an interceptor can't help

- When the handler injects `@Res()` without passthrough, it sends the response itself: interceptors can't change it.
- Interceptors run **after guards**: a request rejected by a guard never reaches them, so a logging interceptor doesn't see 401s (log in middleware if you need every request).
- An interceptor's own exceptions, and the handler's, go to the exception filters.
