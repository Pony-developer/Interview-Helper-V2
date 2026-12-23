import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const frontendArchitectureModule: ModuleDef = {
  slug: "frontend-architecture",
  title: L("Architecture of frontend code", "Архітектура фронтенд-коду"),
  slides: [
    lecture("app-structure", L("Structuring an application", "Структура застосунку")),
    lecture("di-plugins", L("Dependency injection and plugins", "Впровадження залежностей і плагіни")),
    jsPractice({
      slug: "di-container",
      title: L("Practice: A DI container", "Практика: DI-контейнер"),
      starter: `function createContainer() {
  const factories = new Map();
  return {
    register(name, factory) {
      factories.set(name, factory);
    },
    get(name) {
      return factories.get(name)(this);
    },
    createScope() {
      return this;
    },
  };
}

let built = 0;
const app = createContainer();
app.register("config", () => ({ url: "/api" }));
app.register("http", (c) => {
  built++;
  return { get: (path) => \`GET \${c.get("config").url}\${path}\` };
});
app.register("id", () => Math.random(), { lifetime: "transient" });
app.register("users", (c) => ({ load: () => c.get("http").get("/users") }));

console.log(app.get("users").load(), app.get("http") === app.get("http"), "built:", built);
console.log(app.get("id") !== app.get("id"));

const test = app.createScope();
test.register("http", () => ({ get: (path) => \`FAKE \${path}\` }));
test.register("users", (c) => ({ load: () => c.get("http").get("/users") }));
console.log(test.get("users").load(), "|", app.get("users").load(), "|", test.get("config").url);

app.register("a", (c) => c.get("b"));
app.register("b", (c) => c.get("a"));
for (const name of ["a", "nope"]) {
  try {
    app.get(name);
  } catch (e) {
    console.log(e.message);
  }
}
`,
      solution: `function createContainer(parent = null) {
  const registry = new Map();
  const resolving = [];

  const container = {
    register(name, factory, { lifetime = "singleton" } = {}) {
      registry.set(name, { factory, lifetime, instance: undefined, built: false });
      return container;
    },
    has(name) {
      return registry.has(name) || (parent?.has(name) ?? false);
    },
    get(name) {
      if (!registry.has(name)) {
        if (parent?.has(name)) return parent.get(name);
        throw new Error(\`Unknown service: \${name}\`);
      }
      if (resolving.includes(name)) {
        throw new Error(\`Cycle: \${[...resolving.slice(resolving.indexOf(name)), name].join(" -> ")}\`);
      }
      const entry = registry.get(name);
      if (entry.lifetime === "singleton" && entry.built) return entry.instance;
      resolving.push(name);
      try {
        const instance = entry.factory(container);
        if (entry.lifetime === "singleton") Object.assign(entry, { instance, built: true });
        return instance;
      } finally {
        resolving.pop();
      }
    },
    createScope() {
      return createContainer(container);
    },
  };
  return container;
}

let built = 0;
const app = createContainer();
app.register("config", () => ({ url: "/api" }));
app.register("http", (c) => {
  built++;
  return { get: (path) => \`GET \${c.get("config").url}\${path}\` };
});
app.register("id", () => Math.random(), { lifetime: "transient" });
app.register("users", (c) => ({ load: () => c.get("http").get("/users") }));

console.log(app.get("users").load(), app.get("http") === app.get("http"), "built:", built);
console.log(app.get("id") !== app.get("id"));

const test = app.createScope();
test.register("http", () => ({ get: (path) => \`FAKE \${path}\` }));
test.register("users", (c) => ({ load: () => c.get("http").get("/users") }));
console.log(test.get("users").load(), "|", app.get("users").load(), "|", test.get("config").url);

app.register("a", (c) => c.get("b"));
app.register("b", (c) => c.get("a"));
for (const name of ["a", "nope"]) {
  try {
    app.get(name);
  } catch (e) {
    console.log(e.message);
  }
}
`,
      expectedOutput: "GET /api/users true built: 1\ntrue\nFAKE /users | GET /api/users | /api\nCycle: a -> b -> a\nUnknown service: nope\n",
    }),
    jsPractice({
      slug: "hooks-plugins",
      title: L("Practice: A plugin system", "Практика: Система плагінів"),
      starter: `class Hooks {
  add(name, kind) {
    return this;
  }
  tap(name, plugin, fn) {}
  waterfall(name, value) {
    return value;
  }
  parallel(name, ...args) {}
  bail(name, ...args) {}
  list(name) {
    return [];
  }
}

const hooks = new Hooks().add("render", "waterfall").add("saved", "parallel").add("resolve", "bail");
hooks.tap("render", "emoji", (text) => text.replaceAll(":)", "🙂"));
hooks.tap("render", "noop", () => undefined);
hooks.tap("render", "shout", (text) => text.toUpperCase());
hooks.tap("saved", "log", (doc) => console.log("saved", doc.id));
hooks.tap("saved", "count", (doc) => console.log("words", doc.text.split(" ").length));
hooks.tap("resolve", "local", (name) => (name.startsWith("./") ? \`file \${name}\` : undefined));
hooks.tap("resolve", "npm", (name) => \`package \${name}\`);
hooks.tap("resolve", "never", () => console.log("must not run"));

console.log(hooks.waterfall("render", "hi :)"));
hooks.parallel("saved", { id: 7, text: "a few words" });
console.log(hooks.bail("resolve", "./util"), "|", hooks.bail("resolve", "react"));
console.log(hooks.list("render"));
for (const call of [() => hooks.bail("render", 1), () => hooks.waterfall("missing", 1)]) {
  try {
    call();
  } catch (e) {
    console.log(e.message);
  }
}
`,
      solution: `class Hooks {
  #hooks = new Map();

  add(name, kind) {
    this.#hooks.set(name, { kind, taps: [] });
    return this;
  }

  tap(name, plugin, fn) {
    this.#hooks.get(name)?.taps.push({ plugin, fn });
  }

  #taps(name, kind) {
    const hook = this.#hooks.get(name);
    if (hook?.kind !== kind) throw new Error(\`Hook \${name} is not \${kind}\`);
    return hook.taps;
  }

  waterfall(name, value) {
    return this.#taps(name, "waterfall").reduce((acc, { fn }) => fn(acc) ?? acc, value);
  }

  parallel(name, ...args) {
    for (const { fn } of this.#taps(name, "parallel")) fn(...args);
  }

  bail(name, ...args) {
    for (const { fn } of this.#taps(name, "bail")) {
      const result = fn(...args);
      if (result !== undefined) return result;
    }
    return undefined;
  }

  list(name) {
    return (this.#hooks.get(name)?.taps ?? []).map((t) => t.plugin);
  }
}

const hooks = new Hooks().add("render", "waterfall").add("saved", "parallel").add("resolve", "bail");
hooks.tap("render", "emoji", (text) => text.replaceAll(":)", "🙂"));
hooks.tap("render", "noop", () => undefined);
hooks.tap("render", "shout", (text) => text.toUpperCase());
hooks.tap("saved", "log", (doc) => console.log("saved", doc.id));
hooks.tap("saved", "count", (doc) => console.log("words", doc.text.split(" ").length));
hooks.tap("resolve", "local", (name) => (name.startsWith("./") ? \`file \${name}\` : undefined));
hooks.tap("resolve", "npm", (name) => \`package \${name}\`);
hooks.tap("resolve", "never", () => console.log("must not run"));

console.log(hooks.waterfall("render", "hi :)"));
hooks.parallel("saved", { id: 7, text: "a few words" });
console.log(hooks.bail("resolve", "./util"), "|", hooks.bail("resolve", "react"));
console.log(hooks.list("render"));
for (const call of [() => hooks.bail("render", 1), () => hooks.waterfall("missing", 1)]) {
  try {
    call();
  } catch (e) {
    console.log(e.message);
  }
}
`,
      expectedOutput: "HI 🙂\nsaved 7\nwords 3\nfile ./util | package react\n[ 'emoji', 'noop', 'shout' ]\nHook render is not bail\nHook missing is not waterfall\n",
    }),
    jsPractice({
      slug: "virtual-list",
      title: L("Practice: A virtual list", "Практика: Віртуальний список"),
      starter: `function visibleRange({ count, rowHeight, viewport, scrollTop, overscan = 2 }) {
  return { start: 0, end: count, top: 0, bottom: 0 };
}

const list = { count: 10000, rowHeight: 30, viewport: 300 };
for (const scrollTop of [0, 15, 1000, 299700, 999999]) {
  console.log(scrollTop, visibleRange({ ...list, scrollTop }));
}
console.log(visibleRange({ count: 5, rowHeight: 30, viewport: 300, scrollTop: 0 }));
console.log(visibleRange({ count: 0, rowHeight: 30, viewport: 300, scrollTop: 0, overscan: 0 }));
`,
      solution: `function visibleRange({ count, rowHeight, viewport, scrollTop, overscan = 2 }) {
  const clamp = (n) => Math.min(Math.max(n, 0), count);
  const first = Math.floor(scrollTop / rowHeight);
  const last = Math.ceil((scrollTop + viewport) / rowHeight);
  const start = clamp(Math.min(first, count - 1) - overscan);
  const end = Math.max(start, clamp(last + overscan));
  return { start, end, top: start * rowHeight, bottom: (count - end) * rowHeight };
}

const list = { count: 10000, rowHeight: 30, viewport: 300 };
for (const scrollTop of [0, 15, 1000, 299700, 999999]) {
  console.log(scrollTop, visibleRange({ ...list, scrollTop }));
}
console.log(visibleRange({ count: 5, rowHeight: 30, viewport: 300, scrollTop: 0 }));
console.log(visibleRange({ count: 0, rowHeight: 30, viewport: 300, scrollTop: 0, overscan: 0 }));
`,
      expectedOutput: "0 { start: 0, end: 12, top: 0, bottom: 299640 }\n15 { start: 0, end: 13, top: 0, bottom: 299610 }\n1000 { start: 31, end: 46, top: 930, bottom: 298620 }\n299700 { start: 9988, end: 10000, top: 299640, bottom: 0 }\n999999 { start: 9997, end: 10000, top: 299910, bottom: 0 }\n{ start: 0, end: 5, top: 0, bottom: 0 }\n{ start: 0, end: 0, top: 0, bottom: 0 }\n",
    }),
    jsPractice({
      slug: "memo-selectors",
      title: L("Practice: Memoised selectors", "Практика: Мемоїзовані селектори"),
      starter: `function createSelector(...fns) {
  const compute = fns.pop();
  const selector = (state) => compute(...fns.map((fn) => fn(state)));
  selector.recomputations = () => 0;
  return selector;
}

const products = (s) => s.products;
const search = (s) => s.search;
const cart = (s) => s.cart;
const visible = createSelector(products, search, (list, q) => list.filter((p) => p.name.includes(q)));
const total = createSelector(products, cart, (list, ids) =>
  ids.reduce((sum, id) => sum + list.find((p) => p.id === id).price, 0),
);

let state = {
  products: [{ id: 1, name: "tea", price: 40 }, { id: 2, name: "green tea", price: 60 }, { id: 3, name: "cake", price: 90 }],
  search: "tea",
  cart: [1, 3],
  theme: "dark",
};
const first = visible(state);
console.log(first.map((p) => p.name), total(state));
state = { ...state, theme: "light" };
console.log(visible(state) === first, visible.recomputations(), total.recomputations());
state = { ...state, search: "cake" };
console.log(visible(state).map((p) => p.name), visible.recomputations());
state = { ...state, cart: [...state.cart, 2] };
console.log(total(state), total.recomputations(), visible.recomputations());
`,
      solution: `function createSelector(...fns) {
  const compute = fns.pop();
  let lastArgs = null;
  let lastResult;
  let count = 0;

  const selector = (state) => {
    const args = fns.map((fn) => fn(state));
    const changed = !lastArgs || args.some((arg, i) => arg !== lastArgs[i]);
    if (changed) {
      lastResult = compute(...args);
      lastArgs = args;
      count++;
    }
    return lastResult;
  };
  selector.recomputations = () => count;
  return selector;
}

const products = (s) => s.products;
const search = (s) => s.search;
const cart = (s) => s.cart;
const visible = createSelector(products, search, (list, q) => list.filter((p) => p.name.includes(q)));
const total = createSelector(products, cart, (list, ids) =>
  ids.reduce((sum, id) => sum + list.find((p) => p.id === id).price, 0),
);

let state = {
  products: [{ id: 1, name: "tea", price: 40 }, { id: 2, name: "green tea", price: 60 }, { id: 3, name: "cake", price: 90 }],
  search: "tea",
  cart: [1, 3],
  theme: "dark",
};
const first = visible(state);
console.log(first.map((p) => p.name), total(state));
state = { ...state, theme: "light" };
console.log(visible(state) === first, visible.recomputations(), total.recomputations());
state = { ...state, search: "cake" };
console.log(visible(state).map((p) => p.name), visible.recomputations());
state = { ...state, cart: [...state.cart, 2] };
console.log(total(state), total.recomputations(), visible.recomputations());
`,
      expectedOutput: "[ 'tea', 'green tea' ] 130\ntrue 1 1\n[ 'cake' ] 2\n190 2 2\n",
    }),
    quiz("architecture-quiz", L("Quiz: Frontend architecture", "Квіз: Архітектура фронтенду"), [
      q(
        "layers",
        L("Which layer must know nothing about React or `fetch`?", "Який шар не має нічого знати про React чи `fetch`?"),
        [
          L("All of them must know", "Усі мають знати"),
          L("The domain: the business rules", "Домен: бізнес-правила"),
          L("The UI", "UI"),
          L("The data layer", "Шар даних"),
        ],
        "b",
      ),
      q(
        "by-feature",
        L("What is the advantage of folders by feature?", "У чому перевага тек за функціями?"),
        [
          L("Related code is close", "Пов'язаний код лежить разом"),
          L("Tests aren't needed", "Тести не потрібні"),
          L("Files load faster", "Файли швидше завантажуються"),
          L("It needs fewer files", "Потрібно менше файлів"),
        ],
        "a",
        L("Everything about one feature is together: easy to find, change and delete", "Усе про одну функцію разом: легко знайти, змінити й видалити"),
      ),
      q(
        "derived",
        L("Why shouldn't a cart store its total next to the items?", "Чому кошик не має зберігати суму поруч із товарами?"),
        [
          L("It can be computed from them", "Її можна обчислити з них"),
          L("Redux forbids it", "Redux це забороняє"),
          L("It uses too much memory", "Це займає забагато пам'яті"),
          L("Numbers can't be stored in state", "Числа не можна зберігати в стані"),
        ],
        "a",
        L("It can be computed, and two copies of the truth eventually disagree", "Її можна обчислити, а дві копії правди рано чи пізно розходяться"),
      ),
      q(
        "server-state",
        L("Which tool fits the list of orders loaded from the server best?", "Який інструмент найкраще пасує списку замовлень, завантаженому із сервера?"),
        [
          L("`useState` with a manual cache", "`useState` із ручним кешем"),
          L("`localStorage` only", "Лише `localStorage`"),
          L("TanStack Query or similar", "TanStack Query чи подібна"),
          L("A global variable", "Глобальна змінна"),
        ],
        "c",
        L("A library for server state such as TanStack Query", "Бібліотека стану сервера, як-от TanStack Query"),
      ),
      q(
        "virtual",
        L("What does list virtualisation do?", "Що робить віртуалізація списку?"),
        [
          L("Draws only the visible rows", "Малює лише видимі рядки"),
          L("Sorts the list faster", "Швидше сортує список"),
          L("Loads the list from the server in pieces", "Завантажує список із сервера частинами"),
          L("Moves the list into a Web Worker", "Переносить список у Web Worker"),
        ],
        "a",
        L("Draws only the visible rows and imitates the full height", "Малює лише видимі рядки й імітує повну висоту"),
      ),
      q(
        "selector",
        L("When does a memoised selector run its calculation again?", "Коли мемоїзований селектор знову виконує обчислення?"),
        [
          L("Once per second", "Раз на секунду"),
          L("When inputs change", "Коли вхід змінився"),
          L("Never", "Ніколи"),
          L("On every call", "За кожного виклику"),
        ],
        "b",
        L("When one of its inputs is a different value", "Коли хоч одне з його вхідних значень інше"),
      ),
      q(
        "di-test",
        L("Why is DI convenient for tests?", "Чим DI зручне для тестів?"),
        [
          L("A real service is easy to replace", "Справжній сервіс легко замінити"),
          L("It speeds up the CPU", "Він прискорює процесор"),
          L("Tests run without JavaScript", "Тести запускаються без JavaScript"),
          L("It removes the need for assertions", "Він прибирає потребу в перевірках"),
        ],
        "a",
        L("A real service can be replaced with a fake in one place", "Справжній сервіс можна замінити підробкою в одному місці"),
      ),
      q(
        "bail",
        L("What does a \"bail\" hook do?", "Що робить хук типу «bail»?"),
        [
          L("Throws an error", "Кидає помилку"),
          L("Calls all plugins in parallel", "Викликає всі плагіни паралельно"),
          L("Passes a value through all plugins", "Проводить значення крізь усі плагіни"),
          L("Stops at the first answer", "Зупиняється на першій відповіді"),
        ],
        "d",
        L("Returns the first answer and doesn't call the remaining plugins", "Повертає першу відповідь і не викликає решти плагінів"),
      ),
    ]),
  ],
};
