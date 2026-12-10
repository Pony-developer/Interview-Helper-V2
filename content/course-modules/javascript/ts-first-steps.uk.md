**TypeScript** — це JavaScript плюс анотації типів. Компілятор перевіряє типи, а потім **стирає** їх: у браузері виконується звичайний JavaScript.

```ts
function total(price: number, quantity: number): number {
  return price * quantity;
}
total("100", 2); // error in the editor: a string isn't a number
```

Помилку знайдено, поки ви друкуєте, раніше, ніж хтось відкриє сторінку. Натомість писати доводиться трохи більше.

## Базові типи

```ts
let name: string = "Ann";           // usually unnecessary: the type is inferred
const tags: string[] = ["a", "b"];
const pair: [string, number] = ["age", 30];      // tuple
let id: string | number = 7;                     // union: one or the other
let status: "draft" | "sent" = "draft";          // only these two words

type User = {
  name: string;
  age?: number;             // may be missing
  readonly id: number;      // can't be changed
};
```

Не анотуйте те, що компілятор знає сам. Анотуйте **параметри функцій**, публічні результати й порожні колекції.

## Чотири особливі типи

| Тип | Значення |
| --- | --- |
| `any` | «вимкнути перевірку». Уникайте: він поширюється, як інфекція |
| `unknown` | «ще не знаю»: перед використанням треба перевірити |
| `void` | функція не повертає нічого корисного |
| `never` | такого не буває |

## Типи структурні

TypeScript порівнює **форму**, а не назву. Підійде будь-який об'єкт із потрібними полями:

```ts
type Named = { name: string };
const greet = (x: Named) => `Hi, ${x.name}`;
greet({ name: "Ann", age: 30 } as User); // fine: it has a name
```

## Головне непорозуміння

Під час виконання типів не існує. Дані з мережі, форми чи `JSON.parse` можуть бути будь-якими, хоч би що ви написали:

```ts
const user = (await res.json()) as User; // a promise to the compiler, not a check!
```

На **межах** програми потрібні справжні перевірки: вручну або бібліотекою, як-от Zod. Маленьку таку ви напишете на практиці.

Одразу вмикайте `"strict": true`: без нього зникає половина користі.
