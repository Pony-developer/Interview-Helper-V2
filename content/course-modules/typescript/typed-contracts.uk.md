## Один факт — одне місце

Помилки часто ховаються там, де той самий факт записано двічі: рядок маршруту в маршрутизаторі й ще раз у посиланні, тип відповіді API поруч зі схемою валідації, список назв подій в емітері та в обробниках. Коли змінюється одна копія, інша лишається старою. Відповідь TypeScript — записати факт **один раз**, як значення, і вивести з нього типи.

## Маршрути

Тримайте таблицю маршрутів як значення, і хай шаблонні літеральні типи читають із неї параметри:

```ts
const routes = {
  accounts: "/accounts",
  account: "/accounts/:accountId",
  contact: "/accounts/:accountId/contacts/:contactId",
} as const;

type ParamNames<P extends string> =
  P extends `${string}:${infer Name}/${infer Rest}` ? Name | ParamNames<Rest>
  : P extends `${string}:${infer Name}` ? Name
  : never;

type RouteName = keyof typeof routes;
type Params<R extends RouteName> = { [K in ParamNames<(typeof routes)[R]>]: string };

declare function link<R extends RouteName>(route: R, params: Params<R>): string;

link("contact", { accountId: "A-1", contactId: "C-7" }); // ok
link("account", { id: "A-1" });                          // error: needs accountId
```

Перейменуйте `:accountId` у таблиці — і кожен виклик зі старою назвою перестане компілюватися.

## Конфігурація із satisfies

Для таблиць відповідностей і конфігурації `satisfies` перевіряє значення на відповідність типу, **не розширюючи його**:

```ts
type Theme = { primary: string; radius: number };

const themes = {
  light: { primary: "#0f6cbd", radius: 4 },
  dark: { primary: "#2886de", radius: 4 },
} satisfies Record<string, Theme>;

themes.light.primary;   // ok
themes.sepia;           // error: the keys are still known
type ThemeName = keyof typeof themes; // "light" | "dark"
```

З `const themes: Record<string, Theme>` ключі загубилися б, і `themes.sepia` скомпілювався б.

## Контракти API

Опишіть API одним типом, і хай невеликий узагальнений клієнт його читає:

```ts
type Api = {
  "GET /contacts/:id": { response: Contact };
  "POST /contacts": { body: NewContact; response: Contact };
  "DELETE /contacts/:id": { response: void };
};

declare function call<E extends keyof Api>(
  endpoint: E,
  ...args: Api[E] extends { body: infer B } ? [body: B] : []
): Promise<Api[E]["response"]>;

const c = await call("GET /contacts/:id");             // Contact
await call("POST /contacts", { firstName: "Ann" });    // body is checked
```

Коли сервер і клієнт в одному репозиторії, винесіть цей тип у спільний пакет. Коли ні, генеруйте його: генератори OpenAPI (як-от `openapi-typescript`) перетворюють специфікацію сервера саме на такий тип, а генератори коду для tRPC чи GraphQL роблять те саме для своїх протоколів.

## Схема як джерело

Під час виконання типів немає, тож дані ззовні все одно треба перевіряти. Бібліотеки схем дають перевірку й тип з одного визначення:

```ts
import { z } from "zod";

const ContactSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
});
type Contact = z.infer<typeof ContactSchema>; // derived, never written by hand

const contact = ContactSchema.parse(await res.json()); // Contact, or a thrown ZodError
```

## Помічники для кращого виведення

Дві новіші можливості допомагають таким узагальненим API виводити те, що ви мали на увазі:

- **const-параметри типу** (TypeScript 5.0): `function defineRoutes<const T>(routes: T)` виводить `T` так, ніби викликач написав `as const`, тож літеральні рядки лишаються літеральними;
- **`NoInfer<T>`** (TypeScript 5.4): позначає параметр, який не має впливати на виведення. У `function select<T extends string>(options: T[], initial: NoInfer<T>)` тип `T` береться лише з `options`, тож `select(["a", "b"], "c")` — помилка, а не тихе розширення `T` до `"a" | "b" | "c"`.
