import type { ModuleDef } from "../types";
import { L, lecture, nestPractice, q, quiz } from "./shared";

const HEAD = `import { Global, Inject, Injectable, Module, Optional } from "@nestjs/common";
import { Test } from "@nestjs/testing";

const CLOCK = "CLOCK";
const RATES = Symbol("RATES");
const DISCOUNT = "DISCOUNT";

type Clock = { now(): Date };

abstract class Notifier {
  abstract send(message: string): string;
}

@Injectable()
class EmailNotifier extends Notifier {
  send(message: string) {
    return "email: " + message;
  }
}
`;

const PRICE = `
  price(amountUah: number, currency: string) {
    const rate = this.rates[currency];
    if (!rate) return this.notifier.send("no rate for " + currency);
    const discounted = amountUah * (1 - (this.discount ?? 0) / 100);
    return (discounted / rate).toFixed(2) + " " + currency + " on " + this.clock.now().toISOString().slice(0, 10);
  }
}
`;

const CHECKS = `
// ---- Checks: don't change the code below ----
const moduleRef = await Test.createTestingModule({ imports: [PricingModule] }).compile();
const pricing = moduleRef.get(PricingService);
console.log(pricing.price(830, "USD"));
console.log(pricing.price(900, "EUR"));
console.log(pricing.price(100, "PLN"));
console.log("one instance:", moduleRef.get(PricingService) === pricing);
console.log("alias is the same instance:", moduleRef.get("LEGACY_PRICING") === pricing);

@Global()
@Module({ providers: [{ provide: DISCOUNT, useValue: 10 }], exports: [DISCOUNT] })
class PromoModule {}

const promo = await Test.createTestingModule({ imports: [PricingModule, PromoModule] }).compile();
console.log("with a 10% discount:", promo.get(PricingService).price(830, "USD"));
`;

export const providersModule: ModuleDef = {
  slug: "providers",
  title: L("Providers and dependency injection", "Провайдери та впровадження залежностей"),
  slides: [
    lecture("services-and-di", L("Services and dependency injection", "Сервіси та впровадження залежностей")),
    lecture("custom-providers", L("Custom providers, tokens and scopes", "Власні провайдери, токени та області видимості")),
    nestPractice({
      slug: "pricing-providers",
      title: L("Practice: Wiring a pricing service", "Практика: Підключаємо сервіс цін"),
      starter: `${HEAD}
@Injectable()
class PricingService {
  constructor(
    // TODO: these three can't be found by their types. Inject CLOCK, RATES and the optional DISCOUNT by token.
    private readonly clock: Clock,
    private readonly rates: Record<string, number>,
    private readonly discount: number | undefined,
    private readonly notifier: Notifier,
  ) {}
${PRICE}
@Module({
  providers: [
    PricingService,
    { provide: "RAW_RATES", useValue: { USD: 41.5, EUR: 45 } },
    // TODO: CLOCK: a clock whose now() always returns new Date("2026-03-01T10:00:00Z")
    // TODO: RATES: made by a factory from "RAW_RATES", adding UAH: 1
    // TODO: Notifier (the abstract class is the token) implemented by EmailNotifier
    // TODO: "LEGACY_PRICING": another name for the same PricingService instance
  ],
})
class PricingModule {}
${CHECKS}`,
      solution: `${HEAD}
@Injectable()
class PricingService {
  constructor(
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(RATES) private readonly rates: Record<string, number>,
    @Optional() @Inject(DISCOUNT) private readonly discount: number | undefined,
    private readonly notifier: Notifier,
  ) {}
${PRICE}
@Module({
  providers: [
    PricingService,
    { provide: "RAW_RATES", useValue: { USD: 41.5, EUR: 45 } },
    { provide: CLOCK, useValue: { now: () => new Date("2026-03-01T10:00:00Z") } },
    { provide: RATES, useFactory: (raw: Record<string, number>) => ({ ...raw, UAH: 1 }), inject: ["RAW_RATES"] },
    { provide: Notifier, useClass: EmailNotifier },
    { provide: "LEGACY_PRICING", useExisting: PricingService },
  ],
})
class PricingModule {}
${CHECKS}`,
      expectedOutput: "20.00 USD on 2026-03-01\n20.00 EUR on 2026-03-01\nemail: no rate for PLN\none instance: true\nalias is the same instance: true\nwith a 10% discount: 18.00 USD on 2026-03-01\n",
    }),
    quiz("providers-quiz", L("Quiz: Providers and dependency injection", "Квіз: Провайдери та впровадження залежностей"), [
      q(
        "default-scope",
        L("Two controllers inject `UsersService` (default scope). How many instances exist?", "Два контролери впроваджують `UsersService` (область за замовчуванням). Скільки існує екземплярів?"),
        [
          L("One, shared by the whole application", "Один, спільний для всього застосунку"),
          L("Two, one per controller", "Два, по одному на контролер"),
          L("One per request", "По одному на запит"),
          L("A new one for every method call", "Новий на кожен виклик методу"),
        ],
        "a",
      ),
      q(
        "interface-token",
        L(
          "`constructor(private repo: UserRepository)` where `UserRepository` is a TypeScript **interface**. What happens?",
          "`constructor(private repo: UserRepository)`, де `UserRepository` — **інтерфейс** TypeScript. Що станеться?",
        ),
        [
          L("Nest finds the class that implements the interface", "Nest знайде клас, що реалізує інтерфейс"),
          L("Nest can't resolve it", "Nest не зможе розв'язати залежність"),
          L("It works if the interface has the same name as the class", "Працює, якщо інтерфейс має ту саму назву, що й клас"),
          L("TypeScript refuses to compile it", "TypeScript відмовиться це компілювати"),
        ],
        "b",
        L("Nest can't resolve it: interfaces are erased, the metadata says `Object`; use a token with `@Inject()` or an abstract class", "Nest не зможе розв'язати залежність: інтерфейси стираються, метадані кажуть `Object`; використайте токен з `@Inject()` або абстрактний клас"),
      ),
      q(
        "use-factory",
        L("Which provider fits \"create the connection asynchronously from the config\"?", "Який провайдер підходить для «асинхронно створити з'єднання з конфігурації»?"),
        [
          L("`{ provide: DB, useValue: connect(config) }`", "`{ provide: DB, useValue: connect(config) }`"),
          L("`{ provide: DB, useFactory: async (c) => connect(c), inject: [ConfigService] }`", "`{ provide: DB, useFactory: async (c) => connect(c), inject: [ConfigService] }`"),
          L("`{ provide: DB, useExisting: ConfigService }`", "`{ provide: DB, useExisting: ConfigService }`"),
          L("`{ provide: DB, useClass: ConfigService }`", "`{ provide: DB, useClass: ConfigService }`"),
        ],
        "b",
        L("`{ provide: DB, useFactory: async (config: ConfigService) => connect(config.get(\"DB_URL\")), inject: [ConfigService] }`", "`{ provide: DB, useFactory: async (config: ConfigService) => connect(config.get(\"DB_URL\")), inject: [ConfigService] }`"),
      ),
      q(
        "use-existing",
        L("What does `{ provide: \"AliasedLogger\", useExisting: LoggerService }` create?", "Що створює `{ provide: \"AliasedLogger\", useExisting: LoggerService }`?"),
        [
          L("A second, independent LoggerService", "Другий, незалежний LoggerService"),
          L("A second token for the same instance", "Другий токен для того самого екземпляра"),
          L("A subclass of LoggerService", "Підклас LoggerService"),
          L("Nothing until a request arrives", "Нічого, доки не надійде запит"),
        ],
        "b",
        L("Another token that resolves to the same LoggerService instance", "Ще один токен, що вказує на той самий екземпляр LoggerService"),
      ),
      q(
        "optional",
        L("A dependency may be missing (a feature flag module isn't always imported). What makes Nest pass `undefined` instead of failing?", "Залежності може не бути (модуль прапорців функцій імпортується не завжди). Що змусить Nest передати `undefined` замість помилки?"),
        [L("`@Optional()`", "`@Optional()`"), L("`@Inject()` without arguments", "`@Inject()` без аргументів"), L("A `?` after the parameter name", "`?` після імені параметра"), L("`Scope.TRANSIENT`", "`Scope.TRANSIENT`")],
        "a",
      ),
      q(
        "scope-bubble",
        L("`OrdersService` (default scope) injects a `REQUEST`-scoped `RequestContext`. What becomes of `OrdersService`?", "`OrdersService` (область за замовчуванням) впроваджує `RequestContext` з областю `REQUEST`. Що стане з `OrdersService`?"),
        [
          L("It stays a singleton and sees the first request forever", "Він лишиться синглтоном і назавжди бачитиме перший запит"),
          L("It also becomes request-scoped", "Він теж стане прив'язаним до запиту"),
          L("Nest throws an error at startup", "Nest кине помилку під час запуску"),
          L("It becomes transient", "Він стане transient"),
        ],
        "b",
        L("It also becomes request-scoped: the scope bubbles up the injection chain", "Він теж стане прив'язаним до запиту: область «спливає» ланцюжком впровадження"),
      ),
    ]),
  ],
};
