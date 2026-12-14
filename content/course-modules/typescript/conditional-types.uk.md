## Типи з if/else

**Умовний тип** обирає між двома типами:

```ts
type IsString<T> = T extends string ? true : false;

type A = IsString<"hi">;  // true
type B = IsString<42>;    // false
```

`T extends U ? X : Y` читається так: «якщо `T` можна присвоїти `U`, то `X`, інакше `Y`». Його обчислює компілятор; нічого не виконується.

## Розподіл по об'єднаннях

Коли `T` — це «голий» параметр типу, а ви передаєте об'єднання, умову застосовують до **кожного члена**, а результати об'єднують:

```ts
type ToArray<T> = T extends unknown ? T[] : never;
type R = ToArray<string | number>; // string[] | number[]
```

Саме так працює `Exclude`:

```ts
type MyExclude<T, U> = T extends U ? never : T;
type S = MyExclude<"a" | "b" | "c", "a">; // "b" | "c": 'never' disappears from a union
```

Щоб вимкнути розподіл, загорніть обидві сторони у квадратні дужки: `[T] extends [unknown] ? T[] : never` дає `(string | number)[]`.

## infer: як витягти тип

Усередині частини `extends` запис `infer X` оголошує змінну типу й захоплює те, що стоїть на цій позиції:

```ts
type ElementOf<T> = T extends readonly (infer E)[] ? E : never;
type N = ElementOf<number[]>;          // number

type Unwrap<T> = T extends Promise<infer V> ? Unwrap<V> : T;
type U = Unwrap<Promise<Promise<string>>>; // string: conditional types can recurse

type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;
```

`ReturnType`, `Parameters`, `Awaited` і `InstanceType` побудовано саме так.

## infer із шаблонними літералами

```ts
type RouteParam<S extends string> = S extends `${string}:${infer P}/${infer Rest}`
  ? P | RouteParam<Rest>
  : S extends `${string}:${infer P}`
    ? P
    : never;

type P = RouteParam<"/accounts/:accountId/contacts/:contactId">; // "accountId" | "contactId"
```

Бібліотеки маршрутизації так типізують об'єкт `params` маршруту.

## Практичні поради

- Умовні типи найкорисніші в коді **бібліотек**: завдяки їм тип результату йде за аргументами.
- У коді застосунку об'єднання, перевантаження чи обмеження узагальнення зазвичай зрозуміліші.
- Коли тип ускладнюється, перевірте його. Поширений прийом — помічник «expect», який не компілюється, коли два типи різні:

```ts
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
const check: Equal<RouteParam<"/a/:id">, "id"> = true; // compile error if the type is wrong
```
