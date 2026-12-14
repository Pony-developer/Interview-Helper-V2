Інтерв'юери люблять невеликі фрагменти коду, де очевидна відповідь хибна. Ось звичні з них, разом із причиною кожного.

## 1. Перевірка зайвих властивостей лише для свіжих літералів

```ts
type Point = { x: number };
const p1: Point = { x: 1, y: 2 };      // error: 'y' does not exist in type 'Point'
const tmp = { x: 1, y: 2 };
const p2: Point = tmp;                 // fine: structural typing, extra fields allowed
```

Перевірка літерала ловить одруківки, а змінна — це просто «щось, що має щонайменше `x`».

## 2. Масиви коваріантні, і це ненадійно

```ts
class Animal { name = "" }
class Dog extends Animal { bark() {} }
class Cat extends Animal { meow() {} }

const dogs: Dog[] = [];
const animals: Animal[] = dogs;  // allowed
animals.push(new Cat());         // allowed
dogs[0].bark();                  // crashes at run time
```

Тут TypeScript міняє надійність на зручність. `readonly Dog[]` усуває проблему: у readonly-масив не можна нічого додати.

## 3. Методи біваріантні

```ts
interface Handlers {
  onProperty: (e: MouseEvent) => void;   // checked strictly
  onMethod(e: MouseEvent): void;         // checked loosely (bivariant)
}
const h: Handlers = {
  onProperty: (e: Event) => {},   // ok: a handler for any Event can take a MouseEvent
  onMethod(e: PointerEvent) {},   // also ok, even though not every MouseEvent is a PointerEvent
};
```

`strictFunctionTypes` діє лише на властивості з функціональним типом. У власних інтерфейсах, де це важливо, віддавайте перевагу синтаксису властивості.

## 4. Object.keys повертає string[]

```ts
const user = { id: 1, name: "Ann" };
for (const key of Object.keys(user)) {
  user[key];   // error: 'string' can't be used to index
}
```

Через структурну типізацію об'єкт може мати більше ключів, ніж каже його тип, тож `keyof typeof user` був би неправдою. Приводьте тип свідомо (`as (keyof typeof user)[]`) або використовуйте `Object.entries`.

## 5. Readonly поверхневий, а `const` — не readonly

```ts
const settings = { theme: "dark" };
settings.theme = "light";               // allowed: const protects the variable, not the object
const frozen: Readonly<{ tags: string[] }> = { tags: [] };
frozen.tags.push("x");                  // allowed: Readonly is one level deep
```

## 6. Доступ за індексом без noUncheckedIndexedAccess

```ts
const names: string[] = [];
const first = names[0];      // string, really undefined
first.toUpperCase();         // compiles, crashes
```

## 7. Необов'язкове проти undefined

```ts
type A = { phone?: string };           // may be missing
type B = { phone: string | undefined }; // must be present, may be undefined
const b: B = {};                        // error: 'phone' is missing
```

## 8. Звуження губиться в колбеках

```ts
function show(user: { name: string } | null) {
  if (!user) return;
  setTimeout(() => console.log(user.name)); // ok: 'user' is a parameter never reassigned
}
let current: { name: string } | null = load();
if (current) setTimeout(() => current.name); // error: 'current' is reassigned below
current = null;
```

Починаючи з TypeScript 5.4 замикання зберігає звуження, якщо його створено після останнього присвоєння змінної; до 5.4 обидва приклади були помилками.

## 9. {} приймає майже все

```ts
const a: {} = 42;        // ok
const b: {} = "text";    // ok
const c: {} = null;      // error
```

Для «будь-чого не примітивного» використовуйте `object`, а для «звичайного об'єкта» — `Record<string, unknown>`.

## 10. Enum приймають інші числа

```ts
enum Level { Low, High }
const n: number = 7;
const l: Level = n; // compiles
```

## Як відповідати

Скажіть, що робить компілятор, далі — **чому** (структурна типізація, надійність в обмін на зручність, стирання типів), а потім — як цього уникнути (`readonly`, прапорець, type guard). Саме остання частина показує досвід.
