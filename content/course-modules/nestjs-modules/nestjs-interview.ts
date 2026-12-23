import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { Body, Controller, Get, Injectable, Module, NotFoundException, Param, ParseIntPipe, Post, Query, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { IsInt, IsString, Max, Min, MinLength } from "class-validator";
import request from "supertest";

// ---------- products ----------
@Injectable()
class ProductsService {
  private products = [
    { id: 1, name: "Desk lamp" },
    { id: 2, name: "Office chair" },
  ];
  async findOne(id: number) {
    return this.products.find((p) => p.id === id) ?? null;
  }
  search(term: string) {
    return this.products.filter((p) => p.name.toLowerCase().includes(term.toLowerCase()));
  }
}
`;

const CHECKS = `
@Module({ imports: [ProductsModule, ReviewsModule] })
class AppModule {}

// ---- Checks: don't change the code below ----
try {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.init();
  const http = request(app.getHttpServer());
  const show = (label: string, res: { status: number; body: unknown }) => console.log(label, "->", res.status, JSON.stringify(res.body));
  show("GET /products/1", await http.get("/products/1"));
  show("GET /products/9", await http.get("/products/9"));
  show("GET /products/search?q=lamp", await http.get("/products/search?q=lamp"));
  show("POST /reviews", await http.post("/reviews").send({ productId: 2, rating: 5, text: "Comfortable" }));
  show("POST /reviews invalid", await http.post("/reviews").send({ productId: 1, rating: 9, text: "ok" }));
  show("POST /reviews unknown product", await http.post("/reviews").send({ productId: 9, rating: 4, text: "Where is it?" }));
} catch (e) {
  console.log("The application didn't start:", (e as Error).message.split("\\n")[0]);
}
`;

export const nestInterviewModule: ModuleDef = {
  slug: "nestjs-interview",
  title: L("The NestJS interview", "Співбесіда з NestJS"),
  slides: [
    lecture("interview-questions", L("Questions you'll be asked, and how to answer them", "Питання, які вам поставлять, і як на них відповідати")),
    lecture("tricky-cases", L("Tricky cases: the bugs interviewers love", "Підступні випадки: помилки, які люблять на співбесідах")),
    nestPractice({
      slug: "debug-the-app",
      title: L("Practice: Find and fix five bugs", "Практика: Знайдіть і виправте п'ять помилок"),
      starter: `${HEAD}
@Controller("products")
class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get(":id")
  async findOne(@Param("id", ParseIntPipe) id: number) {
    const product = this.products.findOne(id);
    if (!product) throw new NotFoundException("Product " + id + " not found");
    return product;
  }

  @Get("search")
  search(@Query("q") q: string) {
    return this.products.search(q ?? "");
  }
}

@Module({ controllers: [ProductsController], providers: [ProductsService] })
class ProductsModule {}

// ---------- reviews ----------
interface CreateReviewDto {
  productId: number; // an integer
  rating: number; // an integer from 1 to 5
  text: string; // at least 3 characters
}

class ReviewsService {
  private reviews: (CreateReviewDto & { id: number })[] = [];
  constructor(private readonly products: ProductsService) {}

  async add(dto: CreateReviewDto) {
    const product = await this.products.findOne(dto.productId);
    if (!product) throw new NotFoundException("Product " + dto.productId + " not found");
    const review = { id: this.reviews.length + 1, ...dto };
    this.reviews.push(review);
    return { review, product: product.name };
  }
}

@Controller("reviews")
class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}
  @Post()
  add(@Body() dto: CreateReviewDto) {
    return this.reviews.add(dto);
  }
}

@Module({ imports: [ProductsModule], controllers: [ReviewsController], providers: [ReviewsService] })
class ReviewsModule {}
${CHECKS}`,
      solution: `${HEAD}
@Controller("products")
class ProductsController {
  constructor(private readonly products: ProductsService) {}

  // 1. Static paths before ":id", or "search" is taken for an id.
  @Get("search")
  search(@Query("q") q: string) {
    return this.products.search(q ?? "");
  }

  @Get(":id")
  async findOne(@Param("id", ParseIntPipe) id: number) {
    // 2. Without await, product is a Promise: always truthy, and serialized as {}.
    const product = await this.products.findOne(id);
    if (!product) throw new NotFoundException("Product " + id + " not found");
    return product;
  }
}

// 3. Export the service, or ReviewsModule can't inject it.
@Module({ controllers: [ProductsController], providers: [ProductsService], exports: [ProductsService] })
class ProductsModule {}

// ---------- reviews ----------
// 4. A class with validators: an interface is erased, so ValidationPipe had nothing to check.
class CreateReviewDto {
  @IsInt()
  productId: number;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @MinLength(3)
  text: string;
}

// 5. Without @Injectable() there is no constructor metadata: Nest injected nothing.
@Injectable()
class ReviewsService {
  private reviews: (CreateReviewDto & { id: number })[] = [];
  constructor(private readonly products: ProductsService) {}

  async add(dto: CreateReviewDto) {
    const product = await this.products.findOne(dto.productId);
    if (!product) throw new NotFoundException("Product " + dto.productId + " not found");
    const review = { id: this.reviews.length + 1, ...dto };
    this.reviews.push(review);
    return { review, product: product.name };
  }
}

@Controller("reviews")
class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}
  @Post()
  add(@Body() dto: CreateReviewDto) {
    return this.reviews.add(dto);
  }
}

@Module({ imports: [ProductsModule], controllers: [ReviewsController], providers: [ReviewsService] })
class ReviewsModule {}
${CHECKS}`,
      expectedOutput: "GET /products/1 -> 200 {\"id\":1,\"name\":\"Desk lamp\"}\nGET /products/9 -> 404 {\"message\":\"Product 9 not found\",\"error\":\"Not Found\",\"statusCode\":404}\nGET /products/search?q=lamp -> 200 [{\"id\":1,\"name\":\"Desk lamp\"}]\nPOST /reviews -> 201 {\"review\":{\"id\":1,\"productId\":2,\"rating\":5,\"text\":\"Comfortable\"},\"product\":\"Office chair\"}\nPOST /reviews invalid -> 400 {\"message\":[\"rating must not be greater than 5\",\"text must be longer than or equal to 3 characters\"],\"error\":\"Bad Request\",\"statusCode\":400}\nPOST /reviews unknown product -> 404 {\"message\":\"Product 9 not found\",\"error\":\"Not Found\",\"statusCode\":404}\n",
    }),
    quiz("interview-quiz", L("Quiz: The NestJS interview", "Квіз: Співбесіда з NestJS"), [
      q(
        "di-why",
        L("An interviewer asks: \"What problem does dependency injection solve in Nest?\" Which answer is best?", "Інтерв'юер питає: «Яку проблему розв'язує впровадження залежностей у Nest?» Яка відповідь найкраща?"),
        [
          L("Implementations can be swapped easily", "Реалізації можна легко замінювати"),
          L("It makes the code run faster", "Код працює швидше"),
          L("It replaces TypeScript types", "Воно замінює типи TypeScript"),
          L("It's needed to use decorators", "Воно потрібне, щоб використовувати декоратори"),
        ],
        "a",
        L("Classes declare what they need and the container builds and shares them, so implementations can be swapped (in tests, per environment) without changing the classes", "Класи оголошують, що їм потрібно, а контейнер створює їх і ділиться ними, тож реалізації можна замінювати (у тестах, для різних оточень), не змінюючи класи"),
      ),
      q(
        "singleton-state",
        L("A singleton service stores `this.currentUser = user` in a guard-called method. What goes wrong under load?", "Сервіс-синглтон зберігає `this.currentUser = user` у методі, який викликає гард. Що піде не так під навантаженням?"),
        [
          L("Nothing", "Нічого"),
          L("Users may be mixed up", "Користувачі можуть переплутатися"),
          L("Memory grows forever", "Пам'ять зростає безкінечно"),
          L("Nest throws at startup", "Nest кидає помилку під час запуску"),
        ],
        "b",
        L("Concurrent requests overwrite each other's user: one user may act as another", "Паралельні запити перезаписують користувача один одного: один користувач може діяти від імені іншого"),
      ),
      q(
        "promise-json",
        L("A handler returns `this.service.findOne(id)` without `await` inside a check like `if (!product) throw ...`. What does the client get for a missing id?", "Обробник повертає `this.service.findOne(id)` без `await` усередині перевірки на кшталт `if (!product) throw ...`. Що отримає клієнт для відсутнього id?"),
        [
          L("404, as intended", "404, як і задумано"),
          L("200 with `null`", "200 з `null`"),
          L("500", "500"),
          L("The request hangs", "Запит зависає"),
        ],
        "b",
        L("200 with `null` (or `{}`): the unawaited promise is truthy, so the check never fires", "200 з `null` (або `{}`): неочікуваний проміс — truthy, тож перевірка ніколи не спрацьовує"),
      ),
      q(
        "express-vs-nest",
        L("Which is the most accurate comparison?", "Яке порівняння найточніше?"),
        [
          L("Nest adds modules and DI on top of Express", "Nest додає модулі й DI поверх Express"),
          L("Nest replaces Node.js", "Nest замінює Node.js"),
          L("Express is faster because it compiles TypeScript", "Express швидший, бо компілює TypeScript"),
          L("Nest can't use Express middleware", "Nest не може використовувати middleware Express"),
        ],
        "a",
        L("Nest is a framework on top of Express or Fastify that adds modules, DI and a request pipeline; Express is a minimal library you structure yourself", "Nest — фреймворк поверх Express чи Fastify, що додає модулі, DI і конвеєр запиту; Express — мінімальна бібліотека, яку ви структуруєте самі"),
      ),
      q(
        "scaling",
        L("How do you scale a stateless Nest API to handle more traffic?", "Як масштабувати stateless-API на Nest, щоб витримати більше трафіку?"),
        [
          L("Run several instances behind a load balancer", "Запустити кілька екземплярів за балансувальником"),
          L("Make every provider request-scoped", "Зробити кожен провайдер прив'язаним до запиту"),
          L("Increase the number of modules", "Збільшити кількість модулів"),
          L("Use `@Global()` everywhere", "Використовувати `@Global()` всюди"),
        ],
        "a",
        L("Run several instances behind a load balancer (or Node's cluster), keep shared state in Redis or the database, and move slow work to queues", "Запустити кілька екземплярів за балансувальником (або кластером Node), тримати спільний стан у Redis чи базі даних, а повільну роботу перенести в черги"),
      ),
      q(
        "missing-injectable",
        L("A service with a constructor dependency has no `@Injectable()`, and Nest starts without errors. What happens at run time?", "Сервіс із залежністю в конструкторі не має `@Injectable()`, і Nest запускається без помилок. Що станеться під час виконання?"),
        [
          L("The dependency is injected anyway", "Залежність усе одно впроваджується"),
          L("Its first use throws a TypeError", "Перше використання кидає TypeError"),
          L("Nest makes it transient", "Nest робить його transient"),
          L("The service becomes global", "Сервіс стає глобальним"),
        ],
        "b",
        L("Without decorator metadata Nest doesn't know the parameter types, injects nothing, and the first use of the dependency throws \"Cannot read properties of undefined\"", "Без метаданих декоратора Nest не знає типів параметрів, нічого не впроваджує, і перше звернення до залежності кидає «Cannot read properties of undefined»"),
      ),
    ]),
  ],
};
