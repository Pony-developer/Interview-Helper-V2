An **end-to-end** (e2e) test sends real HTTP requests to the whole application: routing, guards, pipes, interceptors, filters and serialization all take part. Nest's template uses **supertest**, which talks to the server in memory without opening a port.

```ts
describe("Cats (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService).useValue({ send: jest.fn() })
      .compile();

    app = moduleRef.createNestApplication();
    setupApp(app);                    // the same global pipes, filters and prefix as main.ts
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

## The main.ts trap

The test builds the application from the module, **not** from `main.ts`. Anything configured only there (`useGlobalPipes`, `useGlobalFilters`, `setGlobalPrefix`, `enableCors`) is missing in tests. Two fixes:

1. move that setup into a shared `setupApp(app)` function called by both `main.ts` and the tests;
2. register global enhancers as `APP_PIPE`, `APP_GUARD`, `APP_FILTER`, `APP_INTERCEPTOR` providers, which are part of the module.

## supertest in a nutshell

```ts
request(app.getHttpServer())
  .post("/auth/login")
  .set("Authorization", "Bearer " + token)    // headers
  .query({ page: 2 })                         // query string
  .send({ email, password })                  // JSON body
  .expect(201)                                // status
  .expect("Content-Type", /json/)             // header
  .expect((res) => expect(res.body.accessToken).toBeDefined());
```

The returned object is a promise: `await` it to read `res.status`, `res.body`, `res.headers` and `res.text`.

## What about the database?

Options, from fastest to most realistic:

| Approach | Trade-off |
| --- | --- |
| Override repositories with in-memory fakes | fast, but doesn't test queries |
| SQLite in memory | fast, but another SQL dialect: some queries behave differently |
| A real PostgreSQL in Docker (Testcontainers or docker compose) | realistic; slower; needs Docker in CI |

For the real database: run migrations once, then isolate tests with a transaction rolled back after each test, or truncate the tables in `beforeEach`. Never point tests at a shared database.

## Keep e2e tests focused

E2E tests are slower and more brittle than unit tests. Cover each endpoint's main success path, its validation and its auth rules; leave the combinatorics of business rules to unit tests. Set `--runInBand` (or separate databases per worker) when tests share a database, and always close the app in `afterAll()` so Jest can exit.
