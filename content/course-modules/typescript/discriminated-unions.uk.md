## Вирішує одне поле

**Розмічене об'єднання** — це об'єднання типів об'єктів, що мають одну спільну властивість, **дискримінант**, із різним літеральним типом у кожному члені:

```ts
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number }
  | { kind: "triangle"; base: number; height: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle":
      return Math.PI * s.radius ** 2;  // s is the circle here
    case "rect":
      return s.width * s.height;
    case "triangle":
      return (s.base * s.height) / 2;
  }
}
```

Перевірка `s.kind` звужує весь об'єкт. Це найкорисніший патерн повсякденного TypeScript: відповіді API, дії Redux, події форм, стани екрана.

## Зробіть неможливі стани неможливими

Порівняйте два способи описати завантаження даних:

```ts
// Easy to get wrong: what does { loading: true, error: "x", data: [...] } mean?
type Bad = { loading: boolean; error?: string; data?: Item[] };

// Each state carries exactly what it needs
type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: Item[] };
```

З другим типом `state.data` доступне лише після `state.status === "ready"`.

## Перевірка вичерпності через never

А що, як хтось додасть до `Shape` варіант `{ kind: "square"; side: number }`? Хай компілятор знайде кожен `switch`, що про нього забув:

```ts
function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.radius ** 2;
    case "rect": return s.width * s.height;
    case "triangle": return (s.base * s.height) / 2;
    default: return assertNever(s); // error here if a case is missing: 'square' isn't 'never'
  }
}
```

Коли всі варіанти оброблено, тип `s` у `default` — `never`. Забутий варіант лишає там справжній тип, і виклик не компілюється. А під час виконання функція ще й кине виняток для даних, які порушили правила.

## Дискримінанти, що не є рядками

Підходить будь-який літеральний тип: `true`/`false`, числа, навіть `undefined`:

```ts
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function show(r: Result<number>) {
  if (r.ok) console.log(r.value);
  else console.error(r.error);
}
```

## Деструктуризація зберігає зв'язок

Починаючи з TypeScript 4.6 деструктуровані дискримінанти теж звужують тип:

```ts
function handle({ kind, ...rest }: Shape) { /* checking kind narrows rest */ }
```
