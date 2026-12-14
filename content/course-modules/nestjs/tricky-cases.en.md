Interviewers like code-reading questions: "what does this return?", "why does this fail?". Here are the cases that come up most, each one a real bug from real codebases.

## 1. Route order

```ts
@Get(":id") findOne(@Param("id", ParseIntPipe) id: number) {}
@Get("search") search() {}
```

`GET /items/search` hits `findOne` and fails with "numeric string is expected". Routes match in declaration order: static paths first.

## 2. A missing await

```ts
const user = this.users.findOne(id);          // a Promise
if (!user) throw new NotFoundException();     // never thrown: a Promise is truthy
return user;
```

The 404 never happens. Lint with `@typescript-eslint/no-floating-promises` and `no-misused-promises`.

## 3. The provider is registered twice

Adding `UsersService` to the providers of `OrdersModule` "fixes" the DI error but creates a **second** instance with separate state. Export it from `UsersModule` and import that module.

## 4. Injecting an interface

```ts
constructor(private readonly repo: UserRepository) {}   // UserRepository is an interface
```

"Nest can't resolve dependencies … argument Object at index [0]". Interfaces are erased. Use an injection token or an abstract class.

## 5. No @Injectable()

A class with constructor dependencies but no decorator emits no metadata. Nest calls `new Service()` with no arguments, and the dependency is `undefined` at the first call: "Cannot read properties of undefined". No startup error warns you.

## 6. DTO as an interface or type

With a global `ValidationPipe`, `@Body() dto: CreateUserDto` where `CreateUserDto` is an interface is **not validated** at all: the metatype is `Object`. Same if you forget the decorators on a nested property.

## 7. @Res() without passthrough

```ts
@Get() list(@Res() res: Response) { res.header("X-Total", "3"); return this.items; }
```

The request hangs: injecting `@Res()` means you send the response. Use `@Res({ passthrough: true })`, or return the data and set headers with `@Header()`.

## 8. State in a singleton

```ts
@Injectable() export class CartService { private userId: string; setUser(id) { this.userId = id; } }
```

Every request shares this instance, so concurrent users overwrite each other. Pass the user as an argument, or use request scope or AsyncLocalStorage.

## 9. Global setup only in main.ts

`useGlobalPipes`, `useGlobalFilters`, `setGlobalPrefix` in `main.ts` don't exist in e2e tests that build the app from the module. Use `APP_*` providers or a shared setup function.

## 10. Order of global filters

`app.useGlobalFilters(new HttpFilter(), new CatchAllFilter())` sends every exception, HTTP ones included, to the catch-all, because the filter registered **last** is tried first. Register the catch-all first.

## 11. Circular imports

`UsersModule` ↔ `AuthModule` importing each other: one of them is `undefined` when the decorator runs. `forwardRef()` on both sides works around it; extracting the shared part is the real fix.

## 12. Request scope everywhere

Marking a logger `Scope.REQUEST` to log the request id quietly makes every controller and service that depends on it request-scoped: a full object graph per request. Use `nestjs-cls` or pass context explicitly.

## 13. `ClientProxy.send()` never sent

`this.client.send("pattern", data)` returns a cold Observable. Without `firstValueFrom()` or `subscribe()`, nothing is sent.

## 14. Throwing from an async callback outside the pipeline

An error thrown in `setTimeout` or an event emitter listener isn't caught by Nest's exception filters, because it happens outside the request: it becomes an unhandled exception or rejection. Catch and log errors in background code yourself.

The practice that follows hides five of these in one small application.
