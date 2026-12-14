## Числові enum

```ts
enum Direction {
  Up,      // 0
  Down,    // 1
  Left,    // 2
  Right,   // 3
}

enum HttpStatus {
  Ok = 200,
  NotFound = 404,
  ServerError = 500,
}

let d: Direction = Direction.Up;
```

Члени без значення рахуються від попереднього. На відміну від більшої частини TypeScript, enum **не стирається**: він компілюється в справжній об'єкт.

```js
var Direction;
(function (Direction) {
  Direction[Direction["Up"] = 0] = "Up";
  // ...
})(Direction || (Direction = {}));
```

Цей рядок будує **зворотне відображення**: `Direction.Up` дорівнює `0`, а `Direction[0]` — `"Up"`. Зручно для журналів, але `Object.keys(Direction)` повертає й числа: `["0", "1", "2", "3", "Up", "Down", "Left", "Right"]`.

Пастка: числовий enum приймає будь-яке значення типу `number`. Починаючи з TypeScript 5.0 літерал, що не є членом, відхиляється (`let d: Direction = 42` — помилка), але `const n: number = 42; const d: Direction = n;` усе одно компілюється.

## Рядкові enum

```ts
enum Status {
  Draft = "draft",
  Active = "active",
  Closed = "closed",
}
```

Рядкові enum не мають зворотного відображення, їхні значення зрозумілі в журналах і JSON, і приймаються лише члени: звичайний рядок `"draft"` **не є** `Status`, треба писати `Status.Draft`.

## const enum

`const enum` підставляється під час компіляції й не лишає по собі об'єкта:

```ts
const enum Color { Red, Green }
const c = Color.Green; // compiles to: const c = 1
```

Вони ламаються в інструментах, що компілюють по одному файлу (Babel, esbuild, `isolatedModules`), тож більшість проєктів їх уникає.

## Альтернативи

Багато команд не використовують enum узагалі. Об'єднання літералів дає ту саму безпеку без жодного коду під час виконання:

```ts
type Status = "draft" | "active" | "closed";
```

Коли значення потрібні ще й під час виконання, використовуйте об'єкт `as const`:

```ts
const Status = {
  Draft: "draft",
  Active: "active",
  Closed: "closed",
} as const;
type Status = (typeof Status)[keyof typeof Status]; // "draft" | "active" | "closed"

function close(s: Status) { /* ... */ }
close(Status.Closed);   // ok
close("closed");        // also ok: it's just a string literal
```

| | `enum` | об'єднання літералів | об'єкт `as const` |
| --- | --- | --- | --- |
| Об'єкт під час виконання | так | ні | так |
| Приймає звичайний рядок | ні (рядковий enum) | так | так |
| Працює з вирізанням типів | ні | так | так |
| Перебір значень | незручний для числових | ні | `Object.values` |

## Коли enum доречні

Enum часто трапляються в старших кодових базах, у проєктах на Angular і в згенерованому коді (наприклад, набори варіантів, згенеровані з метаданих Dataverse). Читайте їх без страху; у новому коді віддавайте перевагу об'єднанням чи об'єктам `as const`, якщо стиль команди не каже інакше.
