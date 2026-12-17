## Ідея

Тип — це обіцянка про те, які значення можуть існувати. Що більше неможливих комбінацій він відкидає, то менше перевірок `if`, захисних значень за замовчуванням і помилок «такого не мало статися». Гасло звучить так: *зробіть неможливі стани невиразними* (make illegal states unrepresentable).

## Замініть прапорці об'єднанням

Форма, що росла по одному прапорцю:

```ts
type Upload = {
  uploading: boolean;
  progress?: number;
  fileUrl?: string;
  error?: string;
};
```

Ніщо не забороняє `{ uploading: false, fileUrl: "...", error: "..." }`, і кожен читач мусить угадувати, які комбінації справжні. Натомість перелічіть стани:

```ts
type Upload =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "done"; fileUrl: string }
  | { status: "failed"; error: string };

function label(u: Upload): string {
  switch (u.status) {
    case "idle": return "Choose a file";
    case "uploading": return `${u.progress}%`;     // progress exists only here
    case "done": return u.fileUrl;
    case "failed": return `Error: ${u.error}`;
  }
}
```

Кожен стан несе саме ті дані, які в ньому мають сенс, а вичерпний `switch` ламає збірку, щойно хтось додасть п'ятий стан.

## Типізовані переходи

Та сама ідея охоплює й *переходи* між станами. Мапа зі стану в дозволені наступні стани, перевірена через `satisfies`, документує процес і дає компілятору перевірити кожен перехід:

```ts
type Status = "draft" | "submitted" | "approved" | "rejected";

const transitions = {
  draft: ["submitted"],
  submitted: ["approved", "rejected"],
  approved: [],
  rejected: ["draft"],
} as const satisfies Record<Status, readonly Status[]>;

type Next<S extends Status> = (typeof transitions)[S][number];

function move<S extends Status>(from: S, to: Next<S>) { /* ... */ }
move("draft", "submitted");  // ok
move("draft", "approved");   // error
```

`satisfies` перевіряє, що кожен статус перелічено і кожна ціль — справжній статус, а `as const` зберігає точні списки для `Next<S>`.

## Брендовані примітиви

`string` нічого не каже про те, *який* це рядок. Коли змішати два ID — помилка, позначте їх брендом:

```ts
type AccountId = string & { readonly __brand: "AccountId" };
type ContactId = string & { readonly __brand: "ContactId" };

declare function loadContact(id: ContactId): Promise<Contact>;
loadContact(accountId); // error: AccountId is not ContactId
```

Створюйте брендовані значення лише в одному місці (у парсері чи фабриці, що перевіряє), тоді бренд означає «перевірено».

## Будівельники, що пам'ятають кроки

Узагальнений параметр може пам'ятати, які кроки вже відбулися, тож виклик, що впав би під час виконання, не компілюється:

```ts
class QueryBuilder<HasTable extends boolean = false> {
  declare private readonly hasTable: HasTable; // type only: makes <false> and <true> differ
  private parts: string[] = [];
  from(table: string): QueryBuilder<true> {
    this.parts.push(`from ${table}`);
    return this as unknown as QueryBuilder<true>;
  }
  build(this: QueryBuilder<true>): string {
    return this.parts.join(" ");
  }
}

new QueryBuilder().build();               // error: 'this' needs QueryBuilder<true>
new QueryBuilder().from("account").build(); // ok
```

## Не перестарайтеся

Кожен із цих прийомів коштує читабельності. Використовуйте їх там, де помилка ймовірна й дорога: гроші, дозволи, стани процесу, ID, що перетинають межі сервісів. Для локального помічника звичайного `string` і модульного тесту досить. І пам'ятайте, що типи захищають лише код, який скомпілював TypeScript: дані з API, форми чи `localStorage` усе одно треба перевіряти на межі.
