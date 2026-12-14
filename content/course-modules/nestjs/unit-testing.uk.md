Проєкт на Nest одразу має налаштований **Jest**: файли `*.spec.ts` поруч із кодом для модульних тестів, `test/*.e2e-spec.ts` для наскрізних. Саме впровадження залежностей робить код на Nest легким для тестування: усе, що потрібно класу, надходить через конструктор, тож тест може передати щось інше.

## Найпростіший модульний тест: зовсім без Nest

Сервіс — це клас. Його можна створити з підробками напряму:

```ts
describe("PricingService", () => {
  it("applies the discount", () => {
    const rates = { get: () => 40 } as unknown as RatesService;
    const service = new PricingService(rates);
    expect(service.toUsd(800, 10)).toBe(18);
  });
});
```

Швидко й явно. Для чистої логіки це часто правильний вибір.

## Тестовий модуль

Коли важить саме зв'язування (токени, фабрики, кілька провайдерів), збудуйте невеликий DI-контейнер за допомогою `@nestjs/testing`:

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

`compile()` розв'язує провайдери, як справжній застосунок, тож відсутній провайдер падає тут із тим самим повідомленням «can't resolve dependencies». `moduleRef.get()` повертає екземпляри; `moduleRef.resolve()` — для провайдерів з областю запиту й transient.

## Підміна провайдерів

Імпортуйте справжній модуль і замінюйте лише те, що мусите:

```ts
const moduleRef = await Test.createTestingModule({ imports: [OrdersModule] })
  .overrideProvider(PaymentsGateway).useValue({ charge: jest.fn().mockResolvedValue({ id: "pay_1" }) })
  .overrideProvider(CLOCK).useValue({ now: () => new Date("2026-06-01") })
  .overrideGuard(AuthGuard).useValue({ canActivate: () => true })
  .compile();
```

`overrideProvider()` працює, де б провайдер не був зареєстрований в імпортованому дереві. `overrideGuard`, `overrideInterceptor`, `overridePipe` і `overrideFilter` замінюють розширення.

## Тестові дублери

| Дублер | Що це | Приклад |
| --- | --- | --- |
| **Стаб (stub)** | повертає заготовлені відповіді | `{ find: async () => coupon }` |
| **Підробка (fake)** | робоча полегшена реалізація | репозиторій у пам'яті |
| **Шпигун / мок (spy / mock)** | записує виклики, щоб їх можна було перевірити | `jest.fn()`, `jest.spyOn(service, "send")` |

Перевіряйте **поведінку, що має значення**: результат, помилку й виклики з побічними ефектами (чи списали гроші з картки і скільки разів?). Не перевіряйте кожен внутрішній виклик, інакше кожен рефакторинг ламатиме тести.

Контролюйте час і випадковість: впроваджуйте годинник (`{ now(): Date }`) і генератор id як провайдери або використовуйте `jest.useFakeTimers()`. Тест, що залежить від сьогоднішньої дати, колись уранці впаде.

## Тестування контролерів, гардів і пайпів

Модульний тест контролера мокає його сервіс і перевіряє відповідність:

```ts
const moduleRef = await Test.createTestingModule({
  controllers: [CatsController],
  providers: [{ provide: CatsService, useValue: { findOne: jest.fn().mockResolvedValue(cat) } }],
}).compile();
```

Пайпи й гарди — звичайні класи: викликайте `transform()` чи `canActivate()` напряму, будуючи заглушку `ExecutionContext` через `createMock<ExecutionContext>()` (з `@golevelup/ts-jest`) або вручну.

Декоратори, маршрутизацію й пайпи Nest зв'язує на рівні HTTP, і модульний тест контролера їх не перевіряє. Для цього існують e2e-тести.
