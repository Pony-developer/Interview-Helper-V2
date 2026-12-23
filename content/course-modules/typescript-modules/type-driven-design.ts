import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const typeDrivenDesignModule: ModuleDef = {
  slug: "type-driven-design",
  title: L("Designing with types", "Проєктування на типах"),
  slides: [
    lecture("illegal-states", L("Make illegal states unrepresentable", "Зробіть неможливі стани невиразними")),
    lecture("typed-contracts", L("One source of truth: typed routes, configs and API contracts", "Одне джерело істини: типізовані маршрути, конфігурації та контракти API")),
    tsPractice({
      slug: "typed-router",
      title: L("Practice: A router that knows its parameters", "Практика: Маршрутизатор, що знає свої параметри"),
      starter: `type ParamNames<P extends string> = P extends \`\${string}:\${infer Name}/\${infer Rest}\`
  ? Name | ParamNames<Rest>
  : P extends \`\${string}:\${infer Name}\`
    ? Name
    : never;

type Params<P extends string> = { [K in ParamNames<P>]: string };

type Router = {
  on<P extends string>(pattern: P, handler: (params: Params<P>) => string): Router;
  handle(url: string): string;
};

function buildPath<P extends string>(pattern: P, params: Params<P>): string {
  return pattern;
}

function matchPath<P extends string>(pattern: P, url: string): Params<P> | null {
  return null;
}

function createRouter(): Router {
  const router: Router = {
    on(pattern, handler) {
      return router;
    },
    handle(url) {
      return \`404 \${url}\`;
    },
  };
  return router;
}

console.log(buildPath("/accounts/:accountId/contacts/:contactId", { accountId: "A-1", contactId: "C 7" }));
console.log(buildPath("/health", {}));
console.log(matchPath("/accounts/:id", "/accounts/42"));
console.log(matchPath("/accounts/:id", "/accounts/42/notes"));
console.log(matchPath("/accounts/:accountId/contacts/:contactId", "/accounts/A-1/contacts/C%207"));

const router = createRouter()
  .on("/accounts/:id", (p) => \`account \${p.id}\`)
  .on("/accounts/:id/contacts/:contactId", (p) => \`contact \${p.contactId} of account \${p.id}\`)
  .on("/health", () => "ok");

console.log(router.handle("/accounts/7"));
console.log(router.handle("/accounts/7/contacts/3"));
console.log(router.handle("/health"));
console.log(router.handle("/leads/1"));
`,
      solution: `type ParamNames<P extends string> = P extends \`\${string}:\${infer Name}/\${infer Rest}\`
  ? Name | ParamNames<Rest>
  : P extends \`\${string}:\${infer Name}\`
    ? Name
    : never;

type Params<P extends string> = { [K in ParamNames<P>]: string };

type Router = {
  on<P extends string>(pattern: P, handler: (params: Params<P>) => string): Router;
  handle(url: string): string;
};

function buildPath<P extends string>(pattern: P, params: Params<P>): string {
  const values = params as Record<string, string>;
  return pattern.replace(/:([A-Za-z]\\w*)/g, (_, name: string) => encodeURIComponent(values[name]));
}

function matchPath<P extends string>(pattern: P, url: string): Params<P> | null {
  const expected = pattern.split("/");
  const actual = url.split("/");
  if (expected.length !== actual.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < expected.length; i++) {
    const part = expected[i];
    if (part.startsWith(":")) params[part.slice(1)] = decodeURIComponent(actual[i]);
    else if (part !== actual[i]) return null;
  }
  return params as Params<P>;
}

function createRouter(): Router {
  const routes: { pattern: string; handler: (params: Record<string, string>) => string }[] = [];
  const router: Router = {
    on(pattern, handler) {
      routes.push({ pattern, handler: handler as (params: Record<string, string>) => string });
      return router;
    },
    handle(url) {
      for (const route of routes) {
        const params = matchPath(route.pattern, url);
        if (params) return route.handler(params);
      }
      return \`404 \${url}\`;
    },
  };
  return router;
}

console.log(buildPath("/accounts/:accountId/contacts/:contactId", { accountId: "A-1", contactId: "C 7" }));
console.log(buildPath("/health", {}));
console.log(matchPath("/accounts/:id", "/accounts/42"));
console.log(matchPath("/accounts/:id", "/accounts/42/notes"));
console.log(matchPath("/accounts/:accountId/contacts/:contactId", "/accounts/A-1/contacts/C%207"));

const router = createRouter()
  .on("/accounts/:id", (p) => \`account \${p.id}\`)
  .on("/accounts/:id/contacts/:contactId", (p) => \`contact \${p.contactId} of account \${p.id}\`)
  .on("/health", () => "ok");

console.log(router.handle("/accounts/7"));
console.log(router.handle("/accounts/7/contacts/3"));
console.log(router.handle("/health"));
console.log(router.handle("/leads/1"));
`,
      expectedOutput: "/accounts/A-1/contacts/C%207\n/health\n{ id: '42' }\nnull\n{ accountId: 'A-1', contactId: 'C 7' }\naccount 7\ncontact 3 of account 7\nok\n404 /leads/1\n",
    }),
    quiz("type-driven-design-quiz", L("Quiz: Designing with types", "Квіз: Проєктування на типах"), [
      q(
        "flags",
        L("`type Request = { loading: boolean; data?: Data; error?: string }`. What's wrong with it?", "`type Request = { loading: boolean; data?: Data; error?: string }`. Що з ним не так?"),
        [
          L("Nothing: it's the idiomatic shape", "Нічого: це ідіоматична форма"),
          L("It allows states that make no sense", "Він дозволяє безглузді стани"),
          L("Optional properties are slow", "Необов'язкові властивості повільні"),
          L("`boolean` can't be used in object types", "`boolean` не можна використовувати в типах об'єктів"),
        ],
        "b",
        L("It allows states that make no sense, like `loading: true` with both `data` and `error`", "Він дозволяє безглузді стани, як-от `loading: true` разом із `data` і `error`"),
      ),
      q(
        "fix-flags",
        L("Which type models that request best?", "Який тип моделює цей запит найкраще?"),
        [
          L("`{ status: \"loading\" } | { status: \"ok\"; data: Data } | …`", "`{ status: \"loading\" } | { status: \"ok\"; data: Data } | …`"),
          L("`{ status: string; data: Data | null; error: string | null }`", "`{ status: string; data: Data | null; error: string | null }`"),
          L("`Partial<{ loading: boolean; data: Data; error: string }>`", "`Partial<{ loading: boolean; data: Data; error: string }>`"),
          L("`any`", "`any`"),
        ],
        "a",
        L("`{ status: \"idle\" } | { status: \"loading\" } | { status: \"ok\"; data: Data } | { status: \"failed\"; error: string }`", "`{ status: \"idle\" } | { status: \"loading\" } | { status: \"ok\"; data: Data } | { status: \"failed\"; error: string }`"),
      ),
      q(
        "params",
        L("`` type Id<P> = P extends `${string}:${infer N}` ? N : never ``. What is `Id<\"/accounts/:accountId\">`?", "`` type Id<P> = P extends `${string}:${infer N}` ? N : never ``. Чим є `Id<\"/accounts/:accountId\">`?"),
        [
          L("`string`", "`string`"),
          L("`\"accountId\"`", "`\"accountId\"`"),
          L("`\"/accounts/:accountId\"`", "`\"/accounts/:accountId\"`"),
          L("`never`", "`never`"),
        ],
        "b",
      ),
      q(
        "satisfies-table",
        L("Why write `const routes = { home: \"/\", account: \"/accounts/:id\" } satisfies Record<string, string>` instead of annotating `const routes: Record<string, string>`?", "Навіщо писати `const routes = { home: \"/\", account: \"/accounts/:id\" } satisfies Record<string, string>` замість анотації `const routes: Record<string, string>`?"),
        [
          L("`satisfies` keeps the exact keys and values", "`satisfies` зберігає точні ключі та значення"),
          L("`satisfies` converts the object at run time", "`satisfies` перетворює об'єкт під час виконання"),
          L("They are the same", "Вони однакові"),
          L("The annotation doesn't compile", "Анотація не компілюється"),
        ],
        "a",
        L("`satisfies` checks the shape but keeps the exact keys and values, so `routes.acount` is an error and `keyof typeof routes` is `\"home\" | \"account\"`", "`satisfies` перевіряє форму, але зберігає точні ключі та значення, тож `routes.acount` — помилка, а `keyof typeof routes` — це `\"home\" | \"account\"`"),
      ),
      q(
        "noinfer",
        L("`function pick<T extends string>(options: T[], initial: NoInfer<T>)`. What does `NoInfer` do here?", "`function pick<T extends string>(options: T[], initial: NoInfer<T>)`. Що тут робить `NoInfer`?"),
        [
          L("Turns off type checking for `initial`", "Вимикає перевірку типів для `initial`"),
          L("`T` is inferred from `options` only", "`T` виводиться лише з `options`"),
          L("Makes `initial` optional", "Робить `initial` необов'язковим"),
          L("Converts `initial` to `unknown`", "Перетворює `initial` на `unknown`"),
        ],
        "b",
        L("`T` is inferred from `options` only, so `pick([\"a\", \"b\"], \"c\")` is an error instead of widening `T`", "`T` виводиться лише з `options`, тож `pick([\"a\", \"b\"], \"c\")` — помилка, а не розширення `T`"),
      ),
      q(
        "single-source",
        L("A team keeps a zod schema and a hand-written `type Order` side by side. What is the usual improvement?", "Команда тримає поруч zod-схему та написаний вручну `type Order`. Яке звичайне покращення?"),
        [
          L("Delete the schema: types are enough", "Видалити схему: типів достатньо"),
          L("Derive the type with `z.infer`", "Вивести тип через `z.infer`"),
          L("Write a unit test that compares them", "Написати модульний тест, що їх порівнює"),
          L("Use `any` for the parsed data", "Використати `any` для розібраних даних"),
        ],
        "b",
        L("Derive the type from the schema with `z.infer<typeof OrderSchema>`, so they can't drift apart", "Вивести тип зі схеми через `z.infer<typeof OrderSchema>`, щоб вони не розійшлися"),
      ),
    ]),
  ],
};
