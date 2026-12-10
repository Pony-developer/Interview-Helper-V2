## Звуження: компілятор стежить за вашими перевірками

```ts
function show(value: string | number | null) {
  if (value === null) return "nothing";
  if (typeof value === "string") return value.toUpperCase(); // here it's a string
  return value.toFixed(2);                                   // only a number is left
}
```

Звужують `typeof`, `instanceof`, `in`, `===` та `Array.isArray`. Власна перевірка — це функція з результатом `x is Type`:

```ts
const isUser = (x: unknown): x is User =>
  typeof x === "object" && x !== null && "name" in x;
```

## Розмічені об'єднання: найкращий прийом TypeScript

Опишіть варіанти об'єктами з одним спільним полем:

```ts
type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: string[] };

function view(s: State): string {
  switch (s.status) {
    case "loading": return "...";
    case "error": return s.message;        // message exists only here
    case "ready": return s.items.join();
    default: return assertNever(s);        // a new variant → an error right here
  }
}
function assertNever(x: never): never {
  throw new Error(`Unexpected: ${JSON.stringify(x)}`);
}
```

Порівняйте з `{ loading: boolean; error?: string; items?: string[] }`: такий запис допускає нісенітниці на зразок «завантажується й водночас помилка». Зробіть неможливі стани неможливими для запису.

Ця ідея працює і в звичайному JavaScript: одне поле з назвою варіанта й один `switch`.

## Узагальнення: тип як параметр

```ts
function first<T>(list: T[]): T | undefined {
  return list[0];
}
const n = first([1, 2]);      // number | undefined
const s = first(["a"]);       // string | undefined
```

`T` означає «хоч би що це було, тут і там воно те саме». Обмеження: `<T extends { id: number }>`.

## Зручні готові типи

| Тип | Що робить |
| --- | --- |
| `Partial<User>` | усі поля необов'язкові |
| `Pick<User, "name">`, `Omit<User, "id">` | частина полів |
| `Record<string, number>` | словник |
| `ReturnType<typeof fn>` | що повертає функція |
| `keyof User` | `"name" \| "age" \| "id"` |

## Як перевести проєкт

Додайте `tsconfig.json` з `allowJs`, перейменовуйте файли по одному, починаючи з найпростіших, і ввімкніть `strict`. Робити все за день не треба: JavaScript і TypeScript живуть поруч.
