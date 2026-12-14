**Гард** відповідає на одне питання: чи може цей запит дійти до обробника? Він виконується після всього middleware і перед інтерсепторами та пайпами.

```ts
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    return request.headers["x-api-key"] === this.config.get("API_KEY");
  }
}
```

- повернути `true` (або проміс/observable з `true`): запит іде далі;
- повернути `false`: Nest відповідає **403** `{ "message": "Forbidden resource", "error": "Forbidden", "statusCode": 403 }`;
- кинути виняток: замість цього надсилається ваш виняток, зазвичай `UnauthorizedException` (401), коли того, хто викликає, не ідентифіковано.

401 означає «я не знаю, хто ви», а 403 — «знаю, і вам не можна».

## ExecutionContext

На відміну від middleware, гард точно знає, що зараз виконається:

```ts
context.getHandler();              // метод, наприклад CatsController.prototype.remove
context.getClass();                // клас контролера
context.switchToHttp().getRequest();
context.getType();                 // "http", "rpc" чи "ws": той самий гард може обслуговувати мікросервіси й WebSocket
```

Саме це робить можливою авторизацію на основі метаданих.

## Прив'язка гардів

```ts
@UseGuards(AuthGuard)                       // контролер або метод
@Controller("cats")
export class CatsController {}

app.useGlobalGuards(new ThrottleGuard());   // кожен маршрут, без DI

@Module({ providers: [{ provide: APP_GUARD, useClass: AuthGuard }] })   // кожен маршрут, з DI
export class AppModule {}
```

Гарди виконуються спершу глобальні, потім контролера, потім методу; кілька провайдерів `APP_GUARD` виконуються в порядку реєстрації. Перший, хто відмовив, зупиняє запит.

## Ролі через метадані

Додайте дані до обробника декоратором і прочитайте їх у гарді через `Reflector`:

```ts
export const Roles = Reflector.createDecorator<Role[]>();

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);
    if (!required) return true;                       // немає @Roles(): будь-хто, хто увійшов
    const { user } = context.switchToHttp().getRequest();
    return required.some((role) => user?.roles?.includes(role));
  }
}

@Roles(["admin"])
@Delete(":id")
remove(@Param("id") id: string) {}
```

`getAllAndOverride` спершу перевіряє обробник, а потім клас, тож метод може перевизначити свій контролер. `getAllAndMerge` натомість об'єднує обидва значення. Старіший стиль — `SetMetadata("roles", [...])` з `reflector.get("roles", context.getHandler())`; він працює так само, але з рядковим ключем.

Поширений патерн — глобальний гард автентифікації з можливістю відмовитися:

```ts
export const IS_PUBLIC = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC, true);
// у гарді: if (this.reflector.getAllAndOverride(IS_PUBLIC, [handler, class])) return true;
```

Безпечно за замовчуванням: новий ендпоінт захищено, доки хтось не позначить його публічним.

## Власні декоратори параметрів

Коли гард поклав користувача в запит, читайте його декоратором замість `@Req()`:

```ts
export const CurrentUser = createParamDecorator((field: keyof User | undefined, ctx: ExecutionContext) => {
  const user = ctx.switchToHttp().getRequest().user;
  return field ? user?.[field] : user;
});

@Get("me")
me(@CurrentUser() user: User) {}
```

`applyDecorators()` об'єднує кілька декораторів в один: `export const Auth = (...roles: Role[]) => applyDecorators(Roles(roles), UseGuards(AuthGuard, RolesGuard), ApiBearerAuth());`.

## Автентифікація з JWT

Звичне налаштування для API:

1. `POST /auth/login` перевіряє пароль (захешований bcrypt чи argon2, ніколи не збережений відкритим текстом) і повертає підписаний **access-токен**: `jwtService.signAsync({ sub: user.id, roles: user.roles })` з `@nestjs/jwt`.
2. Клієнт надсилає `Authorization: Bearer <token>` з кожним запитом.
3. Гард перевіряє підпис і термін дії (`jwtService.verifyAsync(token)`) і додає корисне навантаження як `request.user`. Звертатися до бази не потрібно.

З **Passport** (`@nestjs/passport`) ви пишете стратегію й використовуєте її гард:

```ts
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: config.getOrThrow("JWT_SECRET") });
  }
  validate(payload: { sub: number; roles: Role[] }) {
    return { id: payload.sub, roles: payload.roles };      // стає request.user
  }
}

@UseGuards(AuthGuard("jwt"))
```

Про що питають на співбесідах:

- корисне навантаження JWT **підписане, а не зашифроване**: декодувати його може будь-хто, тож ніколи не кладіть туди секрети;
- access-токени короткоживучі (хвилини); новий видає **refresh-токен** (зберігається на сервері захешованим і змінюється після кожного використання);
- stateless-JWT не можна відкликати до спливання терміну без списку заборонених токенів чи короткого терміну дії;
- для браузерів cookie з httpOnly, Secure і SameSite захищає токен від XSS краще, ніж `localStorage`.

Сюди ж належить обмеження частоти: `@nestjs/throttler` надає `ThrottlerGuard`, який реєструють як `APP_GUARD`.
