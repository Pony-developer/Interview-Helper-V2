import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const USERS = `import { Body, Controller, Get, Inject, Injectable, Module, NotFoundException, Param, ParseIntPipe, Post } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

// ---------- users ----------
@Injectable()
class UsersService {
  private users = [
    { id: 1, name: "Ada", phone: "+380501112233" },
    { id: 2, name: "Linus", phone: "+380671234567" },
  ];
  findOne(id: number) {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException("User " + id + " not found");
    return user;
  }
}

@Controller("users")
class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.users.findOne(id);
  }
}
`;

const NOTIFICATIONS = `
// ---------- notifications: a dynamic module ----------
const NOTIFICATIONS_OPTIONS = Symbol("NOTIFICATIONS_OPTIONS");
type NotificationsOptions = { channel: "sms" | "email"; sender: string };

@Injectable()
class NotificationsService {
  constructor(@Inject(NOTIFICATIONS_OPTIONS) private readonly options: NotificationsOptions) {}
  notify(to: string, text: string) {
    return "[" + this.options.channel + " from " + this.options.sender + " to " + to + "] " + text;
  }
}
`;

const ORDERS = `
// ---------- orders ----------
@Injectable()
class OrdersService {
  private nextId = 100;
  constructor(
    private readonly users: UsersService,
    private readonly notifications: NotificationsService,
  ) {}
  place(userId: number, item: string) {
    const user = this.users.findOne(userId);
    const order = { id: this.nextId++, item, customer: user.name };
    return { order, sent: this.notifications.notify(user.phone, "Order " + order.id + " is confirmed") };
  }
}

@Controller("orders")
class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Post()
  place(@Body() body: { userId: number; item: string }) {
    return this.orders.place(body.userId, body.item);
  }
}
`;

const CHECKS = `
@Module({
  imports: [NotificationsModule.forRoot({ channel: "sms", sender: "Lamp Shop" }), OrdersModule],
})
class AppModule {}

// ---- Checks: don't change the code below ----
try {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  const http = request(app.getHttpServer());
  let res = await http.get("/users/2");
  console.log("GET /users/2 ->", res.status, res.body);
  res = await http.post("/orders").send({ userId: 1, item: "Desk lamp" });
  console.log("POST /orders ->", res.status, res.body);
  res = await http.post("/orders").send({ userId: 9, item: "Chair" });
  console.log("POST /orders ->", res.status, res.body);
} catch (e) {
  console.log("The application didn't start:", (e as Error).message.split("\\n")[0]);
}
`;

export const modulesModule: ModuleDef = {
  slug: "modules",
  title: L("Modules: feature, shared, global and dynamic", "Модулі: функціональні, спільні, глобальні й динамічні"),
  slides: [
    lecture("feature-modules", L("Feature modules, exports and encapsulation", "Функціональні модулі, експорт та інкапсуляція")),
    lecture("dynamic-modules", L("Dynamic modules: forRoot, forFeature and async options", "Динамічні модулі: forRoot, forFeature та асинхронні параметри")),
    nestPractice({
      slug: "shop-modules",
      title: L("Practice: Split a shop into modules", "Практика: Розбиваємо магазин на модулі"),
      starter: `${USERS}
@Module({
  controllers: [UsersController],
  providers: [UsersService],
  // TODO: let other modules use UsersService
})
class UsersModule {}
${NOTIFICATIONS}
@Module({})
class NotificationsModule {
  static forRoot(options: NotificationsOptions) {
    // TODO: a global dynamic module that provides the options under NOTIFICATIONS_OPTIONS
    // and NotificationsService, and exports the service
    return { module: NotificationsModule };
  }
}
${ORDERS}
@Module({
  // TODO: OrdersService needs UsersService
  controllers: [OrdersController],
  providers: [OrdersService],
})
class OrdersModule {}
${CHECKS}`,
      solution: `${USERS}
@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
class UsersModule {}
${NOTIFICATIONS}
@Module({})
class NotificationsModule {
  static forRoot(options: NotificationsOptions) {
    return {
      module: NotificationsModule,
      global: true,
      providers: [{ provide: NOTIFICATIONS_OPTIONS, useValue: options }, NotificationsService],
      exports: [NotificationsService],
    };
  }
}
${ORDERS}
@Module({
  imports: [UsersModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
class OrdersModule {}
${CHECKS}`,
      expectedOutput: "GET /users/2 -> 200 { id: 2, name: 'Linus', phone: '+380671234567' }\nPOST /orders -> 201 {\n  order: { id: 100, item: 'Desk lamp', customer: 'Ada' },\n  sent: '[sms from Lamp Shop to +380501112233] Order 100 is confirmed'\n}\nPOST /orders -> 404 { message: 'User 9 not found', error: 'Not Found', statusCode: 404 }\n",
    }),
    quiz("modules-quiz", L("Quiz: Modules", "Квіз: Модулі"), [
      q(
        "export-needed",
        L(
          "`OrdersModule` imports `UsersModule`, but `OrdersService` still can't inject `UsersService`. What is missing?",
          "`OrdersModule` імпортує `UsersModule`, але `OrdersService` усе одно не може впровадити `UsersService`. Чого бракує?",
        ),
        [
          L("`UsersService` in the providers of `OrdersModule`", "`UsersService` у providers модуля `OrdersModule`"),
          L("`exports: [UsersService]` in `UsersModule`", "`exports: [UsersService]` в `UsersModule`"),
          L("`@Global()` on `OrdersModule`", "`@Global()` на `OrdersModule`"),
          L("`forwardRef()`", "`forwardRef()`"),
        ],
        "b",
      ),
      q(
        "duplicate-provider",
        L(
          "Instead of importing `UsersModule`, a developer adds `UsersService` to the providers of `OrdersModule` too. What is the effect?",
          "Замість імпорту `UsersModule` розробник додає `UsersService` і до providers модуля `OrdersModule`. Який наслідок?",
        ),
        [
          L("Nothing changes", "Нічого не зміниться"),
          L("There are now two instances", "Тепер є два екземпляри"),
          L("Nest refuses to start", "Nest відмовиться запускатися"),
          L("UsersService becomes global", "UsersService стане глобальним"),
        ],
        "b",
        L("There are now two separate UsersService instances with separate state", "Тепер існують два окремі екземпляри UsersService з окремим станом"),
      ),
      q(
        "global",
        L("What does `@Global()` on a module do?", "Що робить `@Global()` на модулі?"),
        [
          L("Its exports can be injected without an import", "Його експорти можна впроваджувати без імпорту"),
          L("It exports all of its providers automatically", "Він автоматично експортує всі свої провайдери"),
          L("Its controllers are mounted on every path", "Його контролери монтуються на кожен шлях"),
          L("It makes its providers request-scoped", "Він робить свої провайдери прив'язаними до запиту"),
        ],
        "a",
        L("Its exported providers can be injected everywhere without importing it (it still has to be imported once, usually in the root module)", "Його експортовані провайдери можна впроваджувати будь-де без імпорту (імпортувати його все одно треба один раз, зазвичай у кореневому модулі)"),
      ),
      q(
        "for-root",
        L("By convention, what is the difference between `forRoot()` and `forFeature()`?", "Яка за домовленістю різниця між `forRoot()` і `forFeature()`?"),
        [
          L("`forRoot()` configures the module once for the application", "`forRoot()` налаштовує модуль один раз для застосунку"),
          L("`forRoot()` is synchronous and `forFeature()` asynchronous", "`forRoot()` синхронний, а `forFeature()` асинхронний"),
          L("They are aliases", "Це синоніми"),
          L("`forFeature()` may only be called in the root module", "`forFeature()` можна викликати лише в кореневому модулі"),
        ],
        "a",
        L("`forRoot()` configures the module once for the application; `forFeature()` adds per-module pieces, such as the repositories of some entities", "`forRoot()` налаштовує модуль один раз для застосунку; `forFeature()` додає частини для конкретного модуля, як-от репозиторії певних сутностей"),
      ),
      q(
        "for-root-async",
        L("Why do packages offer `forRootAsync({ imports, useFactory, inject })`?", "Навіщо пакети пропонують `forRootAsync({ imports, useFactory, inject })`?"),
        [
          L("To load the module lazily on the first request", "Щоб завантажувати модуль ліниво на першому запиті"),
          L("So options can come from other providers", "Щоб параметри могли надати інші провайдери"),
          L("Because forRoot blocks the event loop", "Бо forRoot блокує цикл подій"),
          L("To run the module in a worker thread", "Щоб запускати модуль в окремому потоці"),
        ],
        "b",
        L("So the options can come from other providers, like ConfigService, resolved through DI", "Щоб параметри могли надходити з інших провайдерів, як-от ConfigService, розв'язаних через DI"),
      ),
      q(
        "circular-modules",
        L("Two modules import each other and the app fails with \"module at index [0] ... is undefined\". What helps?", "Два модулі імпортують один одного, і застосунок падає з «module at index [0] ... is undefined». Що допоможе?"),
        [
          L("Using `forwardRef()` on both sides", "`forwardRef()` з обох боків"),
          L("Marking both modules `@Global()`", "Позначити обидва модулі `@Global()`"),
          L("Moving the imports into `exports`", "Перенести імпорти в `exports`"),
          L("Using `Scope.TRANSIENT`", "Використати `Scope.TRANSIENT`"),
        ],
        "a",
        L("`imports: [forwardRef(() => OtherModule)]` on both sides, or better, extracting the shared part into a third module", "`imports: [forwardRef(() => OtherModule)]` з обох боків, а краще — винести спільну частину в третій модуль"),
      ),
    ]),
  ],
};
