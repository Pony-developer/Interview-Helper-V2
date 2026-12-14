You've met every piece of the pipeline. Here is the whole path of a request, which is one of the most frequent NestJS interview questions:

```text
incoming request
  1. middleware          app.use() first, then module middleware (deeper modules first)
  2. guards              global → controller → method
  3. interceptors before global → controller → method
  4. pipes               global → controller → method → parameter, for each argument
  5. the handler         (and the services it calls)
  6. interceptors after  method → controller → global (reverse order)
  7. exception filters   if anything from 2 to 6 threw: method → controller → global, first match only
outgoing response
```

A few consequences worth remembering:

- a guard that denies access stops the request before any interceptor or pipe runs, so validation errors never mask a 401/403;
- pipes run *inside* the interceptors' observable, so an interceptor can measure them and catch their errors;
- a filter handles errors from guards, interceptors, pipes and handlers, but middleware errors only reach global filters;
- only one filter handles an exception.

## Global, controller or method?

| Enhancer | Global, no DI | Global, with DI | Controller / method |
| --- | --- | --- | --- |
| Guard | `app.useGlobalGuards()` | `APP_GUARD` | `@UseGuards()` |
| Interceptor | `app.useGlobalInterceptors()` | `APP_INTERCEPTOR` | `@UseInterceptors()` |
| Pipe | `app.useGlobalPipes()` | `APP_PIPE` | `@UsePipes()`, or on a parameter |
| Filter | `app.useGlobalFilters()` | `APP_FILTER` | `@UseFilters()` |

One trap: enhancers registered with `app.useGlobal…()` in `main.ts` don't exist in **e2e tests**, which build the app from the module, not from `main.ts`. Registering them as `APP_*` providers (or sharing a `setupApp(app)` function between main.ts and tests) avoids "it works in production but not in tests".

## Lifecycle hooks

Nest also calls methods on your providers, controllers and module classes when the **application** starts and stops:

| Hook | When |
| --- | --- |
| `onModuleInit()` | after the module's dependencies are resolved |
| `onApplicationBootstrap()` | after all modules are initialized, before the app starts listening |
| `onModuleDestroy()` | after a shutdown signal or `app.close()` |
| `beforeApplicationShutdown(signal)` | after every `onModuleDestroy()`, before connections are closed |
| `onApplicationShutdown(signal)` | after the connections are closed |

```ts
@Injectable()
export class SearchIndex implements OnModuleInit, OnApplicationShutdown {
  async onModuleInit() {
    await this.client.connect();          // Nest waits for the promise
  }
  async onApplicationShutdown(signal?: string) {
    await this.client.close();
  }
}
```

Hooks may be `async`; Nest awaits them. Modules deeper in the import tree are initialized first, so a `DatabaseModule` imported by `UsersModule` is ready before `UsersService.onModuleInit()` runs. Within a module, providers and controllers come first and the module class last.

Request-scoped and transient providers are created on demand, so lifecycle hooks are **not** called on them.

## Graceful shutdown

In production, a process gets `SIGTERM` (from Kubernetes, Docker or a deploy tool) and has a few seconds to finish. Nest only reacts to signals if you ask:

```ts
const app = await NestFactory.create(AppModule);
app.enableShutdownHooks();       // listen for SIGTERM, SIGINT…
await app.listen(3000);
```

Then the shutdown hooks run: stop taking jobs from the queue, finish in-flight work, close database pools. Listening to signals costs a little memory per listener, which is why it's opt-in.

## Request-scoped providers in the lifecycle

A request-scoped provider (and everything that depends on it) is created when a request arrives and discarded after the response. Use it when the data really is per request, like a tenant connection in a multi-tenant app. For logging context and correlation ids, `AsyncLocalStorage` (via `nestjs-cls`) is cheaper and keeps your providers singletons. **Durable providers** (`durable: true` with a `ContextIdStrategy`) are a middle ground: one instance per tenant instead of per request.
