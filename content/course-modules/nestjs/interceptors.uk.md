**Інтерсептор** обгортає виклик обробника. Він може виконати код до нього, після нього, замінити його результат, обробити його помилки або взагалі його пропустити. Це інструмент Nest для наскрізних задач: логування, вимірювання часу, кешування, форми відповіді, тайм-аутів.

```ts
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const started = Date.now();                                  // до обробника
    const { method, url } = context.switchToHttp().getRequest();
    return next.handle().pipe(
      tap(() => console.log(`${method} ${url} took ${Date.now() - started}ms`)),   // після нього
    );
  }
}
```

`next.handle()` повертає **Observable з RxJS** з результатом обробника. Обробник (і пайпи перед ним) виконуються лише тоді, коли на цей observable підписуються, а це Nest робить за вас наприкінці ланцюжка. Те, що observable видасть останнім, стає відповіддю.

## Мінімум RxJS

Для інтерсепторів багато RxJS не потрібно. Оператори пишуть усередині `.pipe(...)`:

| Оператор | Застосування в інтерсепторі |
| --- | --- |
| `map(fn)` | змінити результат: `map((data) => ({ data }))` |
| `tap(fn)` | побічні дії без зміни результату: логування, метрики, кешування |
| `catchError(fn)` | перетворити помилку на іншу помилку чи запасне значення |
| `timeout(ms)` | помилка `TimeoutError`, якщо обробник надто повільний |
| `finalize(fn)` | виконати після успіху чи помилки: звільнити блокування, зупинити таймер |

І дві функції створення: `of(value)` (observable з одного значення) і `throwError(() => err)`.

## Типові інтерсептори

Загорнути кожну відповідь в один «конверт»:

```ts
return next.handle().pipe(map((data) => ({ data, timestamp: new Date().toISOString() })));
```

Перетворити помилки бібліотеки на HTTP-помилки:

```ts
return next.handle().pipe(
  catchError((err) => throwError(() => (err instanceof EntityNotFoundError ? new NotFoundException() : err))),
);
```

Тайм-аути:

```ts
return next.handle().pipe(
  timeout(5000),
  catchError((err) => throwError(() => (err instanceof TimeoutError ? new RequestTimeoutException() : err))),
);
```

Кешування, яке **пропускає обробник** при влученні:

```ts
const key = request.url;
if (this.cache.has(key)) return of(this.cache.get(key));          // обробник не виконується
return next.handle().pipe(tap((data) => this.cache.set(key, data)));
```

Для справжнього кешування `@nestjs/cache-manager` має `CacheInterceptor` з TTL і підтримкою Redis.

## Прив'язка

```ts
@UseInterceptors(TimingInterceptor)                        // контролер або метод
app.useGlobalInterceptors(new TimingInterceptor());        // глобально, без DI
providers: [{ provide: APP_INTERCEPTOR, useClass: TimingInterceptor }]   // глобально, з DI
```

Інтерсептори утворюють «цибулину»: перший глобальний — зовнішній шар. Його код «до» виконується першим, а код «після» — останнім:

```text
global.before → controller.before → method.before → пайпи → обробник
global.after  ← controller.after  ← method.after  ← результат
```

## Серіалізація

`ClassSerializerInterceptor` застосовує правила class-transformer до повернених об'єктів, тож сутності можуть приховувати поля:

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

Він працює лише з **екземплярами класів**: повертайте `new UserEntity(row)`, а не звичайний об'єкт.

## Коли інтерсептор не допоможе

- Коли обробник впроваджує `@Res()` без passthrough, він надсилає відповідь сам: інтерсептори не можуть її змінити.
- Інтерсептори виконуються **після гардів**: запит, відхилений гардом, до них не доходить, тож інтерсептор логування не бачить 401 (якщо потрібен кожен запит, логуйте в middleware).
- Власні винятки інтерсептора й винятки обробника потрапляють до фільтрів винятків.
