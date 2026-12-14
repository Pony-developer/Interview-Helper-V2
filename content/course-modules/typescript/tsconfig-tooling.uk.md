## Розумний tsconfig для нового проєкту

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

## Що вмикає strict

| Прапорець | Що ловить |
| --- | --- |
| `strictNullChecks` | використання значення, що може бути `null` чи `undefined` |
| `noImplicitAny` | параметри й змінні, які тихо стали `any` |
| `strictFunctionTypes` | передавання колбека з несумісними типами параметрів |
| `strictPropertyInitialization` | поля класу, яким ніколи не присвоїли значення |
| `strictBindCallApply` | хибні аргументи для `bind`, `call`, `apply` |
| `useUnknownInCatchVariables` | роботу зі спійманим значенням як з `Error` без перевірки |
| `alwaysStrict` | додає `"use strict"` |

## Прапорці, які варто додати

- `noUncheckedIndexedAccess`: `arr[0]` і `record[key]` мають тип `T | undefined`. Ловить класичну помилку «порожнього масиву» ціною кількох додаткових перевірок.
- `exactOptionalPropertyTypes`: `{ phone?: string }` не приймає явного `phone: undefined`. Важливо, коли «відсутнє» і «встановлене в undefined» означають різне (PATCH-запит).
- `noImplicitOverride`: `override` стає обов'язковим.
- `noFallthroughCasesInSwitch`: `case` без `break` чи `return` — помилка.

## Налаштування для швидких інструментів збирання

esbuild, SWC, Babel і Node компілюють **по одному файлу**, не дивлячись на інші. Вони не можуть знати, чи імпортоване ім'я — тип. Ці прапорці тримають ваш код сумісним:

- `isolatedModules`: забороняє конструкції, для компіляції яких потрібні інші файли (реекспорт типу без `type`, `const enum` між файлами);
- `verbatimModuleSyntax`: імпорти лише типів мусять містити `type`, усе інше лишається як написано;
- `erasableSyntaxOnly` (TypeScript 5.8+): забороняє синтаксис, що генерує код (enum, простори імен, параметри-властивості), тож просте вирізання типів працює.

## Набір інструментів

| Робота | Звичайний інструмент |
| --- | --- |
| Перевірка типів | `tsc --noEmit` (або `tsc -b` для project references) |
| Збирання | Vite, esbuild, Next.js, webpack із `ts-loader` |
| Запуск скриптів | `tsx` або власне вирізання типів у Node |
| Лінтинг | ESLint із **typescript-eslint** |
| Форматування | Prettier |
| Тести | Vitest або Jest із ts-jest |

Збирачі не перевіряють типи, тож CI потрібен окремий крок `tsc --noEmit`, інакше помилка типів потрапить у реліз. Редактор безперервно запускає ту саму перевірку через TypeScript language service.

## Важливі правила typescript-eslint

- `no-floating-promises`: проміс без `await`;
- `no-misused-promises`: async-функція там, де очікують синхронний колбек (обробник подій, що ховає помилки);
- `no-explicit-any`, `no-unsafe-*`: де `any` просочується у ваш код;
- `switch-exhaustiveness-check`: пропущений `case` для об'єднання.

## Перехід проєкту з JavaScript

1. Додайте `tsconfig.json` з `allowJs: true` і `checkJs: false`.
2. Перейменовуйте файли на `.ts` по одному, починаючи з «листків» (утиліт без імпортів).
3. Для кількох місць, які виправите пізніше, ставте `// @ts-expect-error` з коментарем; на відміну від `@ts-ignore` він дасть помилку, щойно проблему буде усунено.
4. Увімкніть `strict` якомога раніше, навіть якщо доведеться тимчасово розбирати список помилок.
