A **guard** answers one question: may this request reach the handler? It runs after all middleware and before interceptors and pipes.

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

- return `true` (or a promise/observable of `true`): the request continues;
- return `false`: Nest answers **403** `{ "message": "Forbidden resource", "error": "Forbidden", "statusCode": 403 }`;
- throw: your exception is sent instead, typically `UnauthorizedException` (401) when the caller isn't identified.

401 means "I don't know who you are", 403 "I know, and you may not".

## ExecutionContext

Unlike middleware, a guard knows exactly what is about to run:

```ts
context.getHandler();              // the method, e.g. CatsController.prototype.remove
context.getClass();                // the controller class
context.switchToHttp().getRequest();
context.getType();                 // "http", "rpc" or "ws": the same guard can serve microservices and WebSockets
```

That's what makes metadata-driven authorization possible.

## Binding guards

```ts
@UseGuards(AuthGuard)                       // a controller or a method
@Controller("cats")
export class CatsController {}

app.useGlobalGuards(new ThrottleGuard());   // every route, no DI

@Module({ providers: [{ provide: APP_GUARD, useClass: AuthGuard }] })   // every route, with DI
export class AppModule {}
```

Guards run global first, then controller, then method; several `APP_GUARD` providers run in registration order. The first that denies stops the request.

## Roles with metadata

Attach data to a handler with a decorator, read it in the guard with `Reflector`:

```ts
export const Roles = Reflector.createDecorator<Role[]>();

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);
    if (!required) return true;                       // no @Roles(): anyone signed in
    const { user } = context.switchToHttp().getRequest();
    return required.some((role) => user?.roles?.includes(role));
  }
}

@Roles(["admin"])
@Delete(":id")
remove(@Param("id") id: string) {}
```

`getAllAndOverride` checks the handler first and falls back to the class, so a method can override its controller. `getAllAndMerge` combines both instead. The older style is `SetMetadata("roles", [...])` with `reflector.get("roles", context.getHandler())`; it works the same way with a string key.

A common pattern is a global auth guard with an opt-out:

```ts
export const IS_PUBLIC = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC, true);
// in the guard: if (this.reflector.getAllAndOverride(IS_PUBLIC, [handler, class])) return true;
```

Secure by default: a new endpoint is protected unless someone marks it public.

## Custom parameter decorators

Once a guard has put the user on the request, read it with a decorator instead of `@Req()`:

```ts
export const CurrentUser = createParamDecorator((field: keyof User | undefined, ctx: ExecutionContext) => {
  const user = ctx.switchToHttp().getRequest().user;
  return field ? user?.[field] : user;
});

@Get("me")
me(@CurrentUser() user: User) {}
```

`applyDecorators()` bundles several decorators into one: `export const Auth = (...roles: Role[]) => applyDecorators(Roles(roles), UseGuards(AuthGuard, RolesGuard), ApiBearerAuth());`.

## Authentication with JWT

The usual setup for an API:

1. `POST /auth/login` checks the password (hashed with bcrypt or argon2, never stored in plain text) and returns a signed **access token**: `jwtService.signAsync({ sub: user.id, roles: user.roles })` from `@nestjs/jwt`.
2. The client sends `Authorization: Bearer <token>` with every request.
3. A guard verifies the signature and the expiry (`jwtService.verifyAsync(token)`) and attaches the payload as `request.user`. No database lookup is needed.

With **Passport** (`@nestjs/passport`), you write a strategy and use its guard:

```ts
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: config.getOrThrow("JWT_SECRET") });
  }
  validate(payload: { sub: number; roles: Role[] }) {
    return { id: payload.sub, roles: payload.roles };      // becomes request.user
  }
}

@UseGuards(AuthGuard("jwt"))
```

Things interviewers ask about:

- a JWT payload is **signed, not encrypted**: anyone can decode it, so never put secrets in it;
- access tokens are short-lived (minutes); a **refresh token** (stored hashed on the server, rotated on use) gets a new one;
- you can't revoke a stateless JWT before it expires without a denylist or short lifetimes;
- for browsers, an httpOnly, Secure, SameSite cookie protects the token from XSS better than `localStorage`.

Rate limiting belongs here too: `@nestjs/throttler` provides a `ThrottlerGuard` you register as `APP_GUARD`.
