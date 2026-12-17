## Кортежі — це масиви з типом для кожної позиції

Тип кортежу фіксує довжину й тип кожного елемента:

```ts
type Point = [number, number];
type Entry = [key: string, value: number];       // labels: for readers and hints only
type Row = [id: string, qty: number, note?: string]; // an optional element at the end

const row: Row = ["A-1", 3];
row.length; // 2 | 3
```

Мітки не змінюють перевірку типів, але з'являються в підказках редактора та в списках параметрів, побудованих із кортежів, тож `(key: string, value: number) => void` читається краще, ніж `(args_0: string, args_1: number) => void`.

У `readonly`-кортеж не можна робити `push` або переприсвоювати окремі елементи. Такі кортежі дає `as const`:

```ts
const origin = [0, 0] as const;  // readonly [0, 0]
```

## Rest-елементи

Rest-елемент означає «скільки завгодно таких» і може стояти будь-де, не лише в кінці:

```ts
type Command = [name: string, ...args: string[]];
type WithCallback = [...args: unknown[], callback: (err: Error | null) => void];
```

## Варіативні кортежні типи

Rest-елемент може бути й **узагальненим** кортежем. Це дає змогу типам склеювати та розбирати кортежі:

```ts
type Concat<A extends unknown[], B extends unknown[]> = [...A, ...B];
type C = Concat<[string], [number, boolean]>; // [string, number, boolean]

function prepend<H, T extends unknown[]>(head: H, items: T): [H, ...T] {
  return [head, ...items];
}
const r = prepend("A-1", [25, true] as [number, boolean]); // [string, number, boolean]
```

Разом з `infer` кортежі можна розбирати на частини:

```ts
type Head<T extends unknown[]> = T extends [infer H, ...unknown[]] ? H : never;
type Tail<T extends unknown[]> = T extends [unknown, ...infer R] ? R : [];
type Last<T extends unknown[]> = T extends [...unknown[], infer L] ? L : never;

type H = Head<[1, 2, 3]>; // 1
type R = Tail<[1, 2, 3]>; // [2, 3]
```

## Кортежі та параметри функцій

Список параметрів функції *і є* типом кортежу. `Parameters<F>` дає цей кортеж, а rest-параметр, типізований кортежем, дає функцію назад. Так типізовані обгортки зберігають точну сигнатуру того, що обгортають:

```ts
function withLogging<A extends unknown[], R>(fn: (...args: A) => R) {
  return (...args: A): R => {
    console.log("call", args);
    return fn(...args);
  };
}

const add = (a: number, b: number) => a + b;
const loggedAdd = withLogging(add); // (a: number, b: number) => number
```

Той самий прийом типізує помічники на кшталт `bind`, емітери подій (назва події відповідає кортежу аргументів) і `Promise.all`, який повертає кортеж, коли ви передаєте кортеж.

## Коли брати кортеж

Кортежі пасують коротким позиційним даним: парі `[value, setValue]`, яку повертає хук, рядку CSV, аргументам події. Щойно в кортежі понад три елементи або позиції неочевидні, об'єкт з іменованими властивостями легше читати й розширювати.
