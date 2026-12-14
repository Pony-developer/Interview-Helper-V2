**Наскрізний** (end-to-end, e2e) тест надсилає справжні HTTP-запити до всього застосунку: участь беруть маршрутизація, гарди, пайпи, інтерсептори, фільтри й серіалізація. Шаблон Nest використовує **supertest**, який спілкується із сервером у пам'яті, не відкриваючи порт.

```ts
describe("Cats (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService).useValue({ send: jest.fn() })
      .compile();

    app = moduleRef.createNestApplication();
    setupApp(app);                    // ті самі глобальні пайпи, фільтри й префікс, що й у main.ts
    await app.init();
  });

  afterAll(() => app.close());

  it("GET /cats/1", () => {
    return request(app.getHttpServer()).get("/cats/1").expect(200).expect({ id: 1, name: "Tom" });
  });

  it("rejects an invalid body", async () => {
    const res = await request(app.getHttpServer()).post("/cats").send({ name: "" }).expect(400);
    expect(res.body.message).toContain("name should not be empty");
  });

  it("needs a token", () => {
    return request(app.getHttpServer()).delete("/cats/1").expect(401);
  });
});
```

## Пастка main.ts

Тест будує застосунок із модуля, **а не** з `main.ts`. Усього, що налаштовано лише там (`useGlobalPipes`, `useGlobalFilters`, `setGlobalPrefix`, `enableCors`), у тестах немає. Два виправлення:

1. винести це налаштування у спільну функцію `setupApp(app)`, яку викликають і `main.ts`, і тести;
2. реєструвати глобальні розширення як провайдери `APP_PIPE`, `APP_GUARD`, `APP_FILTER`, `APP_INTERCEPTOR`, які є частиною модуля.

## supertest коротко

```ts
request(app.getHttpServer())
  .post("/auth/login")
  .set("Authorization", "Bearer " + token)    // заголовки
  .query({ page: 2 })                         // рядок query
  .send({ email, password })                  // JSON-тіло
  .expect(201)                                // статус
  .expect("Content-Type", /json/)             // заголовок
  .expect((res) => expect(res.body.accessToken).toBeDefined());
```

Повернений об'єкт — проміс: `await` його, щоб прочитати `res.status`, `res.body`, `res.headers` і `res.text`.

## А база даних?

Варіанти, від найшвидшого до найреалістичнішого:

| Підхід | Компроміс |
| --- | --- |
| Підмінити репозиторії підробками в пам'яті | швидко, але запити не тестуються |
| SQLite у пам'яті | швидко, але інший діалект SQL: деякі запити поводяться інакше |
| Справжній PostgreSQL у Docker (Testcontainers чи docker compose) | реалістично; повільніше; потрібен Docker у CI |

Для справжньої бази: виконайте міграції один раз, а потім ізолюйте тести транзакцією, яку відкочують після кожного тесту, або очищуйте таблиці в `beforeEach`. Ніколи не спрямовуйте тести на спільну базу.

## Тримайте e2e-тести сфокусованими

E2E-тести повільніші й крихкіші за модульні. Покривайте основний успішний сценарій кожного ендпоінта, його валідацію та правила доступу; комбінаторику бізнес-правил залиште модульним тестам. Вмикайте `--runInBand` (або окремі бази для кожного воркера), коли тести ділять базу, і завжди закривайте застосунок в `afterAll()`, щоб Jest міг завершитися.
