| Рік | Головне |
| --- | --- |
| 2021 | `replaceAll`, `Promise.any`, `??=` `\|\|=` `&&=`, `1_000_000`, `WeakRef` |
| 2022 | поля класів і `#private`, блоки `static {}`, `await` на верхньому рівні, `at()`, `Object.hasOwn`, `error.cause` |
| 2023 | `toSorted`, `toReversed`, `toSpliced`, `with`, `findLast` |
| 2024 | `Object.groupBy`, `Map.groupBy`, `Promise.withResolvers`, прапорець `v` у регулярних виразах |
| 2025 | методи ітераторів, методи `Set` (`union`, `intersection`…), `Promise.try`, `RegExp.escape`, імпорт JSON |

## Найкорисніше

```js
const last = [1, 2, 3].at(-1);                       // 3
const settings = { lang: null };
settings.lang ??= "uk";                              // set only if missing
const byFirst = Object.groupBy(["ann", "bob", "alex"], (s) => s[0]);
console.log(last, settings.lang, byFirst.a);         // 3 uk [ 'ann', 'alex' ]

const sorted = [3, 1, 2].toSorted((a, b) => a - b);  // a copy
console.log(Object.hasOwn({ x: 1 }, "x"), sorted);   // true [ 1, 2, 3 ]
```

## Promise.withResolvers

Виносить `resolve` і `reject` назовні, без вкладеної функції:

```js
function withResolvers() {           // this is how it works inside
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}
```

Корисно, коли одна подія завершує очікування, почате деінде: діалог закрито, повідомлення надійшло.

## На підході

- **Temporal**: заміна `Date` з часовими поясами, незмінна.
- **Явне керування ресурсами**: `using file = open()` сам закриє файл наприкінці блоку (`Symbol.dispose`).
- **Декоратори**: `@logged method() {}` у класах; у TypeScript вони вже є.

Перш ніж уживати нове, перевірте «Baseline» на MDN: *Widely available* означає, що це вже щонайменше 30 місяців працює в усіх актуальних браузерах.
