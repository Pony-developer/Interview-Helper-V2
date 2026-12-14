`providers: [CatsService]` is shorthand. The full form is an object with a **token** (`provide`) and a **recipe**. There are four recipes.

## useValue: a ready-made value

```ts
{ provide: "APP_NAME", useValue: "notes-api" }
{ provide: CatsService, useValue: fakeCatsService }    // the classic test double
```

Nest injects the value as it is. Good for constants, configuration objects and mocks.

## useClass: pick the implementation

```ts
{ provide: Mailer, useClass: process.env.NODE_ENV === "test" ? FakeMailer : SmtpMailer }
```

The token stays the same for every consumer; the module decides which class stands behind it. Nest creates it and injects its dependencies as usual.

## useFactory: build it in code

```ts
{
  provide: DB_CONNECTION,
  useFactory: async (config: ConfigService, logger: Logger) => {
    const connection = await createConnection(config.get("DATABASE_URL"));
    logger.log("Database connected");
    return connection;
  },
  inject: [ConfigService, Logger],          // the factory's arguments, in order
}
```

`inject` lists tokens; Nest resolves them and passes them to the factory. A factory may be `async`: Nest **waits for it before the application starts**, so everything that injects `DB_CONNECTION` receives a ready connection, never a promise. An item of `inject` can be optional: `{ token: CACHE, optional: true }`.

## useExisting: an alias

```ts
{ provide: "LegacyCatsService", useExisting: CatsService }
```

Two tokens, **one** instance. Handy when old code asks for a token you've renamed.

## Tokens

A token is a class, a string or a symbol:

```ts
export const CONFIG = Symbol("CONFIG");     // symbols can't collide by accident
constructor(@Inject(CONFIG) private readonly config: AppConfig) {}
```

String tokens are easy to mistype and can collide between libraries; prefer `Symbol()` or a class, and export the token from one file. `@Inject()` is required for every non-class token, because the type annotation alone (`AppConfig`, an interface) is erased.

## Optional dependencies

```ts
constructor(@Optional() @Inject(METRICS) private readonly metrics?: Metrics) {}
```

Without `@Optional()`, a missing provider stops the application at startup. With it, Nest passes `undefined`.

## Injection scopes

Every provider has a **scope**: how long its instance lives.

| Scope | Instance | Use for |
| --- | --- | --- |
| `DEFAULT` | one for the whole application (singleton) | almost everything |
| `REQUEST` | a new one for each incoming request | per-request data: the tenant, the user, a request id |
| `TRANSIENT` | a new one for every class that injects it | stateful helpers that must not be shared |

```ts
@Injectable({ scope: Scope.REQUEST })
export class RequestContext {
  constructor(@Inject(REQUEST) private readonly request: Request) {}
  get tenantId() {
    return this.request.headers["x-tenant-id"];
  }
}
```

Two rules to remember:

1. **The scope bubbles up.** A controller that injects a service that injects a request-scoped provider becomes request-scoped too: all of them are created again for every request.
2. **It costs.** Creating a chain of objects per request is slower and puts pressure on the garbage collector. Prefer singletons, and pass request data as arguments. For logging context, Node's `AsyncLocalStorage` (for example with the `nestjs-cls` package) gives per-request data without request scope.

## Asynchronous initialization without a factory

If a class needs async setup, use a lifecycle hook instead of awaiting in the constructor (constructors can't be `async`):

```ts
@Injectable()
export class SearchIndex implements OnModuleInit {
  async onModuleInit() {
    await this.load();          // Nest waits for it before the app starts listening
  }
}
```

The lifecycle module covers all hooks.
