TypeScript дає змогу обчислювати нові типи з наявних, тож зміна в одному місці поширюється всюди. Ця лекція про будівельні блоки.

## keyof

```ts
type Contact = { id: string; name: string; email: string };
type ContactField = keyof Contact; // "id" | "name" | "email"
```

Для типу з індексною сигнатурою `keyof` дає тип ключа: `keyof Record<string, number>` — це `string` (насправді `string | number`, бо `obj[1]` теж дозволено).

## typeof у позиції типу

У виразі `typeof x` — це оператор JavaScript. У **типі** він означає «тип цієї змінної»:

```ts
const defaults = { pageSize: 20, theme: "light", compact: false };
type Settings = typeof defaults; // { pageSize: number; theme: string; compact: boolean }

function setup(overrides: Partial<Settings>) { /* ... */ }
```

Значення стає єдиним джерелом правди, а тип іде за ним.

## Індексовані типи доступу

`T[K]` читає тип властивості так само, як `obj[key]` читає значення:

```ts
type Email = Contact["email"];          // string
type IdOrName = Contact["id" | "name"]; // string
type Item = Order["lines"][number];     // the element type of an array property
```

`[number]` для типу масиву чи кортежу дає тип його елементів.

## as const

`as const` просить найвужчий тип: літеральні значення, `readonly` всюди, кортежі замість масивів:

```ts
const STATUSES = ["draft", "active", "closed"] as const;
// readonly ["draft", "active", "closed"]

type Status = (typeof STATUSES)[number]; // "draft" | "active" | "closed"

function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}
```

Один масив тепер дає і список під час виконання (для випадного списку чи валідації), і тип. Додайте `"archived"` до масиву, і тип оновиться сам.

Той самий прийом з об'єктом:

```ts
const HTTP = { ok: 200, notFound: 404, serverError: 500 } as const;
type HttpCode = (typeof HTTP)[keyof typeof HTTP]; // 200 | 404 | 500
```

## satisfies

`satisfies` перевіряє значення на відповідність типу, **не** розширюючи його до цього типу:

```ts
type Route = { path: string; auth: boolean };

const routes = {
  home: { path: "/", auth: false },
  admin: { path: "/admin", auth: true },
} satisfies Record<string, Route>;

routes.admin.path;  // still known: the keys are 'home' and 'admin'
routes.profile;     // error: no such key
```

З `const routes: Record<string, Route> = …` звернення `routes.profile` було б дозволене, а конкретні ключі загубилися б. Використовуйте `satisfies` для об'єктів конфігурації.
