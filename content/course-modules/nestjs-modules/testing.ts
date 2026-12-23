import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { BadRequestException, Inject, Injectable, Module } from "@nestjs/common";
import { Test } from "@nestjs/testing";

type Coupon = { code: string; percent: number; expiresAt: string };
const CLOCK = "CLOCK";

abstract class CouponsRepository {
  abstract find(code: string): Promise<Coupon | null>;
}

abstract class PaymentsGateway {
  abstract charge(amount: number): Promise<{ id: string }>;
}

@Injectable()
class InMemoryCouponsRepository extends CouponsRepository {
  private coupons: Coupon[] = [
    { code: "SPRING10", percent: 10, expiresAt: "2026-12-31" },
    { code: "OLD50", percent: 50, expiresAt: "2025-01-01" },
  ];
  async find(code: string) {
    return this.coupons.find((c) => c.code === code) ?? null;
  }
}

@Injectable()
class CardPaymentsGateway extends PaymentsGateway {
  async charge(amount: number): Promise<{ id: string }> {
    throw new Error("Real payments are disabled in tests");
  }
}

@Injectable()
class CheckoutService {
  constructor(
    private readonly coupons: CouponsRepository,
    private readonly payments: PaymentsGateway,
    @Inject(CLOCK) private readonly clock: { now(): Date },
  ) {}

  async checkout(total: number, couponCode?: string) {
    let amount = total;
    if (couponCode) {
      const coupon = await this.coupons.find(couponCode);
      if (!coupon) throw new BadRequestException("Unknown coupon");
      if (new Date(coupon.expiresAt) < this.clock.now()) throw new BadRequestException("Coupon expired");
      amount = Math.round(total * (100 - coupon.percent)) / 100;
    }
    const payment = await this.payments.charge(amount);
    return { charged: amount, paymentId: payment.id };
  }
}

@Module({
  providers: [
    CheckoutService,
    { provide: CouponsRepository, useClass: InMemoryCouponsRepository },
    { provide: PaymentsGateway, useClass: CardPaymentsGateway },
    { provide: CLOCK, useValue: { now: () => new Date() } },
  ],
})
class CheckoutModule {}

// ---- A tiny test kit, like Jest's it() and expect() ----
const tests: { name: string; fn: () => Promise<void> }[] = [];
function it(name: string, fn: () => Promise<void>) {
  tests.push({ name, fn });
}
function expect(actual: unknown) {
  return {
    toBe(expected: unknown) {
      if (actual !== expected) throw new Error("expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual));
    },
    toEqual(expected: unknown) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual));
    },
  };
}
async function expectToThrow(work: () => Promise<unknown>, message: string) {
  try {
    await work();
  } catch (e) {
    if ((e as Error).message === message) return;
    throw new Error("expected the error " + JSON.stringify(message) + ", got " + JSON.stringify((e as Error).message));
  }
  throw new Error("expected the error " + JSON.stringify(message) + ", but nothing was thrown");
}
`;

const CHECKS = `
// ---- Checks: don't change the code below ----
// Your tests run against the real CheckoutService, then against two versions with a bug.
class ExpiredCouponBug extends CheckoutService {
  async checkout(total: number, couponCode?: string) {
    const coupons = (this as any).coupons as CouponsRepository;
    const coupon = couponCode ? await coupons.find(couponCode) : null;
    if (couponCode && !coupon) throw new BadRequestException("Unknown coupon");
    const amount = coupon ? Math.round(total * (100 - coupon.percent)) / 100 : total;
    const payment = await (this as any).payments.charge(amount);
    return { charged: amount, paymentId: payment.id };
  }
}
class DoubleChargeBug extends CheckoutService {
  async checkout(total: number, couponCode?: string) {
    await (this as any).payments.charge(total);
    return super.checkout(total, couponCode);
  }
}

async function runSuite(Service: typeof CheckoutService) {
  tests.length = 0;
  defineTests(Service);
  const failures: string[] = [];
  for (const t of tests) {
    try {
      await t.fn();
    } catch (e) {
      failures.push(t.name + ": " + (e as Error).message);
    }
  }
  return { count: tests.length, failures };
}

const real = await runSuite(CheckoutService);
console.log("tests:", real.count >= 3 ? "3 or more" : "fewer than 3");
console.log("correct service:", real.failures.length === 0 ? "every test passes" : "failing tests:");
for (const f of real.failures) console.log("  x " + f);
for (const [bug, Service] of [["an expired coupon is accepted", ExpiredCouponBug], ["the card is charged twice", DoubleChargeBug]] as const) {
  const result = await runSuite(Service);
  console.log("bug: " + bug + " ->", result.failures.length > 0 ? "caught" : "missed");
}
`;

export const testingModule: ModuleDef = {
  slug: "testing",
  title: L("Testing Nest applications", "Тестування застосунків на Nest"),
  slides: [
    lecture("unit-testing", L("Unit tests with the testing module and test doubles", "Модульні тести з тестовим модулем і тестовими дублерами")),
    lecture("e2e-testing", L("End-to-end tests with supertest", "Наскрізні тести із supertest")),
    nestPractice({
      slug: "checkout-tests",
      title: L("Practice: Tests that catch bugs", "Практика: Тести, що ловлять помилки"),
      starter: `${HEAD}
// ---- Your tests ----
async function makeService(Service: typeof CheckoutService) {
  const charges: number[] = [];
  const moduleRef = await Test.createTestingModule({ imports: [CheckoutModule] })
    .overrideProvider(CheckoutService)
    .useClass(Service)
    // TODO: replace PaymentsGateway with a fake that records every amount in charges and returns { id: "pay_1" }, "pay_2"…
    // TODO: replace CLOCK with a fixed date: 2026-06-01
    .compile();
  return { service: moduleRef.get(CheckoutService), charges };
}

function defineTests(Service: typeof CheckoutService) {
  it("charges the full price without a coupon", async () => {
    const { service, charges } = await makeService(Service);
    expect(await service.checkout(200)).toEqual({ charged: 200, paymentId: "pay_1" });
    expect(charges.length).toBe(1);
  });

  // TODO: at least two more tests: a valid coupon gives its discount, an expired coupon is rejected
  // with "Coupon expired" and nothing is charged, and the card is charged exactly once.
}
${CHECKS}`,
      solution: `${HEAD}
// ---- Your tests ----
async function makeService(Service: typeof CheckoutService) {
  const charges: number[] = [];
  const moduleRef = await Test.createTestingModule({ imports: [CheckoutModule] })
    .overrideProvider(CheckoutService)
    .useClass(Service)
    .overrideProvider(PaymentsGateway)
    .useValue({
      charge: async (amount: number) => {
        charges.push(amount);
        return { id: "pay_" + charges.length };
      },
    })
    .overrideProvider(CLOCK)
    .useValue({ now: () => new Date("2026-06-01") })
    .compile();
  return { service: moduleRef.get(CheckoutService), charges };
}

function defineTests(Service: typeof CheckoutService) {
  it("charges the full price without a coupon", async () => {
    const { service, charges } = await makeService(Service);
    expect(await service.checkout(200)).toEqual({ charged: 200, paymentId: "pay_1" });
    expect(charges.length).toBe(1);
  });

  it("applies a valid coupon and charges once", async () => {
    const { service, charges } = await makeService(Service);
    expect(await service.checkout(250, "SPRING10")).toEqual({ charged: 225, paymentId: "pay_1" });
    expect(charges).toEqual([225]);
  });

  it("rejects an expired coupon without charging", async () => {
    const { service, charges } = await makeService(Service);
    await expectToThrow(() => service.checkout(100, "OLD50"), "Coupon expired");
    expect(charges.length).toBe(0);
  });

  it("rejects an unknown coupon", async () => {
    const { service } = await makeService(Service);
    await expectToThrow(() => service.checkout(100, "FREE"), "Unknown coupon");
  });
}
${CHECKS}`,
      expectedOutput: "tests: 3 or more\ncorrect service: every test passes\nbug: an expired coupon is accepted -> caught\nbug: the card is charged twice -> caught\n",
    }),
    quiz("testing-quiz", L("Quiz: Testing", "Квіз: Тестування"), [
      q(
        "create-testing-module",
        L("What does `Test.createTestingModule({ ... }).compile()` give you?", "Що дає `Test.createTestingModule({ ... }).compile()`?"),
        [
          L("A real DI container with replaceable parts", "Справжній DI-контейнер із замінними частинами"),
          L("A mock of every class automatically", "Автоматичний мок кожного класу"),
          L("An HTTP server listening on a random port", "HTTP-сервер, що слухає випадковий порт"),
          L("A snapshot of the database", "Знімок бази даних"),
        ],
        "a",
        L("A real DI container built from the metadata you pass, where you can replace providers before compiling", "Справжній DI-контейнер, побудований з переданих метаданих, де можна замінити провайдери перед компіляцією"),
      ),
      q(
        "override",
        L("`AppModule` imports `PaymentsModule`, which provides `StripeClient`. How do you stop e2e tests from calling Stripe?", "`AppModule` імпортує `PaymentsModule`, який надає `StripeClient`. Як не дати e2e-тестам викликати Stripe?"),
        [
          L("With `.overrideProvider(StripeClient)`", "Через `.overrideProvider(StripeClient)`"),
          L("Delete PaymentsModule from AppModule in the tests", "Видалити PaymentsModule з AppModule у тестах"),
          L("Set an environment variable in the test", "Задати змінну оточення в тесті"),
          L("It's impossible without changing the module", "Це неможливо без зміни модуля"),
        ],
        "a",
        L("`.overrideProvider(StripeClient).useValue(fakeStripe)` on the testing module builder", "`.overrideProvider(StripeClient).useValue(fakeStripe)` на будівнику тестового модуля"),
      ),
      q(
        "global-pipes-e2e",
        L("main.ts calls `app.useGlobalPipes(new ValidationPipe())`, but e2e tests accept invalid bodies. Why?", "main.ts викликає `app.useGlobalPipes(new ValidationPipe())`, але e2e-тести приймають некоректні тіла. Чому?"),
        [
          L("ValidationPipe doesn't work with supertest", "ValidationPipe не працює із supertest"),
          L("The test app never runs main.ts", "Тестовий застосунок не виконує main.ts"),
          L("Tests run without decorators", "Тести виконуються без декораторів"),
          L("supertest sends bodies as strings", "supertest надсилає тіла рядками"),
        ],
        "b",
        L("The test creates the app with `moduleRef.createNestApplication()`, not through main.ts, so the global pipe was never registered there", "Тест створює застосунок через `moduleRef.createNestApplication()`, а не через main.ts, тож глобальний пайп там не зареєстровано"),
      ),
      q(
        "unit-vs-e2e",
        L("Which statement fits the testing pyramid for a Nest service?", "Яке твердження відповідає піраміді тестування для сервісу на Nest?"),
        [
          L("Many unit tests, fewer e2e tests", "Багато модульних тестів, менше e2e"),
          L("Only e2e tests, because they test everything", "Лише e2e-тести, бо вони перевіряють усе"),
          L("Only unit tests of controllers", "Лише модульні тести контролерів"),
          L("No tests for code that uses DI", "Жодних тестів для коду з DI"),
        ],
        "a",
        L("Many fast unit tests of services with fakes, fewer e2e tests through HTTP for the main flows, with a real (test) database where it matters", "Багато швидких модульних тестів сервісів із підробками, менше e2e-тестів через HTTP для основних сценаріїв, зі справжньою (тестовою) базою там, де це важливо"),
      ),
      q(
        "spy",
        L("How do you check that a payment gateway was called exactly once with 225?", "Як перевірити, що платіжний шлюз викликали рівно один раз із сумою 225?"),
        [
          L("Replace it with a spy that records calls", "Замінити його шпигуном, що записує виклики"),
          L("Read the gateway's production logs", "Прочитати продакшн-журнали шлюзу"),
          L("Check the HTTP status of the endpoint", "Перевірити HTTP-статус ендпоінта"),
          L("It can't be checked", "Це не можна перевірити"),
        ],
        "a",
        L("Replace it with a spy or a fake that records calls (`jest.fn()`, then `expect(charge).toHaveBeenCalledTimes(1)` and `toHaveBeenCalledWith(225)`)", "Замінити його шпигуном чи підробкою, що записує виклики (`jest.fn()`, потім `expect(charge).toHaveBeenCalledTimes(1)` і `toHaveBeenCalledWith(225)`)"),
      ),
      q(
        "close",
        L("Why call `await app.close()` in `afterAll()` of e2e tests?", "Навіщо викликати `await app.close()` в `afterAll()` e2e-тестів?"),
        [
          L("To close connections so Jest can exit", "Щоб закрити з'єднання й Jest міг завершитися"),
          L("To delete the test files", "Щоб видалити файли тестів"),
          L("To reset the coverage report", "Щоб скинути звіт покриття"),
          L("It isn't needed", "Це не потрібно"),
        ],
        "a",
        L("To run shutdown hooks and close connections, so Jest can exit and tests don't leak handles", "Щоб виконати хуки завершення й закрити з'єднання, аби Jest міг завершитися, а тести не залишали відкритих ресурсів"),
      ),
    ]),
  ],
};
