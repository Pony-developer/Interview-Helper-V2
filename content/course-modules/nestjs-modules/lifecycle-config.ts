import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { BeforeApplicationShutdown, Controller, Get, Inject, Injectable, Module, OnApplicationBootstrap, OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { ConfigModule, ConfigService, ConfigType, registerAs } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import request from "supertest";

const databaseConfig = registerAs("database", () => ({ url: "postgres://db:5432/shop", poolSize: 5 }));
const appConfig = () => ({ appName: "shop-api", features: { signups: false } });
`;

const CONTROLLER = `
@Controller("features")
class FeaturesController {
  constructor(private readonly config: ConfigService) {}

  @Get()
  list() {
    return {
      app: this.config.get("appName"),
      signups: this.config.get("features.signups"),
      poolSize: this.config.get("database.poolSize"),
      smtp: this.config.get("smtp.host", "not configured"),
    };
  }
}
`;

const CHECKS = `
// ---- Checks: don't change the code below ----
try {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  console.log("--- compiled");
  const app = moduleRef.createNestApplication();
  await app.init();
  console.log("--- initialized");
  const res = await request(app.getHttpServer()).get("/features");
  console.log("GET /features ->", res.status, res.body);
  await app.close();
  console.log("--- closed");
} catch (e) {
  console.log("The application didn't start:", (e as Error).message.split("\\n")[0]);
}
`;

export const lifecycleConfigModule: ModuleDef = {
  slug: "lifecycle-config",
  title: L("The request lifecycle, lifecycle hooks and configuration", "Життєвий цикл запиту, хуки життєвого циклу та конфігурація"),
  slides: [
    lecture("request-lifecycle", L("The request lifecycle and lifecycle hooks", "Життєвий цикл запиту та хуки життєвого циклу")),
    lecture("configuration", L("Configuration with @nestjs/config", "Конфігурація з @nestjs/config")),
    nestPractice({
      slug: "lifecycle-config-practice",
      title: L("Practice: Start up and shut down cleanly", "Практика: Чистий запуск і завершення"),
      starter: `${HEAD}
@Injectable()
class DatabaseService {
  constructor(@Inject(databaseConfig.KEY) private readonly db: ConfigType<typeof databaseConfig>) {}
  // TODO: when the module initializes, log "database: connected to <url> (pool <poolSize>)"
  // TODO: when the application shuts down, log "database: connection closed"
}

@Module({ providers: [DatabaseService], exports: [DatabaseService] })
class DatabaseModule {}

@Injectable()
class UsersService {
  constructor(private readonly database: DatabaseService) {}
  // TODO: when the module initializes, log "users: cache warmed"
  // TODO: before the application shuts down, log "users: flushing the cache"
}

@Module({ imports: [DatabaseModule], providers: [UsersService] })
class UsersModule {}
${CONTROLLER}
@Module({
  // TODO: load appConfig and databaseConfig with a global ConfigModule
  imports: [UsersModule],
  controllers: [FeaturesController],
})
class AppModule {
  constructor(private readonly config: ConfigService) {}
  // TODO: once everything is initialized, log "app: <appName> is ready"
}
${CHECKS}`,
      solution: `${HEAD}
@Injectable()
class DatabaseService implements OnModuleInit, OnApplicationShutdown {
  constructor(@Inject(databaseConfig.KEY) private readonly db: ConfigType<typeof databaseConfig>) {}

  onModuleInit() {
    console.log("database: connected to " + this.db.url + " (pool " + this.db.poolSize + ")");
  }

  onApplicationShutdown() {
    console.log("database: connection closed");
  }
}

@Module({ providers: [DatabaseService], exports: [DatabaseService] })
class DatabaseModule {}

@Injectable()
class UsersService implements OnModuleInit, BeforeApplicationShutdown {
  constructor(private readonly database: DatabaseService) {}

  onModuleInit() {
    console.log("users: cache warmed");
  }

  beforeApplicationShutdown() {
    console.log("users: flushing the cache");
  }
}

@Module({ imports: [DatabaseModule], providers: [UsersService] })
class UsersModule {}
${CONTROLLER}
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, load: [appConfig, databaseConfig] }), UsersModule],
  controllers: [FeaturesController],
})
class AppModule implements OnApplicationBootstrap {
  constructor(private readonly config: ConfigService) {}

  onApplicationBootstrap() {
    console.log("app: " + this.config.get("appName") + " is ready");
  }
}
${CHECKS}`,
      expectedOutput: "--- compiled\ndatabase: connected to postgres://db:5432/shop (pool 5)\nusers: cache warmed\napp: shop-api is ready\n--- initialized\nGET /features -> 200 { app: 'shop-api', signups: false, poolSize: 5, smtp: 'not configured' }\nusers: flushing the cache\ndatabase: connection closed\n--- closed\n",
    }),
    quiz("lifecycle-quiz", L("Quiz: Lifecycle and configuration", "Квіз: Життєвий цикл і конфігурація"), [
      q(
        "full-order",
        L("Put the request pipeline in order.", "Розставте конвеєр запиту в правильному порядку."),
        [
          L("Middleware → guards → interceptors → pipes → handler", "Middleware → гарди → інтерсептори → пайпи → обробник"),
          L("Guards → middleware → pipes → interceptors → handler → filters", "Гарди → middleware → пайпи → інтерсептори → обробник → фільтри"),
          L("Pipes → guards → interceptors → middleware → handler", "Пайпи → гарди → інтерсептори → middleware → обробник"),
          L("Interceptors → guards → middleware → pipes → handler", "Інтерсептори → гарди → middleware → пайпи → обробник"),
        ],
        "a",
        L("Middleware → guards → interceptors (before) → pipes → handler → interceptors (after) → exception filters (on error)", "Middleware → гарди → інтерсептори (до) → пайпи → обробник → інтерсептори (після) → фільтри винятків (у разі помилки)"),
      ),
      q(
        "async-init",
        L("Where should a service load data asynchronously before the app starts serving requests?", "Де сервіс має асинхронно завантажити дані, перш ніж застосунок почне обслуговувати запити?"),
        [
          L("In the constructor with `await`", "У конструкторі з `await`"),
          L("In `async onModuleInit()`", "В `async onModuleInit()`"),
          L("In the first request handler", "У першому обробнику запиту"),
          L("In `onApplicationShutdown()`", "В `onApplicationShutdown()`"),
        ],
        "b",
        L("In `async onModuleInit()`: Nest awaits it before the application is ready", "В `async onModuleInit()`: Nest дочекається його, перш ніж застосунок буде готовий"),
      ),
      q(
        "shutdown-hooks",
        L("Your `onApplicationShutdown()` never runs when Kubernetes stops the pod. What's missing?", "Ваш `onApplicationShutdown()` не виконується, коли Kubernetes зупиняє под. Чого бракує?"),
        [
          L("`app.enableShutdownHooks()`", "`app.enableShutdownHooks()`"),
          L("`@Global()` on the module", "`@Global()` на модулі"),
          L("A REQUEST scope", "Область REQUEST"),
          L("Nothing: it always runs", "Нічого: він виконується завжди"),
        ],
        "a",
        L("`app.enableShutdownHooks()` in main.ts, so Nest listens for SIGTERM", "`app.enableShutdownHooks()` у main.ts, щоб Nest слухав SIGTERM"),
      ),
      q(
        "hook-order",
        L("`UsersModule` imports `DatabaseModule`. Whose `onModuleInit()` runs first?", "`UsersModule` імпортує `DatabaseModule`. Чий `onModuleInit()` виконається першим?"),
        [
          L("`UsersModule`'s providers", "Провайдерів `UsersModule`"),
          L("`DatabaseModule`'s providers", "Провайдерів `DatabaseModule`"),
          L("Random order", "У випадковому порядку"),
          L("Alphabetical order", "За алфавітом"),
        ],
        "b",
        L("`DatabaseModule`'s providers: modules deeper in the import tree are initialized first", "Провайдерів `DatabaseModule`: модулі, глибші в дереві імпортів, ініціалізуються першими"),
      ),
      q(
        "config-validate",
        L("Why validate environment variables at startup (`validate` / `validationSchema` in ConfigModule.forRoot)?", "Навіщо перевіряти змінні оточення під час запуску (`validate` / `validationSchema` у ConfigModule.forRoot)?"),
        [
          L("To fail fast with a clear message", "Щоб одразу впасти зі зрозумілим повідомленням"),
          L("It makes config values faster to read", "Це пришвидшує читання значень конфігурації"),
          L("Nest requires it", "Цього вимагає Nest"),
          L("To encrypt the secrets", "Щоб зашифрувати секрети"),
        ],
        "a",
        L("To fail fast with a clear message instead of crashing on the first request that needs a missing or malformed value", "Щоб одразу впасти зі зрозумілим повідомленням, а не на першому запиті, якому потрібне відсутнє чи некоректне значення"),
      ),
      q(
        "env-strings",
        L("`.env` contains `PORT=3000` and `DEBUG=false`. What does `config.get(\"DEBUG\")` return without any transformation?", "`.env` містить `PORT=3000` і `DEBUG=false`. Що поверне `config.get(\"DEBUG\")` без жодного перетворення?"),
        [L("`false`", "`false`"), L("`\"false\"`", "`\"false\"`"), L("`undefined`", "`undefined`"), L("`0`", "`0`")],
        "b",
        L("The string `\"false\"`, which is truthy", "Рядок `\"false\"`, який є truthy"),
      ),
    ]),
  ],
};
