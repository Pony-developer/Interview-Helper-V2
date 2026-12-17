## Символи як ключі

Символ — унікальне значення, яке може бути ключем властивості й ніколи не перетинається з рядковим ключем. Коли ви оголошуєте символ через `const`, TypeScript дає йому власний тип `unique symbol`, тож його можна використовувати в типах об'єктів:

```ts
const internalId = Symbol("internalId"); // typeof internalId: unique symbol

type Tracked = { name: string; [internalId]: number };

const c: Tracked = { name: "Ann", [internalId]: 42 };
c[internalId]; // number
Object.keys(c); // ["name"]: symbols are skipped by keys, JSON and for...in
```

Тому символи зручні для метаданих, які не мають потрапити в серіалізовані дані. `Symbol("x")` щоразу створює новий символ; `Symbol.for("x")` повертає той самий із глобального реєстру.

## Загальновідомі символи

Мова шукає деякі символи на ваших об'єктах, щоб налаштувати поведінку:

| Символ | Хто використовує |
| --- | --- |
| `Symbol.iterator` | `for...of`, розгортання, `Array.from` |
| `Symbol.asyncIterator` | `for await` |
| `Symbol.toPrimitive` | перетворення на число чи рядок |
| `Symbol.toStringTag` | `Object.prototype.toString` (`[object Money]`) |
| `Symbol.dispose`, `Symbol.asyncDispose` | `using`, `await using` |

```ts
class Range implements Iterable<number> {
  constructor(private from: number, private to: number) {}
  *[Symbol.iterator]() {
    for (let i = this.from; i <= this.to; i++) yield i;
  }
}
[...new Range(1, 3)]; // [1, 2, 3]
```

## Явне керування ресурсами: using

З'єднання, дескриптори файлів, блокування, підписки й таймери потребують прибирання, а про `try/finally` легко забути. TypeScript 5.2 підтримує оголошення `using`: коли охопний блок завершується, хоч би як він завершився, середовище викликає `[Symbol.dispose]()` значення:

```ts
class Connection implements Disposable {
  constructor(readonly url: string) { console.log("open", url); }
  query(sql: string) { /* ... */ }
  [Symbol.dispose]() { console.log("close", this.url); }
}

function report() {
  using conn = new Connection("db://crm");
  conn.query("select ...");
  if (Math.random() > 0.5) throw new Error("failed");
  return "done";
} // "close db://crm" is printed on return AND on throw
```

Кілька оголошень `using` в одному блоці звільняються у **зворотному** порядку, як вкладені `try/finally`. Для асинхронного прибирання реалізуйте `AsyncDisposable` (`[Symbol.asyncDispose](): Promise<void>`) і пишіть `await using`.

`DisposableStack` і `AsyncDisposableStack` збирають прибирання для того, що не є вашими об'єктами:

```ts
using stack = new DisposableStack();
const timer = setInterval(poll, 1000);
stack.defer(() => clearInterval(timer));
const off = bus.on("saved", refresh);
stack.defer(off);
```

## Налаштування

`using` компілюється з `target` нижче за `ESNext` (TypeScript додає невеликий помічник), але потрібні типи та символ під час виконання:

- додайте `"esnext.disposable"` (або `"ESNext"`) до `lib`;
- середовище виконання має мати `Symbol.dispose`: свіжі Node.js і браузери на основі Chromium його мають; деінде підключіть поліфіл на кшталт `core-js` або визначте символ раніше, ніж його використає будь-який клас.

Бібліотеки починають повертати disposable-об'єкти (клієнти баз даних, тестові підробки, блокування); а навіть там, де ні, невеликий клас-обгортка з `[Symbol.dispose]` перетворює «не забудь закрити» на те, що гарантує сама мова.
