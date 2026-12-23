import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { ClassSerializerInterceptor, Controller, Get, INestApplication, NotFoundException, Param, ParseIntPipe } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Test } from "@nestjs/testing";
import { Exclude, Expose, Transform } from "class-transformer";
import request from "supertest";

const ROWS = [
  { id: 1, email: "ada@example.com", passwordHash: "$argon2id$v=19$abc", internalNotes: "VIP, refund approved", createdAt: new Date("2024-03-15T09:30:00Z") },
  { id: 2, email: "linus@example.com", passwordHash: "$argon2id$v=19$def", internalNotes: "", createdAt: new Date("2025-11-02T17:05:00Z") },
];
`;

const CONTROLLERS = `
@Controller()
class HealthController {
  @Get("health")
  health() {
    return { status: "ok" };
  }
}
`;

const CHECKS = `
// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ controllers: [UsersController, HealthController] }).compile();
const app = moduleRef.createNestApplication();
setupApp(app);
await app.init();
const http = request(app.getHttpServer());

let res = await http.get("/api/users/1");
console.log("GET /api/users/1 ->", res.status, res.body);
console.log("CORS:", res.headers["access-control-allow-origin"]);
res = await http.get("/api/users");
console.log("GET /api/users ->", res.status, res.body);
res = await http.get("/health");
console.log("GET /health ->", res.status, res.body);
res = await http.get("/api/health");
console.log("GET /api/health ->", res.status);
res = await http.get("/users/1");
console.log("GET /users/1 ->", res.status);
`;

export const beyondHttpModule: ModuleDef = {
  slug: "beyond-http",
  title: L("Beyond REST and into production", "За межами REST і в продакшн"),
  slides: [
    lecture("microservices-realtime", L("Microservices, queues, WebSockets and GraphQL", "Мікросервіси, черги, WebSocket і GraphQL")),
    lecture("production", L("Production: OpenAPI, security, logging, health and performance", "Продакшн: OpenAPI, безпека, логування, health і продуктивність")),
    nestPractice({
      slug: "production-ready-api",
      title: L("Practice: Hide secrets and prepare for production", "Практика: Приховуємо секрети й готуємося до продакшну"),
      starter: `${HEAD}
// TODO: hide passwordHash and internalNotes, add a displayName getter (the part of the email before "@"),
// and send createdAt as "YYYY-MM-DD"
class UserEntity {
  id: number;
  email: string;
  passwordHash: string;
  internalNotes: string;
  createdAt: Date;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}

@Controller("users")
class UsersController {
  @Get()
  findAll() {
    return ROWS; // TODO: the serializer only works on class instances
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    const row = ROWS.find((r) => r.id === id);
    if (!row) throw new NotFoundException();
    return row; // TODO
  }
}
${CONTROLLERS}
function setupApp(app: INestApplication) {
  // TODO: every route under /api except health; CORS only for https://shop.example.com;
  // serialize every response with class-transformer's rules
}
${CHECKS}`,
      solution: `${HEAD}
class UserEntity {
  id: number;
  email: string;

  @Exclude()
  passwordHash: string;

  @Exclude()
  internalNotes: string;

  @Transform(({ value }) => (value as Date).toISOString().slice(0, 10))
  createdAt: Date;

  @Expose()
  get displayName() {
    return this.email.split("@")[0];
  }

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}

@Controller("users")
class UsersController {
  @Get()
  findAll() {
    return ROWS.map((row) => new UserEntity(row));
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    const row = ROWS.find((r) => r.id === id);
    if (!row) throw new NotFoundException();
    return new UserEntity(row);
  }
}
${CONTROLLERS}
function setupApp(app: INestApplication) {
  app.setGlobalPrefix("api", { exclude: ["health"] });
  app.enableCors({ origin: "https://shop.example.com" });
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
}
${CHECKS}`,
      expectedOutput: "GET /api/users/1 -> 200 {\n  id: 1,\n  email: 'ada@example.com',\n  createdAt: '2024-03-15',\n  displayName: 'ada'\n}\nCORS: https://shop.example.com\nGET /api/users -> 200 [\n  {\n    id: 1,\n    email: 'ada@example.com',\n    createdAt: '2024-03-15',\n    displayName: 'ada'\n  },\n  {\n    id: 2,\n    email: 'linus@example.com',\n    createdAt: '2025-11-02',\n    displayName: 'linus'\n  }\n]\nGET /health -> 200 { status: 'ok' }\nGET /api/health -> 404\nGET /users/1 -> 404\n",
    }),
    quiz("beyond-http-quiz", L("Quiz: Beyond REST and production", "Квіз: За межами REST і продакшн"), [
      q(
        "message-vs-event",
        L("In Nest microservices, what is the difference between `@MessagePattern()` and `@EventPattern()`?", "Яка різниця між `@MessagePattern()` і `@EventPattern()` у мікросервісах Nest?"),
        [
          L("A message expects a reply, an event doesn't", "Повідомлення чекає на відповідь, подія — ні"),
          L("Events are synchronous, messages asynchronous", "Події синхронні, повідомлення — асинхронні"),
          L("Only messages can use Kafka", "Лише повідомлення можуть використовувати Kafka"),
          L("They are the same", "Вони однакові"),
        ],
        "a",
        L("A message pattern is request-response: the caller waits for a reply (`client.send()`); an event is fire-and-forget (`client.emit()`)", "Шаблон повідомлення — це запит-відповідь: той, хто викликає, чекає на відповідь (`client.send()`); подія — «надіслав і забув» (`client.emit()`)"),
      ),
      q(
        "queue",
        L("Sending a welcome email takes 2 seconds and sometimes fails. Where should it happen?", "Надсилання вітального листа триває 2 секунди й інколи завершується помилкою. Де його робити?"),
        [
          L("Inside the sign-up request, before responding", "Усередині запиту реєстрації, перед відповіддю"),
          L("In a background job", "У фоновій задачі"),
          L("In a guard", "У гарді"),
          L("In the browser", "У браузері"),
        ],
        "b",
        L("In a background job (BullMQ via @nestjs/bullmq) with retries, so the request returns immediately", "У фоновій задачі (BullMQ через @nestjs/bullmq) з повторними спробами, щоб запит повернувся одразу"),
      ),
      q(
        "serializer",
        L("`@Exclude()` is on `passwordHash`, `ClassSerializerInterceptor` is global, but the hash is still in the response. Why?", "`@Exclude()` стоїть на `passwordHash`, `ClassSerializerInterceptor` глобальний, але хеш усе одно у відповіді. Чому?"),
        [
          L("The handler returns a plain object", "Обробник повертає звичайний об'єкт"),
          L("@Exclude only works with Fastify", "@Exclude працює лише з Fastify"),
          L("The interceptor must be bound per method", "Інтерсептор треба прив'язувати до кожного методу"),
          L("Passwords can't be excluded", "Паролі не можна виключити"),
        ],
        "a",
        L("The handler returns a plain object (a raw row), not an instance of the entity class", "Обробник повертає звичайний об'єкт (сирий рядок), а не екземпляр класу сутності"),
      ),
      q(
        "health",
        L("What should a Kubernetes readiness probe endpoint check?", "Що має перевіряти ендпоінт readiness-проби Kubernetes?"),
        [
          L("That the app can serve traffic now", "Що застосунок може приймати трафік зараз"),
          L("Nothing; it should always return 200", "Нічого; вона завжди має повертати 200"),
          L("The CPU temperature", "Температуру процесора"),
          L("That all unit tests pass", "Що всі модульні тести проходять"),
        ],
        "a",
        L("That the app can serve traffic now: its critical dependencies (database, cache) answer, e.g. with @nestjs/terminus indicators", "Що застосунок може приймати трафік зараз: його критичні залежності (база, кеш) відповідають, наприклад, через індикатори @nestjs/terminus"),
      ),
      q(
        "fastify",
        L("Why would a team switch Nest from Express to Fastify?", "Навіщо команді переводити Nest з Express на Fastify?"),
        [
          L("For higher request throughput", "Заради вищої пропускної здатності"),
          L("Fastify is required for TypeScript", "Fastify потрібен для TypeScript"),
          L("Express can't run in Docker", "Express не може працювати в Docker"),
          L("Fastify adds dependency injection", "Fastify додає впровадження залежностей"),
        ],
        "a",
        L("Higher throughput and lower overhead per request; the app code mostly stays the same, but Express-specific middleware must be replaced", "Вища пропускна здатність і менші накладні витрати на запит; код застосунку здебільшого не змінюється, але middleware, специфічне для Express, доведеться замінити"),
      ),
      q(
        "swagger",
        L("How does `@nestjs/swagger` build the OpenAPI document?", "Як `@nestjs/swagger` будує документ OpenAPI?"),
        [
          L("From route decorators and DTO classes", "З декораторів маршрутів і класів DTO"),
          L("By recording real traffic", "Записуючи справжній трафік"),
          L("From the database schema", "Зі схеми бази даних"),
          L("It has to be written by hand in YAML", "Його треба писати вручну в YAML"),
        ],
        "a",
        L("From route decorators and DTO classes (with `@ApiProperty()` or the CLI plugin), served by `SwaggerModule.setup()`", "З декораторів маршрутів і класів DTO (з `@ApiProperty()` або плагіном CLI), а `SwaggerModule.setup()` його віддає"),
      ),
    ]),
  ],
};
