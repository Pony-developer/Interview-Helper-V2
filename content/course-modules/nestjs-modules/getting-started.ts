import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

export const gettingStartedModule: ModuleDef = {
  slug: "getting-started",
  title: L("Getting started with NestJS", "Початок роботи з NestJS"),
  slides: [
    lecture("why-nestjs", L("What NestJS is and why teams choose it", "Що таке NestJS і чому його обирають команди")),
    lecture("first-application", L("Your first application: the CLI, main.ts and the building blocks", "Перший застосунок: CLI, main.ts і будівельні блоки")),
    nestPractice({
      slug: "hello-nest",
      title: L("Practice: Hello, Nest", "Практика: Привіт, Nest"),
      starter: `import { Controller, Get, Injectable, Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

@Injectable()
class AppService {
  getHello(): string {
    // TODO: return "Hello, Nest!"
    return "";
  }
}

// TODO: make this class a controller with two routes:
//   GET /       returns the text from appService.getHello()
//   GET /about  returns { name: "notes-api", framework: "NestJS" }
class AppController {
  constructor(private readonly appService: AppService) {}
}

@Module({
  // TODO: register the controller and the service
})
class AppModule {}

// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
const app = moduleRef.createNestApplication();
await app.init();
const http = request(app.getHttpServer());
for (const path of ["/", "/about", "/missing"]) {
  const res = await http.get(path);
  console.log("GET", path, "->", res.status, res.type === "application/json" ? res.body : res.text);
}
`,
      solution: `import { Controller, Get, Injectable, Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

@Injectable()
class AppService {
  getHello(): string {
    return "Hello, Nest!";
  }
}

@Controller()
class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello() {
    return this.appService.getHello();
  }

  @Get("about")
  about() {
    return { name: "notes-api", framework: "NestJS" };
  }
}

@Module({
  controllers: [AppController],
  providers: [AppService],
})
class AppModule {}

// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
const app = moduleRef.createNestApplication();
await app.init();
const http = request(app.getHttpServer());
for (const path of ["/", "/about", "/missing"]) {
  const res = await http.get(path);
  console.log("GET", path, "->", res.status, res.type === "application/json" ? res.body : res.text);
}
`,
      expectedOutput: "GET / -> 200 Hello, Nest!\nGET /about -> 200 { name: 'notes-api', framework: 'NestJS' }\nGET /missing -> 404 { message: 'Cannot GET /missing', error: 'Not Found', statusCode: 404 }\n",
    }),
    quiz("getting-started-quiz", L("Quiz: Getting started with NestJS", "Квіз: Початок роботи з NestJS"), [
      q(
        "what-is-nest",
        L("What does NestJS run on when you handle HTTP requests with the default setup?", "На чому працює NestJS, коли ви обробляєте HTTP-запити зі стандартним налаштуванням?"),
        [
          L("Its own HTTP server written from scratch", "На власному HTTP-сервері, написаному з нуля"),
          L("Express, through an adapter", "Express, через адаптер"),
          L("Deno's built-in server", "На вбудованому сервері Deno"),
          L("A browser Service Worker", "На Service Worker у браузері"),
        ],
        "b",
        L("Express, through the @nestjs/platform-express adapter", "На Express, через адаптер @nestjs/platform-express"),
      ),
      q(
        "building-blocks",
        L("Match the roles: which statement is correct?", "Які з тверджень про будівельні блоки правильні?"),
        [
          L("A controller handles requests and returns responses", "Контролер обробляє запити й повертає відповіді"),
          L("A provider (for example a service) holds logic that can be injected", "Провайдер (наприклад, сервіс) містить логіку, яку можна впровадити"),
          L("A module groups controllers and providers that belong together", "Модуль групує контролери й провайдери, які належать разом"),
          L("A controller must contain the SQL queries of its routes", "Контролер мусить містити SQL-запити своїх маршрутів"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "bootstrap",
        L("Which call creates the application from the root module in main.ts?", "Який виклик створює застосунок із кореневого модуля в main.ts?"),
        [
          L("`new NestApplication(AppModule)`", "`new NestApplication(AppModule)`"),
          L("`NestFactory.create(AppModule)`", "`NestFactory.create(AppModule)`"),
          L("`express(AppModule)`", "`express(AppModule)`"),
          L("`Module.bootstrap(AppModule)`", "`Module.bootstrap(AppModule)`"),
        ],
        "b",
      ),
      q(
        "decorator-metadata",
        L("Why does a Nest project enable `emitDecoratorMetadata` in tsconfig.json?", "Навіщо в проєкті Nest увімкнено `emitDecoratorMetadata` у tsconfig.json?"),
        [
          L("To make the JavaScript bundle smaller", "Щоб зменшити бандл JavaScript"),
          L("So Nest can read constructor types", "Щоб Nest міг прочитати типи конструктора"),
          L("To check types at run time", "Щоб перевіряти типи під час виконання"),
          L("It is required by Express", "Цього вимагає Express"),
        ],
        "b",
        L("So Nest can read the constructor parameter types and inject the right providers", "Щоб Nest міг прочитати типи параметрів конструктора й впровадити потрібні провайдери"),
      ),
      q(
        "post-status",
        L("A handler decorated with `@Post()` returns an object and throws nothing. Which status code does Nest send by default?", "Обробник із `@Post()` повертає об'єкт і нічого не кидає. Який код статусу Nest надішле за замовчуванням?"),
        [L("200", "200"), L("201", "201"), L("204", "204"), L("202", "202")],
        "b",
      ),
      q(
        "cli",
        L("What does `nest generate resource cats` do?", "Що робить `nest generate resource cats`?"),
        [
          L("Creates a module, controller and service", "Створює модуль, контролер і сервіс"),
          L("Downloads a cats database", "Завантажує базу даних cats"),
          L("Deploys the application", "Розгортає застосунок"),
          L("Runs the tests of the cats folder", "Запускає тести теки cats"),
        ],
        "a",
        L("Creates a cats module, controller, service, DTOs and entity, and registers the module", "Створює модуль, контролер, сервіс, DTO та сутність cats і реєструє модуль"),
      ),
    ]),
  ],
};
