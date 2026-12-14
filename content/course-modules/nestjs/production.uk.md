Перелік того, що перетворює робочий застосунок на Nest на такий, який можна запускати в продакшні, і про що питають на співбесідах.

## Документація API з OpenAPI

```ts
const config = new DocumentBuilder().setTitle("Shop API").setVersion("1.0").addBearerAuth().build();
const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup("docs", app, document);     // інтерфейс на /docs, JSON на /docs-json
```

`@nestjs/swagger` читає маршрути, параметри й класи DTO. Описуйте властивості через `@ApiProperty()` або ввімкніть плагін Nest CLI, який виводить їх із типів TypeScript і коментарів. З документа можна згенерувати клієнтів і типи для фронтенду.

## Основи безпеки

- `app.use(helmet())`: заголовки безпеки;
- `app.enableCors({ origin: ["https://shop.example.com"], credentials: true })`: перелічіть дозволені джерела, не віддзеркалюйте будь-яке джерело разом із credentials;
- глобальний `ValidationPipe` з `whitelist` і `forbidNonWhitelisted`: жодного mass assignment;
- `@nestjs/throttler` для обмеження частоти, суворіше на вході й скиданні пароля;
- хешуйте паролі argon2 чи bcrypt; короткоживучі JWT, секрети з оточення;
- ніколи не розкривайте внутрішні подробиці: стандартна відповідь 500 приховує повідомлення, так і лишайте;
- серіалізуйте відповіді: сутності проходять через `ClassSerializerInterceptor` з `@Exclude()` на секретах, або перетворюються на DTO відповіді;
- обмежуйте розмір тіла (`app.useBodyParser("json", { limit: "100kb" })` на платформі Express) і розбивайте списки на сторінки.

## Логування та спостережуваність

Вбудований `Logger` годиться для розробки. У продакшні пишіть **структурований JSON** у stdout з id запиту через `nestjs-pino` або власний `LoggerService`:

```ts
const app = await NestFactory.create(AppModule, { bufferLogs: true });
app.useLogger(app.get(PinoLogger));
```

Додайте метрики (Prometheus через `@willsoto/nestjs-prometheus`) і трасування (OpenTelemetry автоматично інструментує HTTP, Express і клієнти баз даних). Логуйте на межах (запит на вході й виході, зовнішні виклики, помилки), а не в кожній функції.

## Перевірки стану

`@nestjs/terminus` будує ендпоінти для балансувальників і Kubernetes:

```ts
@Get("health")
@HealthCheck()
check() {
  return this.health.check([() => this.db.pingCheck("database"), () => this.memory.checkHeap("heap", 300 * 1024 * 1024)]);
}
```

**Liveness** каже «процес не завис» (інакше перезапустіть мене); **readiness** — «я можу приймати трафік зараз» (залежності відповідають). Тримайте маршрути health поза глобальним префіксом, автентифікацією й обмеженням частоти: `app.setGlobalPrefix("api", { exclude: ["health"] })`.

## Продуктивність

- Переведіть платформу на **Fastify** (`NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter())`) заради більшої пропускної здатності; замініть middleware, що працює лише з Express.
- Уникайте провайдерів з областю запиту на «гарячих» шляхах.
- Не блокуйте цикл подій: переносьте важку для процесора роботу в worker threads чи черги.
- Кешуйте дорогі читання (`@nestjs/cache-manager` з Redis), стискайте відповіді (часто це робить зворотний проксі).
- Збирайте через SWC (`nest start -b swc`) для швидшої компіляції; на швидкість виконання це не впливає.

## Постачання

- Багатоетапний Dockerfile: збірка з dev-залежностями, запуск `node dist/main` лише з продакшн-залежностями, від імені не-root користувача.
- `app.enableShutdownHooks()` і період очікування, щоб розгортання не обривали запити.
- Конфігурація з оточення, перевірена під час запуску; міграції виконуються окремим кроком розгортання.
- Кілька stateless-екземплярів за балансувальником: сесії, кеші й кімнати WebSocket — у Redis.
- Версіонування API (`app.enableVersioning({ type: VersioningType.URI })`) ще до того, як доведеться ламати контракт.

## Монорепозиторії

Nest CLI підтримує **режим монорепозиторію** з кількома застосунками (`apps/api`, `apps/worker`) і спільними бібліотеками (`libs/database`, `libs/auth`) в одному репозиторії: `nest generate app worker`, `nest generate library auth`. Для більших конфігурацій популярна альтернатива — Nx.
