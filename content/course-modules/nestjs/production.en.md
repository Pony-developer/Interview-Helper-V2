A checklist of what turns a working Nest app into one you can run in production, and what interviewers ask about.

## API documentation with OpenAPI

```ts
const config = new DocumentBuilder().setTitle("Shop API").setVersion("1.0").addBearerAuth().build();
const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup("docs", app, document);     // UI at /docs, JSON at /docs-json
```

`@nestjs/swagger` reads routes, parameters and DTO classes. Describe properties with `@ApiProperty()`, or enable the Nest CLI plugin, which infers them from TypeScript types and comments. Clients and front-end types can be generated from the document.

## Security basics

- `app.use(helmet())`: security headers;
- `app.enableCors({ origin: ["https://shop.example.com"], credentials: true })`: list allowed origins, don't reflect any origin with credentials;
- a global `ValidationPipe` with `whitelist` and `forbidNonWhitelisted`: no mass assignment;
- `@nestjs/throttler` for rate limiting, stricter on login and password reset;
- hash passwords with argon2 or bcrypt; short-lived JWTs, secrets from the environment;
- never leak internals: the default 500 response hides the message, keep it that way;
- serialize responses: entities pass through `ClassSerializerInterceptor`, with `@Exclude()` on secrets, or map to response DTOs;
- limit body size (`app.useBodyParser("json", { limit: "100kb" })` with the Express platform) and paginate lists.

## Logging and observability

The built-in `Logger` is fine in development. In production, log **structured JSON** to stdout with a request id, using `nestjs-pino` or a custom `LoggerService`:

```ts
const app = await NestFactory.create(AppModule, { bufferLogs: true });
app.useLogger(app.get(PinoLogger));
```

Add metrics (Prometheus via `@willsoto/nestjs-prometheus`) and tracing (OpenTelemetry auto-instruments HTTP, Express and database clients). Log at boundaries (request in/out, external calls, errors), not in every function.

## Health checks

`@nestjs/terminus` builds endpoints for load balancers and Kubernetes:

```ts
@Get("health")
@HealthCheck()
check() {
  return this.health.check([() => this.db.pingCheck("database"), () => this.memory.checkHeap("heap", 300 * 1024 * 1024)]);
}
```

**Liveness** says "the process isn't stuck" (restart me if not); **readiness** says "I can serve traffic now" (dependencies answer). Keep health routes out of the global prefix, auth and rate limits: `app.setGlobalPrefix("api", { exclude: ["health"] })`.

## Performance

- Switch the platform to **Fastify** (`NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter())`) for more throughput; replace Express-only middleware.
- Avoid request-scoped providers on hot paths.
- Don't block the event loop: move CPU-heavy work to worker threads or queues.
- Cache expensive reads (`@nestjs/cache-manager` with Redis), compress responses (often done by the reverse proxy).
- Build with SWC (`nest start -b swc`) for faster compiles; it doesn't affect runtime speed.

## Shipping it

- Multi-stage Dockerfile: build with dev dependencies, run `node dist/main` with production dependencies only, as a non-root user.
- `app.enableShutdownHooks()` and a grace period, so deploys don't cut requests.
- Configuration from the environment, validated at startup; migrations run as a separate deploy step.
- Several stateless instances behind a load balancer: sessions, caches and WebSocket rooms in Redis.
- API versioning (`app.enableVersioning({ type: VersioningType.URI })`) before you need to break a contract.

## Monorepos

The Nest CLI supports **monorepo mode** with several apps (`apps/api`, `apps/worker`) and shared libraries (`libs/database`, `libs/auth`) in one repository: `nest generate app worker`, `nest generate library auth`. Nx is a popular alternative for larger setups.
