## Примітивні типи

```ts
let title: string = "Report";
let count: number = 3;          // integers and floats alike
let done: boolean = false;
let big: bigint = 10n;
let key: symbol = Symbol("id");
let nothing: null = null;
let missing: undefined = undefined;
```

Пишіть типи з малої літери. `String`, `Number` і `Boolean` — це об'єкти-обгортки, а не ті типи, які вам потрібні.

## Виведення типів: хай працює компілятор

Типи змінних писати доводиться рідко:

```ts
let total = 0;           // number
const name = "Ann";      // "Ann": a const can never change, so its type is the literal
const prices = [10, 20]; // number[]
const user = { id: 1, name: "Ann" }; // { id: number; name: string }
```

Анотуйте там, де компілятор не може вгадати, або там, де тип — це контракт:

- **параметри функцій**: ніхто не знає, що туди передадуть;
- **порожні колекції**: `const ids: number[] = []`;
- **результати публічних функцій**, щоб зміна всередині тихо не змінила API.

## Масиви та кортежі

```ts
const tags: string[] = ["ts", "js"];
const scores: Array<number> = [1, 2];       // the same thing, generic syntax
const point: [number, number] = [10, 20];   // tuple: fixed length, a type per position
const entry: [key: string, value: number] = ["age", 30]; // labels only document
const list: readonly string[] = tags;        // no push, no assignment by index
```

## Літеральні типи та об'єднання

**Літеральний тип** — це одне конкретне значення. **Об'єднання** `A | B` означає «одне з цих»:

```ts
type Direction = "up" | "down" | "left" | "right";
type Id = number | string;

let move: Direction = "up";
move = "forward"; // error
```

Об'єднання рядкових літералів замінюють більшість enum у коді на TypeScript.

## Типи об'єктів

```ts
type Product = {
  readonly sku: string;  // can't be reassigned
  name: string;
  price: number;
  discount?: number;     // optional: number | undefined
};
```

## Особливі типи

| Тип | Коли використовувати |
| --- | --- |
| `any` | вимикає перевірку для цього значення й усього, до чого воно торкається. Уникайте |
| `unknown` | «якесь значення»: перед використанням його треба звузити. Для неперевірених вхідних даних |
| `void` | функція не повертає нічого корисного |
| `never` | значення неможливе: функція, що завжди кидає виняток, неможлива гілка |

```ts
function parse(json: string): unknown {
  return JSON.parse(json);
}
const data = parse("{}");
data.name;               // error: 'data' is of type 'unknown'
if (typeof data === "object" && data !== null && "name" in data) {
  console.log(data.name); // allowed after the checks
}
```

## null і undefined

Зі `strictNullChecks` змінна типу `string` не може бути `null`. Скажіть про це явно, і компілятор змусить вас обробити цей випадок:

```ts
function find(id: number): string | undefined { /* ... */ }
const name = find(1);
name.length;            // error: 'name' is possibly 'undefined'
name?.length;           // ok: undefined if name is undefined
(name ?? "guest").length;
```
