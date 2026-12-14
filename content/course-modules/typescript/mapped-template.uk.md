## Відображені типи

Відображений тип будує тип об'єкта, проходячи по об'єднанню ключів:

```ts
type Flags<T> = { [K in keyof T]: boolean };

type Contact = { name: string; email: string };
type ContactFlags = Flags<Contact>; // { name: boolean; email: boolean }
```

Читайте `[K in keyof T]` як «для кожного ключа `K` типу `T`». Тип значення може використовувати `K`: `T[K]` зберігає власний тип кожної властивості.

Більшість службових типів — це відображені типи, які ви могли б написати самі:

```ts
type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyRecord<K extends PropertyKey, V> = { [P in K]: V };
```

## Модифікатори

Додавайте або знімайте `?` і `readonly` через `+` і `-`:

```ts
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Complete<T> = { [K in keyof T]-?: T[K] };   // the built-in Required<T>
```

## Перейменування ключів через as

Починаючи з TypeScript 4.1 `as` перейменовує або відфільтровує ключі:

```ts
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};
type ContactGetters = Getters<Contact>;
// { getName: () => string; getEmail: () => string }

type OnlyStrings<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K];  // 'never' drops the key
};
```

`string & K` потрібен, бо ключі можуть бути ще й числами чи символами, а `Capitalize` приймає лише рядки.

## Шаблонні літеральні типи

Шаблонні рядки працюють і для типів:

```ts
type Locale = "en" | "uk";
type Page = "home" | "about";
type Route = `/${Locale}/${Page}`;
// "/en/home" | "/en/about" | "/uk/home" | "/uk/about"
```

Об'єднання в заповнювачі дає всі комбінації. Вбудовані помічники змінюють регістр: `Uppercase`, `Lowercase`, `Capitalize`, `Uncapitalize`.

Шаблони можуть описувати й відкриті множини рядків:

```ts
type CssSize = `${number}px` | `${number}rem`;
const a: CssSize = "12px";  // ok
const b: CssSize = "12pt";  // error

type EventHandlers = `on${Capitalize<"click" | "focus">}`; // "onClick" | "onFocus"
```

## Де ви їх зустрінете

Складні відображені типи в коді застосунку ви писатимете рідко, але **читатимете** їх у типах бібліотек: пропси React, бібліотеки форм, ORM та API-клієнти. Знання синтаксису перетворює страшне повідомлення про помилку на щось, у чому можна розібратися. У власному коді віддавайте перевагу вбудованим службовим типам (наступний модуль), а свої тримайте короткими й з іменами.
