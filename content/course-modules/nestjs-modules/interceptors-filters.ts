import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { ArgumentsHost, CallHandler, Catch, Controller, ExceptionFilter, ExecutionContext, Get, HttpException, HttpStatus, INestApplication, Injectable, Logger, NestInterceptor, NotFoundException, Param, ParseIntPipe, Post, UseInterceptors } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { map, of, tap } from "rxjs";
import request from "supertest";
`;

const CONTROLLER = `
@Controller("products")
class ProductsController {
  private products = [
    { id: 1, name: "Lamp", stock: 3 },
    { id: 2, name: "Chair", stock: 0 },
  ];

  @Get()
  @UseInterceptors(CacheInterceptor)
  findAll() {
    console.log("  (loading the products)");
    return this.products.map((p) => p.name);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new NotFoundException("Product " + id + " not found");
    return product;
  }

  @Post(":id/buy")
  buy(@Param("id", ParseIntPipe) id: number) {
    const product = this.findOne(id);
    if (product.stock === 0) throw new OutOfStockException(product.name);
    product.stock--;
    return { bought: product.name, left: product.stock };
  }

  @Get("crash/now")
  crash() {
    throw new Error("The database is down");
  }
}
`;

const CHECKS = `
// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ controllers: [ProductsController] }).compile();
const app = moduleRef.createNestApplication();
setupApp(app);
await app.init();
const http = request(app.getHttpServer());
const show = (label: string, res: { status: number; body: unknown }) => console.log(label, "->", res.status, JSON.stringify(res.body));

show("GET /products", await http.get("/products"));
show("GET /products again", await http.get("/products"));
show("GET /products/1", await http.get("/products/1"));
show("GET /products/9", await http.get("/products/9"));
show("GET /products/abc", await http.get("/products/abc"));
show("POST /products/1/buy", await http.post("/products/1/buy"));
show("POST /products/2/buy", await http.post("/products/2/buy"));
show("GET /products/crash/now", await http.get("/products/crash/now"));
`;

export const interceptorsFiltersModule: ModuleDef = {
  slug: "interceptors-filters",
  title: L("Interceptors and exception filters", "Інтерсептори та фільтри винятків"),
  slides: [
    lecture("interceptors", L("Interceptors and RxJS", "Інтерсептори та RxJS")),
    lecture("exception-filters", L("Exceptions and exception filters", "Винятки та фільтри винятків")),
    nestPractice({
      slug: "response-envelope",
      title: L("Practice: One shape for every response", "Практика: Одна форма для кожної відповіді"),
      starter: `${HEAD}
@Injectable()
class EnvelopeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    // TODO: wrap every successful result as { success: true, data: <result> }
    return next.handle();
  }
}

@Injectable()
class CacheInterceptor implements NestInterceptor {
  private readonly cache = new Map<string, unknown>();
  intercept(context: ExecutionContext, next: CallHandler) {
    // TODO: answer from the cache by request URL without calling the handler; otherwise call it and remember the result
    return next.handle();
  }
}

class OutOfStockException extends HttpException {
  constructor(product: string) {
    // TODO: a 409 Conflict whose message is "<product> is out of stock"
    super("TODO", HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

@Catch(HttpException)
class HttpErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    // TODO: respond with the exception's status and { success: false, error: { status, message }, path: <request url> }
  }
}

@Catch()
class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger("AllExceptionsFilter");
  catch(exception: unknown, host: ArgumentsHost) {
    // TODO: log the error message with this.logger.error() and respond
    // 500 { success: false, error: { status: 500, message: "Something went wrong" }, path: <request url> }
  }
}
${CONTROLLER}
function setupApp(app: INestApplication) {
  // TODO: register the envelope interceptor and both filters globally, in an order that lets
  // HttpErrorFilter handle HTTP exceptions and AllExceptionsFilter everything else
}
${CHECKS}`,
      solution: `${HEAD}
@Injectable()
class EnvelopeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(map((data) => ({ success: true, data })));
  }
}

@Injectable()
class CacheInterceptor implements NestInterceptor {
  private readonly cache = new Map<string, unknown>();
  intercept(context: ExecutionContext, next: CallHandler) {
    const key = context.switchToHttp().getRequest().url;
    if (this.cache.has(key)) return of(this.cache.get(key));
    return next.handle().pipe(tap((data) => this.cache.set(key, data)));
  }
}

class OutOfStockException extends HttpException {
  constructor(product: string) {
    super({ statusCode: HttpStatus.CONFLICT, message: product + " is out of stock", error: "Conflict" }, HttpStatus.CONFLICT);
  }
}

@Catch(HttpException)
class HttpErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const status = exception.getStatus();
    const body = exception.getResponse();
    const message = typeof body === "string" ? body : (body as { message: unknown }).message;
    ctx.getResponse().status(status).json({ success: false, error: { status, message }, path: ctx.getRequest().url });
  }
}

@Catch()
class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger("AllExceptionsFilter");
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    this.logger.error(exception instanceof Error ? exception.message : String(exception));
    ctx.getResponse().status(500).json({ success: false, error: { status: 500, message: "Something went wrong" }, path: ctx.getRequest().url });
  }
}
${CONTROLLER}
function setupApp(app: INestApplication) {
  app.useGlobalInterceptors(new EnvelopeInterceptor());
  // The catch-all filter goes first: the filter registered last is tried first.
  app.useGlobalFilters(new AllExceptionsFilter(), new HttpErrorFilter());
}
${CHECKS}`,
      expectedOutput: "  (loading the products)\nGET /products -> 200 {\"success\":true,\"data\":[\"Lamp\",\"Chair\"]}\nGET /products again -> 200 {\"success\":true,\"data\":[\"Lamp\",\"Chair\"]}\nGET /products/1 -> 200 {\"success\":true,\"data\":{\"id\":1,\"name\":\"Lamp\",\"stock\":3}}\nGET /products/9 -> 404 {\"success\":false,\"error\":{\"status\":404,\"message\":\"Product 9 not found\"},\"path\":\"/products/9\"}\nGET /products/abc -> 400 {\"success\":false,\"error\":{\"status\":400,\"message\":\"Validation failed (numeric string is expected)\"},\"path\":\"/products/abc\"}\nPOST /products/1/buy -> 201 {\"success\":true,\"data\":{\"bought\":\"Lamp\",\"left\":2}}\nPOST /products/2/buy -> 409 {\"success\":false,\"error\":{\"status\":409,\"message\":\"Chair is out of stock\"},\"path\":\"/products/2/buy\"}\n[Nest] ERROR [AllExceptionsFilter] The database is down\nGET /products/crash/now -> 500 {\"success\":false,\"error\":{\"status\":500,\"message\":\"Something went wrong\"},\"path\":\"/products/crash/now\"}\n",
    }),
    quiz("interceptors-quiz", L("Quiz: Interceptors and exception filters", "Квіз: Інтерсептори та фільтри винятків"), [
      q(
        "next-handle",
        L("In an interceptor, what does `next.handle()` return?", "Що повертає `next.handle()` в інтерсепторі?"),
        [
          L("The handler's result as a plain value", "Результат обробника як звичайне значення"),
          L("An Observable of the handler's result", "Observable з результатом обробника"),
          L("The request object", "Об'єкт запиту"),
          L("A Promise that resolves to undefined", "Проміс, що завершується з undefined"),
        ],
        "b",
        L("An Observable of the handler's result; the handler only runs when it's subscribed", "Observable з результатом обробника; обробник виконується лише після підписки"),
      ),
      q(
        "skip-handler",
        L("How can an interceptor answer without calling the handler (for a cache hit)?", "Як інтерсептор може відповісти, не викликаючи обробник (при влученні в кеш)?"),
        [
          L("Return `of(cachedValue)`", "Повернути `of(cachedValue)`"),
          L("Throw the cached value", "Кинути кешоване значення"),
          L("Return `false`", "Повернути `false`"),
          L("It can't", "Не може"),
        ],
        "a",
        L("Return `of(cachedValue)` instead of `next.handle()`", "Повернути `of(cachedValue)` замість `next.handle()`"),
      ),
      q(
        "builtin-body",
        L("`throw new NotFoundException(\"Cat 5 not found\")`. What is the response body?", "`throw new NotFoundException(\"Cat 5 not found\")`. Яким буде тіло відповіді?"),
        [
          L("`\"Cat 5 not found\"`", "`\"Cat 5 not found\"`"),
          L("`{ \"statusCode\": 404, \"message\": \"Cat 5 not found\", \"error\": \"Not Found\" }`", "`{ \"statusCode\": 404, \"message\": \"Cat 5 not found\", \"error\": \"Not Found\" }`"),
          L("`{ \"statusCode\": 500, \"message\": \"Internal server error\" }`", "`{ \"statusCode\": 500, \"message\": \"Internal server error\" }`"),
          L("An empty body with status 404", "Порожнє тіло зі статусом 404"),
        ],
        "b",
        L("`{ \"message\": \"Cat 5 not found\", \"error\": \"Not Found\", \"statusCode\": 404 }`", "`{ \"message\": \"Cat 5 not found\", \"error\": \"Not Found\", \"statusCode\": 404 }`"),
      ),
      q(
        "unknown-error",
        L("A service throws `new Error(\"connection refused\")` and there is no custom filter. What does the client see?", "Сервіс кидає `new Error(\"connection refused\")`, і власного фільтра немає. Що побачить клієнт?"),
        [
          L("`500 { \"statusCode\": 500, \"message\": \"Internal server error\" }`", "`500 { \"statusCode\": 500, \"message\": \"Internal server error\" }`"),
          L("`500` with \"connection refused\" and the stack trace", "`500` з «connection refused» і стеком викликів"),
          L("`400 Bad Request`", "`400 Bad Request`"),
          L("The process crashes", "Процес падає"),
        ],
        "a",
        L("`500 { \"statusCode\": 500, \"message\": \"Internal server error\" }`; the message is only logged", "`500 { \"statusCode\": 500, \"message\": \"Internal server error\" }`; повідомлення лише записується в журнал"),
      ),
      q(
        "filter-order",
        L("Which exception filter handles an exception thrown in a handler, when method, controller and global filters all match?", "Який фільтр обробить виняток з обробника, коли збігаються фільтри методу, контролера й глобальні?"),
        [
          L("The global one", "Глобальний"),
          L("The method's filter", "Фільтр методу"),
          L("All of them, from global to method", "Усі, від глобального до методу"),
          L("The controller's filter", "Фільтр контролера"),
        ],
        "b",
        L("The method's filter: the closest one wins and only one filter handles an exception", "Фільтр методу: перемагає найближчий, і виняток обробляє лише один фільтр"),
      ),
      q(
        "res-interceptor",
        L("A handler uses `@Res() res` and calls `res.json(data)`. What happens to a global interceptor that maps the result?", "Обробник використовує `@Res() res` і викликає `res.json(data)`. Що станеться з глобальним інтерсептором, який перетворює результат?"),
        [
          L("It still wraps the response", "Він усе одно загорне відповідь"),
          L("It can't change the response", "Він не може змінити відповідь"),
          L("Nest throws an error", "Nest кине помилку"),
          L("The response is sent twice", "Відповідь буде надіслано двічі"),
        ],
        "b",
        L("It can't change the response: the handler sent it itself", "Він не може змінити відповідь: обробник надіслав її сам"),
      ),
    ]),
  ],
};
