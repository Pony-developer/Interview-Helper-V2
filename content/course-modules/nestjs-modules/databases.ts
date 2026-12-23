import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { Body, ConflictException, Controller, DefaultValuePipe, Get, Injectable, Module, NotFoundException, Param, ParseIntPipe, Post, Query } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

type Product = { id: number; name: string; stock: number };
type OrderItem = { productId: number; qty: number };

/** The port: the service depends on this, not on a database library. */
abstract class ProductsRepository {
  abstract findPage(offset: number, limit: number): Promise<{ items: Product[]; total: number }>;
  abstract findById(id: number): Promise<Product | null>;
  abstract save(product: Product): Promise<Product>;
  abstract transaction<T>(work: (repo: ProductsRepository) => Promise<T>): Promise<T>;
}
`;

const REPO_START = `
@Injectable()
class InMemoryProductsRepository extends ProductsRepository {
  private rows: Product[] = [
    { id: 1, name: "Lamp", stock: 5 },
    { id: 2, name: "Chair", stock: 2 },
    { id: 3, name: "Desk", stock: 1 },
    { id: 4, name: "Shelf", stock: 0 },
    { id: 5, name: "Rug", stock: 3 },
  ];

  async findById(id: number) {
    const row = this.rows.find((r) => r.id === id);
    return row ? { ...row } : null;
  }

  async save(product: Product) {
    this.rows = this.rows.map((r) => (r.id === product.id ? { ...product } : r));
    return product;
  }
`;

const CONTROLLER = `
@Controller()
class ShopController {
  constructor(private readonly shop: ShopService) {}

  @Get("products")
  list(@Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number, @Query("size", new DefaultValuePipe(2), ParseIntPipe) size: number) {
    return this.shop.list(page, size);
  }

  @Get("products/:id")
  async one(@Param("id", ParseIntPipe) id: number) {
    const product = await this.shop.find(id);
    if (!product) throw new NotFoundException("Product " + id + " not found");
    return product;
  }

  @Post("orders")
  order(@Body("items") items: OrderItem[]) {
    return this.shop.placeOrder(items);
  }
}
`;

const CHECKS = `
// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ imports: [ShopModule] }).compile();
const app = moduleRef.createNestApplication();
await app.init();
const http = request(app.getHttpServer());
const show = (label: string, res: { status: number; body: unknown }) => console.log(label, "->", res.status, JSON.stringify(res.body));

show("page 1", await http.get("/products?page=1&size=2"));
show("page 3", await http.get("/products?page=3&size=2"));
show("page 4", await http.get("/products?page=4&size=2"));
show("order", await http.post("/orders").send({ items: [{ productId: 1, qty: 2 }, { productId: 2, qty: 1 }] }));
show("order too much", await http.post("/orders").send({ items: [{ productId: 1, qty: 1 }, { productId: 3, qty: 5 }] }));
show("lamp after that", await http.get("/products/1"));

const fake = { findPage: async () => ({ items: [{ id: 42, name: "Fake", stock: 1 }], total: 1 }) };
const testing = await Test.createTestingModule({ imports: [ShopModule] }).overrideProvider(ProductsRepository).useValue(fake).compile();
console.log("with a fake repository:", JSON.stringify(await testing.get(ShopService).list(1, 10)));
`;

export const databasesModule: ModuleDef = {
  slug: "databases",
  title: L("Databases: TypeORM, Prisma and transactions", "Бази даних: TypeORM, Prisma і транзакції"),
  slides: [
    lecture("orm-integration", L("Connecting a database: TypeORM, Prisma and Mongoose", "Підключаємо базу даних: TypeORM, Prisma і Mongoose")),
    lecture("transactions-migrations", L("Repositories, transactions, migrations and performance", "Репозиторії, транзакції, міграції та продуктивність")),
    nestPractice({
      slug: "repository-transactions",
      title: L("Practice: A repository with pagination and transactions", "Практика: Репозиторій з пагінацією та транзакціями"),
      starter: `${HEAD}${REPO_START}
  async findPage(offset: number, limit: number) {
    // TODO: the rows from offset, at most limit of them, and the total number of rows
    return { items: [], total: 0 };
  }

  async transaction<T>(work: (repo: ProductsRepository) => Promise<T>): Promise<T> {
    // TODO: run the work; if it throws, put every row back as it was before and rethrow
    return work(this);
  }
}

@Injectable()
class ShopService {
  constructor(private readonly repo: ProductsRepository) {}

  find(id: number) {
    return this.repo.findById(id);
  }

  async list(page: number, size: number) {
    // TODO: { items, page, size, total, pages } with pages = the number of pages
    return { items: [], page, size, total: 0, pages: 0 };
  }

  async placeOrder(items: OrderItem[]) {
    // TODO: in one transaction, take qty from the stock of each product.
    // Unknown product: 404 "Product <id> not found"; not enough stock: 409 "Not enough <name>".
    // Either every item is taken or none.
    return { ok: false };
  }
}
${CONTROLLER}
@Module({
  controllers: [ShopController],
  // TODO: ShopService asks for ProductsRepository; give it the in-memory implementation
  providers: [ShopService],
})
class ShopModule {}
${CHECKS}`,
      solution: `${HEAD}${REPO_START}
  async findPage(offset: number, limit: number) {
    return { items: this.rows.slice(offset, offset + limit).map((r) => ({ ...r })), total: this.rows.length };
  }

  async transaction<T>(work: (repo: ProductsRepository) => Promise<T>): Promise<T> {
    const snapshot = this.rows.map((r) => ({ ...r }));
    try {
      return await work(this);
    } catch (e) {
      this.rows = snapshot;
      throw e;
    }
  }
}

@Injectable()
class ShopService {
  constructor(private readonly repo: ProductsRepository) {}

  find(id: number) {
    return this.repo.findById(id);
  }

  async list(page: number, size: number) {
    const { items, total } = await this.repo.findPage((page - 1) * size, size);
    return { items, page, size, total, pages: Math.ceil(total / size) };
  }

  async placeOrder(items: OrderItem[]) {
    return this.repo.transaction(async (repo) => {
      for (const item of items) {
        const product = await repo.findById(item.productId);
        if (!product) throw new NotFoundException("Product " + item.productId + " not found");
        if (product.stock < item.qty) throw new ConflictException("Not enough " + product.name);
        await repo.save({ ...product, stock: product.stock - item.qty });
      }
      return { ok: true, items: items.length };
    });
  }
}
${CONTROLLER}
@Module({
  controllers: [ShopController],
  providers: [ShopService, { provide: ProductsRepository, useClass: InMemoryProductsRepository }],
})
class ShopModule {}
${CHECKS}`,
      expectedOutput: "page 1 -> 200 {\"items\":[{\"id\":1,\"name\":\"Lamp\",\"stock\":5},{\"id\":2,\"name\":\"Chair\",\"stock\":2}],\"page\":1,\"size\":2,\"total\":5,\"pages\":3}\npage 3 -> 200 {\"items\":[{\"id\":5,\"name\":\"Rug\",\"stock\":3}],\"page\":3,\"size\":2,\"total\":5,\"pages\":3}\npage 4 -> 200 {\"items\":[],\"page\":4,\"size\":2,\"total\":5,\"pages\":3}\norder -> 201 {\"ok\":true,\"items\":2}\norder too much -> 409 {\"message\":\"Not enough Desk\",\"error\":\"Conflict\",\"statusCode\":409}\nlamp after that -> 200 {\"id\":1,\"name\":\"Lamp\",\"stock\":3}\nwith a fake repository: {\"items\":[{\"id\":42,\"name\":\"Fake\",\"stock\":1}],\"page\":1,\"size\":10,\"total\":1,\"pages\":1}\n",
    }),
    quiz("databases-quiz", L("Quiz: Databases", "Квіз: Бази даних"), [
      q(
        "for-feature",
        L("With TypeORM, how does `UsersService` get `Repository<User>`?", "Як із TypeORM `UsersService` отримує `Repository<User>`?"),
        [
          L("`forFeature([User])` and `@InjectRepository(User)`", "`forFeature([User])` і `@InjectRepository(User)`"),
          L("`new Repository(User)` in the service", "`new Repository(User)` у сервісі"),
          L("By importing the entity file", "Імпортувавши файл сутності"),
          L("`@Inject(\"User\")` with no module setup", "`@Inject(\"User\")` без налаштування модуля"),
        ],
        "a",
        L("`TypeOrmModule.forFeature([User])` in UsersModule and `@InjectRepository(User)` in the constructor", "`TypeOrmModule.forFeature([User])` в UsersModule і `@InjectRepository(User)` у конструкторі"),
      ),
      q(
        "synchronize",
        L("Why is `synchronize: true` dangerous in production?", "Чому `synchronize: true` небезпечне в продакшні?"),
        [
          L("It slows queries down", "Воно сповільнює запити"),
          L("It can drop columns with data", "Може видалити стовпці з даними"),
          L("It disables transactions", "Воно вимикає транзакції"),
          L("It only works with SQLite", "Воно працює лише з SQLite"),
        ],
        "b",
        L("It alters the schema to match the entities on startup and can drop columns with their data; use migrations instead", "Воно змінює схему під сутності під час запуску й може видалити стовпці разом із даними; натомість використовуйте міграції"),
      ),
      q(
        "transaction",
        L("An order must decrease stock of three products and create the order row, all or nothing. What do you need?", "Замовлення має зменшити залишки трьох товарів і створити рядок замовлення — усе або нічого. Що потрібно?"),
        [
          L("Three separate `save()` calls", "Три окремі виклики `save()`"),
          L("A transaction", "Транзакція"),
          L("`Promise.all` of the queries", "`Promise.all` запитів"),
          L("A REQUEST-scoped service", "Сервіс з областю REQUEST"),
        ],
        "b",
        L("A transaction (`dataSource.transaction(...)`, `prisma.$transaction(...)`), with every query using the transaction's manager or client", "Транзакція (`dataSource.transaction(...)`, `prisma.$transaction(...)`), де кожен запит використовує менеджер чи клієнт транзакції"),
      ),
      q(
        "n-plus-one",
        L("A list endpoint loads 50 orders, then one query per order for its customer. What is this called and how is it fixed?", "Ендпоінт списку завантажує 50 замовлень, а потім по запиту на кожне замовлення за його клієнтом. Як це називається і як виправити?"),
        [
          L("A deadlock; add an index", "Взаємне блокування; додати індекс"),
          L("The N+1 problem", "Проблема N+1"),
          L("A race condition; use a transaction", "Стан гонитви; використати транзакцію"),
          L("Normal behaviour; nothing to fix", "Нормальна поведінка; виправляти нічого"),
        ],
        "b",
        L("The N+1 problem; load the relation with a join (`relations`, `include`) or one `IN (...)` query", "Проблема N+1; завантажити зв'язок через join (`relations`, `include`) або одним запитом `IN (...)`"),
      ),
      q(
        "repository-port",
        L("What do you gain by having services depend on an abstract `ProductsRepository` instead of TypeORM's `Repository<Product>`?", "Що ви виграєте, коли сервіси залежать від абстрактного `ProductsRepository`, а не від `Repository<Product>` з TypeORM?"),
        [
          L("Faster queries", "Швидші запити"),
          L("Tests can use an in-memory version", "Тести можуть узяти версію в пам'яті"),
          L("Automatic migrations", "Автоматичні міграції"),
          L("Nothing: it's only more code", "Нічого: це просто більше коду"),
        ],
        "b",
        L("Unit tests can use an in-memory implementation, and the ORM can change without touching the services", "Модульні тести можуть використовувати реалізацію в пам'яті, а ORM можна змінити, не чіпаючи сервіси"),
      ),
      q(
        "prisma-service",
        L("How is Prisma usually wired into Nest?", "Як зазвичай підключають Prisma до Nest?"),
        [
          L("A `PrismaService` that extends `PrismaClient`", "`PrismaService`, що розширює `PrismaClient`"),
          L("`TypeOrmModule.forRoot({ type: \"prisma\" })`", "`TypeOrmModule.forRoot({ type: \"prisma\" })`"),
          L("A new `PrismaClient()` in every service", "Новий `PrismaClient()` у кожному сервісі"),
          L("Prisma can't be used with Nest", "Prisma не можна використовувати з Nest"),
        ],
        "a",
        L("A `PrismaService` that extends `PrismaClient`, connects in `onModuleInit()` and is exported from a (often global) `PrismaModule`", "`PrismaService`, що розширює `PrismaClient`, підключається в `onModuleInit()` і експортується з (часто глобального) `PrismaModule`"),
      ),
    ]),
  ],
};
