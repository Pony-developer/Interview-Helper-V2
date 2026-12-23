import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { CanActivate, Controller, createParamDecorator, Delete, ExecutionContext, Get, Injectable, MiddlewareConsumer, Module, NestMiddleware, NestModule, Param, Req, SetMetadata, UnauthorizedException } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { Test } from "@nestjs/testing";
import request from "supertest";

type User = { id: number; name: string; roles: string[] };

const TOKENS: Record<string, User> = {
  "alice-token": { id: 1, name: "Alice", roles: ["admin", "user"] },
  "bob-token": { id: 2, name: "Bob", roles: ["user"] },
};

const IS_PUBLIC = "isPublic";
const Public = () => SetMetadata(IS_PUBLIC, true);
const Roles = Reflector.createDecorator<string[]>();

function logger(req: any, res: any, next: () => void) {
  console.log("  [log]", req.method, req.url);
  next();
}
`;

const CONTROLLER = `
@Controller()
class PostsController {
  @Public()
  @Get("health")
  health(@Req() req: any) {
    return { status: "ok", requestId: req.requestId };
  }

  @Get("me")
  me(@CurrentUser() user: User) {
    return user;
  }

  @Get("me/name")
  myName(@CurrentUser("name") name: string) {
    return { name };
  }

  @Roles(["admin"])
  @Delete("posts/:id")
  remove(@Param("id") id: string, @CurrentUser("name") by: string) {
    return { deleted: id, by };
  }
}
`;

const CHECKS = `
// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
const app = moduleRef.createNestApplication();
await app.init();
const http = request(app.getHttpServer());
const show = (label: string, res: { status: number; body: unknown; headers: Record<string, string> }) =>
  console.log(label, "->", res.status, res.body, "| X-Request-Id:", res.headers["x-request-id"]);

show("GET /health", await http.get("/health").set("X-Request-Id", "abc-123"));
show("GET /me without a token", await http.get("/me"));
show("GET /me as Bob", await http.get("/me").set("Authorization", "Bearer bob-token"));
show("GET /me/name as Alice", await http.get("/me/name").set("Authorization", "Bearer alice-token"));
show("DELETE /posts/7 as Bob", await http.delete("/posts/7").set("Authorization", "Bearer bob-token"));
show("DELETE /posts/7 as Alice", await http.delete("/posts/7").set("Authorization", "Bearer alice-token"));
show("GET /me with a bad token", await http.get("/me").set("Authorization", "Bearer forged"));
`;

export const middlewareGuardsModule: ModuleDef = {
  slug: "middleware-guards",
  title: L("Middleware, guards and authentication", "Middleware, гарди та автентифікація"),
  slides: [
    lecture("middleware", L("Middleware", "Middleware")),
    lecture("guards-auth", L("Guards, roles and authentication with JWT", "Гарди, ролі та автентифікація з JWT")),
    nestPractice({
      slug: "api-auth",
      title: L("Practice: Request ids, authentication and roles", "Практика: Ідентифікатори запитів, автентифікація та ролі"),
      starter: `${HEAD}
@Injectable()
class RequestIdMiddleware implements NestMiddleware {
  private counter = 0;
  use(req: any, res: any, next: () => void) {
    // TODO: req.requestId = the X-Request-Id request header, or "req-1", "req-2"… when there is none;
    // send it back in the X-Request-Id response header
    next();
  }
}

@Injectable()
class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    // TODO: let @Public() routes through; otherwise find the user by "Authorization: Bearer <token>",
    // put it on request.user, or throw UnauthorizedException("Missing or invalid token")
    return true;
  }
}

@Injectable()
class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    // TODO: allow the request only if the user has one of the roles set with @Roles() (no @Roles(): allow)
    return true;
  }
}

// TODO: @CurrentUser() gives request.user, @CurrentUser("name") one of its fields
const CurrentUser = createParamDecorator((field: keyof User | undefined, ctx: ExecutionContext) => undefined);
${CONTROLLER}
@Module({
  controllers: [PostsController],
  // TODO: register AuthGuard and then RolesGuard as global guards
  providers: [],
})
class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // TODO: RequestIdMiddleware for every route, then logger for every route except health
  }
}
${CHECKS}`,
      solution: `${HEAD}
@Injectable()
class RequestIdMiddleware implements NestMiddleware {
  private counter = 0;
  use(req: any, res: any, next: () => void) {
    req.requestId = req.headers["x-request-id"] ?? "req-" + ++this.counter;
    res.header("X-Request-Id", req.requestId);
    next();
  }
}

@Injectable()
class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;
    const request = context.switchToHttp().getRequest();
    const [type, token] = (request.headers.authorization ?? "").split(" ");
    const user = type === "Bearer" ? TOKENS[token] : undefined;
    if (!user) throw new UnauthorizedException("Missing or invalid token");
    request.user = user;
    return true;
  }
}

@Injectable()
class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);
    if (!roles) return true;
    const user: User = context.switchToHttp().getRequest().user;
    return roles.some((role) => user.roles.includes(role));
  }
}

const CurrentUser = createParamDecorator((field: keyof User | undefined, ctx: ExecutionContext) => {
  const user: User = ctx.switchToHttp().getRequest().user;
  return field ? user?.[field] : user;
});
${CONTROLLER}
@Module({
  controllers: [PostsController],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes("*").apply(logger).exclude("health").forRoutes("*");
  }
}
${CHECKS}`,
      expectedOutput: "GET /health -> 200 { status: 'ok', requestId: 'abc-123' } | X-Request-Id: abc-123\n  [log] GET /me\nGET /me without a token -> 401 {\n  message: 'Missing or invalid token',\n  error: 'Unauthorized',\n  statusCode: 401\n} | X-Request-Id: req-1\n  [log] GET /me\nGET /me as Bob -> 200 { id: 2, name: 'Bob', roles: [ 'user' ] } | X-Request-Id: req-2\n  [log] GET /me/name\nGET /me/name as Alice -> 200 { name: 'Alice' } | X-Request-Id: req-3\n  [log] DELETE /posts/7\nDELETE /posts/7 as Bob -> 403 { message: 'Forbidden resource', error: 'Forbidden', statusCode: 403 } | X-Request-Id: req-4\n  [log] DELETE /posts/7\nDELETE /posts/7 as Alice -> 200 { deleted: '7', by: 'Alice' } | X-Request-Id: req-5\n  [log] GET /me\nGET /me with a bad token -> 401 {\n  message: 'Missing or invalid token',\n  error: 'Unauthorized',\n  statusCode: 401\n} | X-Request-Id: req-6\n",
    }),
    quiz("guards-quiz", L("Quiz: Middleware and guards", "Квіз: Middleware і гарди"), [
      q(
        "order",
        L("In which order does a request meet these?", "У якому порядку запит зустрічає їх?"),
        [
          L("Guards → middleware → pipes → interceptors", "Гарди → middleware → пайпи → інтерсептори"),
          L("Middleware → guards → interceptors → pipes → handler", "Middleware → гарди → інтерсептори → пайпи → обробник"),
          L("Pipes → guards → middleware → handler", "Пайпи → гарди → middleware → обробник"),
          L("Interceptors → middleware → guards → handler", "Інтерсептори → middleware → гарди → обробник"),
        ],
        "b",
      ),
      q(
        "guard-vs-middleware",
        L("Why check roles in a guard rather than in middleware?", "Чому ролі перевіряють у гарді, а не в middleware?"),
        [
          L("Middleware can't read headers", "Middleware не може читати заголовки"),
          L("A guard has the ExecutionContext", "Гард має ExecutionContext"),
          L("Guards are faster", "Гарди швидші"),
          L("Middleware runs after the handler", "Middleware виконується після обробника"),
        ],
        "b",
        L("A guard has the ExecutionContext: it knows which handler will run and can read its metadata, like @Roles()", "Гард має ExecutionContext: він знає, який обробник виконається, і може читати його метадані, як-от @Roles()"),
      ),
      q(
        "guard-false",
        L("A guard's `canActivate()` returns `false`. What does the client get?", "`canActivate()` гарда повертає `false`. Що отримає клієнт?"),
        [
          L("401 Unauthorized", "401 Unauthorized"),
          L("403 Forbidden", "403 Forbidden"),
          L("404 Not Found", "404 Not Found"),
          L("The handler runs anyway", "Обробник усе одно виконається"),
        ],
        "b",
        L("403 Forbidden with \"Forbidden resource\"", "403 Forbidden з «Forbidden resource»"),
      ),
      q(
        "app-guard",
        L("What is the difference between `app.useGlobalGuards(new AuthGuard())` and `{ provide: APP_GUARD, useClass: AuthGuard }`?", "Яка різниця між `app.useGlobalGuards(new AuthGuard())` і `{ provide: APP_GUARD, useClass: AuthGuard }`?"),
        [
          L("None", "Жодної"),
          L("The APP_GUARD provider is created by DI", "Провайдер APP_GUARD створює DI"),
          L("APP_GUARD only applies to its own module", "APP_GUARD діє лише на власний модуль"),
          L("useGlobalGuards runs after the controller's guards", "useGlobalGuards виконується після гардів контролера"),
        ],
        "b",
        L("The APP_GUARD provider is created by DI, so the guard can inject Reflector, services or config; the instance passed to useGlobalGuards is created by you outside any module", "Провайдер APP_GUARD створює DI, тож гард може впроваджувати Reflector, сервіси чи конфігурацію; екземпляр для useGlobalGuards ви створюєте самі поза будь-яким модулем"),
      ),
      q(
        "override",
        L("`@Roles([\"user\"])` is on the controller and `@Roles([\"admin\"])` on one of its methods. With `reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()])`, what does that method require?", "`@Roles([\"user\"])` стоїть на контролері, а `@Roles([\"admin\"])` — на одному з його методів. Що вимагатиме цей метод з `reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()])`?"),
        [L("[\"admin\"]", "[\"admin\"]"), L("[\"user\"]", "[\"user\"]"), L("[\"admin\", \"user\"]", "[\"admin\", \"user\"]"), L("Nothing", "Нічого")],
        "a",
      ),
      q(
        "jwt",
        L("Which statement about JWT access tokens is true?", "Яке твердження про access-токени JWT правильне?"),
        [
          L("The payload is encrypted, so you can store passwords in it", "Корисне навантаження зашифроване, тож у ньому можна зберігати паролі"),
          L("The server verifies the signature without a database lookup", "Сервер перевіряє підпис без звернення до бази"),
          L("A JWT can be revoked instantly without extra storage", "JWT можна миттєво відкликати без додаткового сховища"),
          L("JWTs never expire", "JWT ніколи не спливають"),
        ],
        "b",
        L("The server verifies the signature without a database lookup; the payload is only encoded, so anyone can read it", "Сервер перевіряє підпис без звернення до бази; корисне навантаження лише закодоване, тож прочитати його може будь-хто"),
      ),
    ]),
  ],
};
