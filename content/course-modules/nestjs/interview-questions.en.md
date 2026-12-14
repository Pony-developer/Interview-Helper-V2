These are the questions that come up again and again in Node.js backend interviews about NestJS, with the core of a good answer. Say the answer out loud before reading it.

## Architecture

**What is NestJS and why use it over plain Express?**
A framework on top of Express or Fastify that adds an architecture: modules, controllers, providers, dependency injection and a request pipeline. It trades some boilerplate for consistency, testability and a large set of official integrations. Express alone is fine for small services; Nest pays off as the team and codebase grow.

**Explain modules, controllers and providers.**
Controllers map HTTP routes to methods. Providers hold logic and are injected. Modules group them by feature and declare what they export; providers are private to their module unless exported.

**How does dependency injection work in Nest?**
With `emitDecoratorMetadata`, TypeScript records constructor parameter types. At startup Nest reads them, finds a provider for each token in the module's scope (own providers, imported modules' exports, global modules), and creates instances dependencies-first. Classes are tokens by default; for interfaces or values you use string/symbol tokens with `@Inject()`, or abstract classes.

**What are injection scopes?**
DEFAULT (singleton), REQUEST (per request), TRANSIENT (per consumer). Request scope bubbles up the dependency chain and costs performance; prefer singletons and pass request data explicitly or via AsyncLocalStorage.

**What is a dynamic module?**
A module configured at import time via a static method returning a `DynamicModule`: `forRoot()` (once per app), `forFeature()` (per importing module), `register()`; `…Async` variants take a factory resolved through DI.

## The request pipeline

**Describe the request lifecycle.**
Middleware → guards → interceptors (before) → pipes → handler → interceptors (after) → exception filters on error. Global, then controller, then method level.

**Middleware vs guard vs interceptor vs pipe?**
Middleware: raw request/response, no knowledge of the handler (logging, CORS). Guard: authorization with access to the ExecutionContext and metadata. Interceptor: wraps the handler with RxJS (transform results, cache, time, map errors). Pipe: transforms and validates one argument.

**How do you implement role-based access?**
A custom decorator stores roles as metadata (`Reflector.createDecorator` or `SetMetadata`); a guard reads it with `Reflector.getAllAndOverride` from the handler and class and compares it with `request.user.roles`, set by an authentication guard (JWT/Passport). Register guards globally with `APP_GUARD` and mark exceptions with `@Public()`.

**How does validation work?**
DTO classes with class-validator decorators; a global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted` and `transform`. DTOs must be classes so the metatype exists at run time. Nested objects need `@ValidateNested()` and `@Type()`.

**How are errors handled?**
Throw `HttpException` subclasses; unknown errors become a 500 with a generic message. Exception filters (`@Catch()`) customize responses; only the closest matching filter runs.

## Data and testing

**How do you connect a database?**
`TypeOrmModule.forRootAsync` + `forFeature` + `@InjectRepository`, or a `PrismaService` extending `PrismaClient` exported from a global module. Migrations instead of `synchronize`. Transactions via the transaction manager/client passed to every query.

**How do you test a Nest application?**
Unit tests with `Test.createTestingModule()` and `overrideProvider()` for fakes; e2e tests with `createNestApplication()` and supertest, sharing the global setup with `main.ts`; a real database in Docker for integration tests.

## Production and scale

**How do you scale a Nest API?**
Stateless instances behind a load balancer, shared state in Redis/database, slow work in queues (BullMQ), caching, Fastify if throughput matters, and horizontal scaling over clustering.

**How do you shut down gracefully?**
`app.enableShutdownHooks()`, lifecycle hooks to stop consumers and close pools, and a termination grace period longer than the slowest request.

**How do services communicate?**
HTTP for synchronous request-response, messages and events via a broker (`@nestjs/microservices` with RabbitMQ, Kafka, NATS) for decoupling; idempotent consumers, retries with backoff, timeouts, correlation ids.

## How to answer well

- Start with a one-sentence definition, then a concrete example from a project ("we used an APP_GUARD with @Public() so new endpoints were protected by default").
- Mention the trade-off: what it costs, when you wouldn't use it.
- If you don't know a detail, say how you'd find out (docs, the startup log, a quick test in a playground). That's a good answer too.
