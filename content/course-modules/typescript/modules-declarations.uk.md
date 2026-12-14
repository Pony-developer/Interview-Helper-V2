## ES-модулі

TypeScript використовує стандартні модулі JavaScript. Будь-який файл з `import` чи `export` на верхньому рівні — це модуль із власною областю видимості:

```ts
// money.ts
export type Currency = "UAH" | "USD";
export function format(amount: number, currency: Currency) { /* ... */ }
export default class Wallet { /* ... */ }

// app.ts
import Wallet, { format, type Currency } from "./money";
```

Файл **без** імпортів і експортів — це глобальний скрипт: його оголошення просочуються в кожен інший файл. Додайте `export {}`, щоб перетворити його на модуль.

## Імпорт та експорт лише типів

```ts
import type { Contact } from "./contact";        // whole import erased
import { createContact, type Contact } from "./contact"; // only Contact erased
export type { Contact };
```

`import type` гарантує, що під час виконання для нього нічого не завантажиться. З `verbatimModuleSyntax` (рекомендовано для нових проєктів) TypeScript вимагає `type` для імпортів лише типів, тож будь-який інструмент може їх вирізати, не знаючи типів.

## Пошук модулів

`"moduleResolution"` каже компілятору, як знайти `"./money"` чи `"lodash"`:

| Значення | Для чого |
| --- | --- |
| `"bundler"` | застосунки, які збирають Vite, webpack, Next.js, esbuild |
| `"nodenext"` | код, який Node запускає напряму; потребує розширень файлів у відносних імпортах (`"./money.js"`) |

## Файли оголошень

Файл `.d.ts` містить лише типи, без реалізації. Він описує JavaScript, що існує деінде.

```ts
// legacy-chart.d.ts
declare function drawChart(el: HTMLElement, data: number[]): void;
declare const CHART_VERSION: string;
```

`tsc --declaration` записує файли `.d.ts` для вашої власної бібліотеки, тож її користувачі отримують типи, запускаючи ваш скомпільований JavaScript.

## Звідки беруться типи для пакетів

1. Пакет постачає власні типи (`"types"` у його package.json). Нічого встановлювати не треба.
2. Спільнота пише їх у **DefinitelyTyped**: встановіть `@types/<package>` як залежність для розробки, наприклад `npm i -D @types/xrm` для клієнтського API Dynamics 365.
3. Ні того, ні іншого: напишіть невелике оголошення самі:

```ts
// types/untyped-lib.d.ts
declare module "untyped-lib" {
  export function slugify(text: string): string;
}
```

## Доповнення наявних типів

Інтерфейси зливаються, тож можна додавати до типів, які вам не належать:

```ts
// Add a property to the global Window
declare global {
  interface Window {
    appConfig: { apiUrl: string };
  }
}
export {};

// Add a field to a library's interface
declare module "express-serve-static-core" {
  interface Request {
    user?: { id: string };
  }
}
```

## Простори імен

`namespace Contoso.Sales { … }` — це домодульний спосіб групувати код, і ви побачите його в старших веб-ресурсах Dynamics 365. У новому коді використовуйте модулі, а один файл, потрібний платформі, хай створює збирач (див. модуль про Dynamics 365).
