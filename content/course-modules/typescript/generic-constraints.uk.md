## Обмеження через extends

Усередині узагальненої функції `T` може бути будь-чим, тож жодним його членом скористатися не можна. **Обмеження** каже, що `T` повинен мати щонайменше:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

longest("tea", "coffee");    // string
longest([1, 2], [1, 2, 3]);  // number[]
longest(10, 20);             // error: number has no 'length'
```

Результат — усе ще `T`, саме той тип, який передали, а не просто `{ length: number }`.

## keyof

`keyof T` — це об'єднання ключів `T`:

```ts
type User = { id: number; name: string; email: string };
type UserKey = keyof User; // "id" | "name" | "email"
```

Разом з обмеженням він дає безпечний доступ до властивостей:

```ts
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user: User = { id: 1, name: "Ann", email: "ann@contoso.com" };
getProp(user, "name");   // string
getProp(user, "id");     // number
getProp(user, "phone");  // error: '"phone"' is not assignable to 'keyof User'
```

`T[K]` — це **індексований тип доступу**: тип властивості `K` у `T`.

## Сортування за будь-яким ключем

```ts
function sortBy<T, K extends keyof T>(items: readonly T[], key: K): T[] {
  return [...items].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
}
sortBy(users, "name");
```

## Параметри типу за замовчуванням

```ts
type Paged<T = unknown> = { items: T[]; total: number };

const anything: Paged = { items: [], total: 0 };          // T = unknown
const users: Paged<User> = { items: [], total: 0 };
```

## Обмеження в класах

```ts
interface HasId { id: string }

class Store<T extends HasId> {
  #byId = new Map<string, T>();
  add(item: T) {
    this.#byId.set(item.id, item); // allowed: T has id
  }
}
```

## const-параметри типу

Починаючи з TypeScript 5.0 `const T` виводить найвужчий тип, ніби викликач написав `as const`:

```ts
function routes<const T extends readonly string[]>(paths: T): T {
  return paths;
}
const r = routes(["/home", "/about"]); // readonly ["/home", "/about"], not string[]
```

## Як читати узагальнені сигнатури

Типи бібліотек можуть лякати. Читайте їх зліва направо: «для будь-якого `T`, що має `id`, і будь-якого `K`, що є ключем `T`, функція приймає … і повертає …». Кожна частина каже, як пов'язані типи.
