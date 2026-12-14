Тип-об'єднання `A | B` дозволяє значенню бути одним із кількох варіантів. Перш ніж використати те, що є лише в `A`, його треба **звузити**: написати перевірку, яку розуміє компілятор. Усередині перевіреної гілки тип стає вужчим.

## typeof

```ts
function pad(value: string | number) {
  if (typeof value === "number") {
    return value.toFixed(2);     // number here
  }
  return value.padStart(8);      // string here: the number case has returned
}
```

`typeof` дає `"string"`, `"number"`, `"bigint"`, `"boolean"`, `"symbol"`, `"undefined"`, `"function"` і `"object"`. Пам'ятайте, що `typeof null === "object"`.

## Істинність і рівність

```ts
function greet(name: string | null | undefined) {
  if (!name) return "Hello, guest";   // careful: "" is falsy too
  return `Hello, ${name}`;            // string
}

function same(a: string | number, b: string | boolean) {
  if (a === b) {
    a.toUpperCase();                   // both must be string
  }
}

if (value != null) { /* removes both null and undefined */ }
```

## in та instanceof

```ts
type Fish = { swim(): void };
type Bird = { fly(): void };

function move(pet: Fish | Bird) {
  if ("swim" in pet) pet.swim();       // Fish
  else pet.fly();                      // Bird
}

function message(e: Error | string) {
  return e instanceof Error ? e.message : e;
}
```

`instanceof` працює лише з класами: під час виконання немає інтерфейсу, з яким можна порівняти.

## Предикати типів

Перевірку, яку ви повторюєте, загорніть у функцію з типом результату `value is T`:

```ts
function isString(value: unknown): value is string {
  return typeof value === "string";
}

const raw: unknown[] = ["a", 1, "b"];
const words = raw.filter(isString); // string[]
```

Компілятор вірить предикату. Якщо перевірка всередині хибна, хибними будуть і типи.

Починаючи з TypeScript 5.5 прості стрілкові функції виводять предикат самі: `raw.filter((x) => typeof x === "string")` уже має тип `string[]`.

## Аналіз потоку керування

Компілятор стежить за `return`, `throw`, `break` і присвоєннями:

```ts
let id: string | number = getId();
id = String(id);   // from here on: string
id.toUpperCase();
```

Звуження губиться, коли компілятор не може бути певним, що значення не змінилося, наприклад у колбеку, який виконається пізніше:

```ts
let user: User | null = load();
if (user) {
  setTimeout(() => user.name); // error: user is reassigned below, so it may be null when the callback runs
}
user = null;
```

Починаючи з TypeScript 5.4 звуження зберігається в колбеках, створених після останнього присвоєння, тож ця помилка з'являється лише тоді, коли змінна змінюється пізніше. Скопіюйте значення в `const`, щоб звуження збереглося за будь-яких умов.
