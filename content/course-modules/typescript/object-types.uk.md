## Два способи назвати тип об'єкта

```ts
type Point = { x: number; y: number };

interface User {
  id: number;
  name: string;
  email?: string;           // optional
  readonly createdAt: Date; // can't be reassigned
  greet(): string;          // method
}
```

Для об'єктів вони майже взаємозамінні. Відмінності:

| | `interface` | `type` |
| --- | --- | --- |
| Об'єкти й класи, які їх реалізують | так | так |
| Об'єднання, кортежі, примітиви, відображені типи | ні | так |
| Розширення | `extends` | `&` (перетин) |
| Повторне оголошення | зливає оголошення | помилка |

Поширене командне правило: `interface` для форм об'єктів, які інші можуть розширювати, `type` для всього іншого. Оберіть один стиль і дотримуйтеся його.

## Злиття оголошень

Два інтерфейси з однаковою назвою стають одним. Бібліотеки користуються цим, щоб ви могли додавати поля:

```ts
interface Window {
  appVersion: string;
}
window.appVersion = "1.4.0"; // now known on the global Window
```

## Необов'язкові та readonly-властивості

`email?: string` означає, що властивості може не бути; читання дає `string | undefined`. `readonly` забороняє присвоювати властивість, але діє **поверхнево**:

```ts
const order: { readonly items: string[] } = { items: [] };
order.items = [];        // error
order.items.push("tea"); // allowed: the array itself is mutable
```

Пишіть `readonly string[]` (або `ReadonlyArray<string>`), коли не можна змінювати й сам масив.

## Індексні сигнатури

Коли ключі заздалегідь невідомі:

```ts
interface Scores {
  [player: string]: number;
}
const scores: Scores = { ann: 10, bob: 7 };
scores["eve"] = 3;
const x = scores["nobody"]; // type number, value undefined!
```

За замовчуванням компілятор вірить, що кожен ключ існує. Увімкніть `noUncheckedIndexedAccess`, щоб такі читання мали тип `number | undefined`. `Record<string, number>` — той самий тип, записаний службовим типом.

Фіксовані властивості можуть стояти поруч з індексною сигнатурою, якщо їхні типи їй відповідають:

```ts
interface Dictionary {
  [word: string]: string;
  language: string; // fine: a string
}
```

## Перевірка зайвих властивостей

Об'єктний **літерал**, який одразу присвоюють типу, не може мати невідомих властивостей:

```ts
type Options = { color?: string; width?: number };
const o: Options = { colour: "red" }; // error: did you mean 'color'?
```

Так ловляться одруківки. Перевірка діє лише для «свіжих» літералів; змінна із зайвими полями підходить (див. наступну лекцію).
