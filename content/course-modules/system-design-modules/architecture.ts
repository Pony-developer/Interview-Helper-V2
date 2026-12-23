import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const ES_DATA = `
const commands = [
  { type: "open", account: "acc-1", owner: "Ann", expectedVersion: 0 },
  { type: "deposit", account: "acc-1", amount: 100, expectedVersion: 1 },
  { type: "withdraw", account: "acc-1", amount: 30, expectedVersion: 2 },
  { type: "withdraw", account: "acc-1", amount: 500, expectedVersion: 3 },
  { type: "deposit", account: "acc-1", amount: 10, expectedVersion: 2 },
  { type: "open", account: "acc-2", owner: "Bob", expectedVersion: 0 },
  { type: "deposit", account: "acc-2", amount: 40, expectedVersion: 1 },
  { type: "close", account: "acc-2", expectedVersion: 2 },
  { type: "withdraw", account: "acc-2", amount: 40, expectedVersion: 2 },
  { type: "close", account: "acc-2", expectedVersion: 3 },
  { type: "deposit", account: "acc-2", amount: 5, expectedVersion: 4 },
];

const service = createAccountService();
for (const cmd of commands) console.log(service.execute(cmd));
for (const id of ["acc-1", "acc-2"]) console.log(service.describe(id));
console.log("events stored: " + service.eventCount());
`;

export const architectureModule: ModuleDef = {
  slug: "sd-architecture",
  title: L("Service architecture", "Архітектура сервісів"),
  slides: [
    lecture("monolith-microservices", L("Monoliths, modular monoliths and microservices", "Моноліти, модульні моноліти та мікросервіси")),
    lecture("service-communication", L("How services talk: gateways, BFFs, discovery and service meshes", "Як спілкуються сервіси: шлюзи, BFF, виявлення сервісів і service mesh")),
    lecture("cqrs-event-sourcing", L("CQRS and event sourcing", "CQRS та event sourcing")),
    jsPractice({
      slug: "event-sourcing",
      title: L("Practice: An event-sourced bank account", "Практика: Банківський рахунок на event sourcing"),
      starter: `function createAccountService() {
  const accounts = {};
  return {
    execute(cmd) {
      const a = (accounts[cmd.account] ||= { owner: cmd.owner, balance: 0 });
      if (cmd.type === "deposit") a.balance += cmd.amount;
      if (cmd.type === "withdraw") a.balance -= cmd.amount;
      return "ok " + cmd.account;
    },
    describe(id) {
      return id + ": balance=" + accounts[id].balance;
    },
    eventCount: () => 0,
  };
}
` + ES_DATA,
      solution: `function createAccountService() {
  const store = []; // { account, version, type, data }

  function evolve(state, e) {
    switch (e.type) {
      case "AccountOpened":
        return { owner: e.data.owner, balance: 0, closed: false, version: e.version };
      case "MoneyDeposited":
        return { ...state, balance: state.balance + e.data.amount, version: e.version };
      case "MoneyWithdrawn":
        return { ...state, balance: state.balance - e.data.amount, version: e.version };
      case "AccountClosed":
        return { ...state, closed: true, version: e.version };
    }
  }

  function load(account) {
    return store.filter((e) => e.account === account).reduce(evolve, null);
  }

  function decide(state, cmd) {
    if (cmd.type === "open") return [{ type: "AccountOpened", data: { owner: cmd.owner } }];
    if (state.closed) throw new Error("account closed");
    if (cmd.type === "deposit") return [{ type: "MoneyDeposited", data: { amount: cmd.amount } }];
    if (cmd.type === "withdraw") {
      if (cmd.amount > state.balance) throw new Error("insufficient funds");
      return [{ type: "MoneyWithdrawn", data: { amount: cmd.amount } }];
    }
    if (cmd.type === "close") {
      if (state.balance !== 0) throw new Error("balance must be 0 to close");
      return [{ type: "AccountClosed", data: {} }];
    }
  }

  function execute(cmd) {
    const state = load(cmd.account);
    const version = state ? state.version : 0;
    if (cmd.expectedVersion !== version) {
      return "rejected " + cmd.account + ": expected version " + cmd.expectedVersion + ", actual " + version;
    }
    try {
      const events = decide(state, cmd);
      let v = version;
      for (const e of events) store.push({ account: cmd.account, version: ++v, ...e });
      return "ok " + cmd.account + " v" + v + " " + events.map((e) => e.type).join(", ");
    } catch (err) {
      return "rejected " + cmd.account + ": " + err.message;
    }
  }

  function describe(id) {
    const s = load(id);
    return id + ": " + s.owner + " balance=" + s.balance + " " + (s.closed ? "closed" : "open") + " v" + s.version;
  }

  return { execute, describe, eventCount: () => store.length };
}
` + ES_DATA,
      expectedOutput: "ok acc-1 v1 AccountOpened\nok acc-1 v2 MoneyDeposited\nok acc-1 v3 MoneyWithdrawn\nrejected acc-1: insufficient funds\nrejected acc-1: expected version 2, actual 3\nok acc-2 v1 AccountOpened\nok acc-2 v2 MoneyDeposited\nrejected acc-2: balance must be 0 to close\nok acc-2 v3 MoneyWithdrawn\nok acc-2 v4 AccountClosed\nrejected acc-2: account closed\nacc-1: Ann balance=70 open v3\nacc-2: Bob balance=0 closed v4\nevents stored: 7\n",
    }),
    lecture("multi-tenancy", L("Multi-tenant SaaS architecture", "Архітектура мультиорендного SaaS")),
    quiz("architecture-quiz", L("Quiz: Service architecture", "Квіз: Архітектура сервісів"), [
      q(
        "start-monolith",
        L(
          "A startup of six engineers builds a new product with unclear domain boundaries. What is usually the best start?",
          "Стартап із шести інженерів будує новий продукт із нечіткими межами домену. З чого зазвичай найкраще почати?",
        ),
        [
          L("Twenty microservices from day one", "Двадцять мікросервісів із першого дня"),
          L("A well-structured modular monolith", "Добре структурований модульний моноліт"),
          L("Serverless functions for every endpoint", "Serverless-функції для кожного ендпоінта"),
          L("A shared database used by several services", "Спільна база, яку використовують кілька сервісів"),
        ],
        "b",
        L("A well-structured modular monolith, extracting services later where needed", "Добре структурований модульний моноліт, з виділенням сервісів пізніше, де це знадобиться"),
      ),
      q(
        "shared-db",
        L("Why is a database shared by several microservices considered an anti-pattern?", "Чому база, спільна для кількох мікросервісів, вважається антипатерном?"),
        [
          L("Databases can't handle several connections", "Бази не витримують кількох підключень"),
          L("It couples them through the schema", "Зв'язує їх через схему"),
          L("It is always slower", "Це завжди повільніше"),
          L("It breaks TLS", "Це ламає TLS"),
        ],
        "b",
        L("Services become coupled through the schema and can't change or deploy independently", "Сервіси стають зв'язаними через схему й не можуть незалежно змінюватися та розгортатися"),
      ),
      q(
        "bff",
        L("What is a Backend for Frontend (BFF)?", "Що таке Backend for Frontend (BFF)?"),
        [
          L("A database for front-end teams", "База даних для фронтенд-команд"),
          L("An API layer for one client type", "Шар API для одного типу клієнта"),
          L("A CDN feature", "Функція CDN"),
          L("A testing framework", "Фреймворк для тестування"),
        ],
        "b",
        L("A server-side layer tailored to one client type (web, mobile) that aggregates and shapes calls to services", "Серверний шар під один тип клієнта (веб, мобільний), що агрегує й формує виклики до сервісів"),
      ),
      q(
        "mesh",
        L("Which concerns does a service mesh typically take over? (choose all)", "Які турботи зазвичай бере на себе service mesh? (оберіть усі)"),
        [
          L("mTLS between services", "mTLS між сервісами"),
          L("Retries, timeouts and traffic splitting", "Повтори, тайм-аути й розподіл трафіку"),
          L("Business validation of orders", "Бізнес-валідацію замовлень"),
          L("Per-request metrics and tracing", "Метрики й трасування кожного запиту"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "cqrs",
        L("What is the core idea of CQRS?", "У чому головна ідея CQRS?"),
        [
          L("Use only NoSQL databases", "Використовувати лише NoSQL-бази"),
          L("Separate write and read models", "Розділити моделі запису й читання"),
          L("Encrypt queries", "Шифрувати запити"),
          L("Replace REST with GraphQL", "Замінити REST на GraphQL"),
        ],
        "b",
        L("Separate the write model (commands) from read models optimised for queries", "Відокремити модель запису (команди) від моделей читання, оптимізованих під запити"),
      ),
      q(
        "event-sourcing",
        L("Which statements about event sourcing are true? (choose all)", "Які твердження про event sourcing правдиві? (оберіть усі)"),
        [
          L("Current state is derived by replaying events", "Поточний стан виводиться відтворенням подій"),
          L("It gives a complete audit trail for free", "Він даром дає повний журнал аудиту"),
          L("Events are updated in place when a mistake is found", "Події оновлюються на місці, коли знаходять помилку"),
          L("Snapshots help when an entity has many events", "Знімки допомагають, коли в сутності багато подій"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "noisy-neighbour",
        L(
          "In a pooled multi-tenant system one large tenant slows everyone down. What helps? (choose all)",
          "У мультиорендній системі зі спільними ресурсами один великий орендар сповільнює всіх. Що допоможе? (оберіть усі)",
        ),
        [
          L("Per-tenant rate limits and quotas", "Ліміти частоти та квоти для кожного орендаря"),
          L("Moving the big tenant to a dedicated shard or cell", "Перенесення великого орендаря на виділений шард чи комірку"),
          L("Removing tenant_id from queries", "Прибирання tenant_id із запитів"),
          L("Fair queuing of background jobs per tenant", "Справедлива черга фонових задач для кожного орендаря"),
        ],
        ["a", "b", "d"],
      ),
    ]),
  ],
};
