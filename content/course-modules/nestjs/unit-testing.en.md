A Nest project comes with **Jest** set up: `*.spec.ts` files next to the code for unit tests, `test/*.e2e-spec.ts` for end-to-end tests. Dependency injection is what makes Nest code easy to test: whatever a class needs arrives through its constructor, so a test can hand it something else.

## The simplest unit test: no Nest at all

A service is a class. You can create it with fakes directly:

```ts
describe("PricingService", () => {
  it("applies the discount", () => {
    const rates = { get: () => 40 } as unknown as RatesService;
    const service = new PricingService(rates);
    expect(service.toUsd(800, 10)).toBe(18);
  });
});
```

Fast and explicit. It's often the right choice for pure logic.

## The testing module

When the wiring itself matters (tokens, factories, several providers), build a small DI container with `@nestjs/testing`:

```ts
describe("CatsService", () => {
  let service: CatsService;
  const repo = { findOneBy: jest.fn(), save: jest.fn() };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [CatsService, { provide: getRepositoryToken(Cat), useValue: repo }],
    }).compile();

    service = moduleRef.get(CatsService);
    jest.clearAllMocks();
  });

  it("throws when the cat doesn't exist", async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(7)).rejects.toThrow(NotFoundException);
  });

  it("saves a new cat", async () => {
    repo.save.mockImplementation(async (cat) => ({ id: 1, ...cat }));
    await expect(service.create({ name: "Tom" })).resolves.toEqual({ id: 1, name: "Tom" });
    expect(repo.save).toHaveBeenCalledWith({ name: "Tom" });
  });
});
```

`compile()` resolves the providers like a real application, so a missing provider fails here with the same "can't resolve dependencies" message. `moduleRef.get()` returns instances; `moduleRef.resolve()` is for request-scoped and transient ones.

## Overriding providers

Import the real module and replace only what you must:

```ts
const moduleRef = await Test.createTestingModule({ imports: [OrdersModule] })
  .overrideProvider(PaymentsGateway).useValue({ charge: jest.fn().mockResolvedValue({ id: "pay_1" }) })
  .overrideProvider(CLOCK).useValue({ now: () => new Date("2026-06-01") })
  .overrideGuard(AuthGuard).useValue({ canActivate: () => true })
  .compile();
```

`overrideProvider()` works wherever the provider is registered in the imported tree. `overrideGuard`, `overrideInterceptor`, `overridePipe` and `overrideFilter` replace enhancers.

## Test doubles

| Double | What it is | Example |
| --- | --- | --- |
| **Stub** | returns canned answers | `{ find: async () => coupon }` |
| **Fake** | a working lightweight implementation | an in-memory repository |
| **Spy / mock** | records calls so you can assert on them | `jest.fn()`, `jest.spyOn(service, "send")` |

Assert on **behaviour that matters**: the result, the error, and the calls with side effects (was the card charged, and how many times?). Don't assert on every internal call, or every refactoring breaks the tests.

Control time and randomness: inject a clock (`{ now(): Date }`) and an id generator as providers, or use `jest.useFakeTimers()`. A test that depends on today's date fails on some future morning.

## Testing controllers, guards and pipes

A controller unit test mocks its service and checks the mapping:

```ts
const moduleRef = await Test.createTestingModule({
  controllers: [CatsController],
  providers: [{ provide: CatsService, useValue: { findOne: jest.fn().mockResolvedValue(cat) } }],
}).compile();
```

Pipes and guards are plain classes: call `transform()` or `canActivate()` directly, building an `ExecutionContext` stub with `createMock<ExecutionContext>()` (from `@golevelup/ts-jest`) or by hand.

Decorators, routing and pipes are wired by Nest at the HTTP level, and a controller unit test doesn't exercise them. That is what e2e tests are for.
