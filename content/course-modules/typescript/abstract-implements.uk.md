## Абстрактні класи

Абстрактний клас — це база, екземпляр якої створити не можна. Він ділиться кодом і лишає деякі члени нащадкам:

```ts
abstract class Report {
  constructor(protected readonly title: string) {}

  abstract rows(): string[];          // no body: subclasses must implement it

  render(): string {                  // shared code calls the abstract part
    return [this.title, ...this.rows()].join("\n");
  }
}

class SalesReport extends Report {
  rows() {
    return ["Q1: 120", "Q2: 140"];
  }
}

new Report("x");                 // error: cannot create an instance of an abstract class
new SalesReport("Sales").render();
```

Це патерн **шаблонний метод**: алгоритм живе в базі, кроки — в нащадках. Сам клас лишається в JavaScript-результаті; стираються лише ключове слово `abstract` і члени без тіла.

## implements

`implements` перевіряє, що клас відповідає інтерфейсу. Під час виконання він нічого не додає:

```ts
interface Plugin {
  readonly name: string;
  execute(input: string): string;
}

class UpperCase implements Plugin {
  readonly name = "upper";
  execute(input: string) {
    return input.toUpperCase();
  }
}
```

Клас може реалізувати кілька інтерфейсів, але успадкувати лише один клас. Інтерфейси описують, **що** вміє об'єкт; абстрактний клас ділиться ще й тим, **як**.

Пам'ятайте: `implements` не передає класу типи з інтерфейсу. Параметрам `execute` все одно потрібні анотації, інакше вони стануть `any`.

## private проти #private

```ts
class Wallet {
  private pin = "1234";   // TypeScript-only: wallet["pin"] still works at run time
  #balance = 0;           // JavaScript private field: truly hidden

  check(pin: string) {
    return pin === this.pin;
  }
}

const w = new Wallet();
(w as any).pin;        // "1234": the compiler can be bypassed
(w as any).#balance;   // syntax error: no way in from outside
```

| | `private x` | `#x` |
| --- | --- | --- |
| Хто перевіряє | лише компілятор | рушій JavaScript |
| Видно в `JSON.stringify`, `Object.keys` | так | ні |
| Доступно через `obj["x"]` | так | ні |
| Обходиться через `as any` | так | ні |

Використовуйте `#`, коли приватність має триматися й під час виконання, наприклад у бібліотеці. Для повсякденного коду застосунку `private` цілком годиться й більше схожий на C#.

## Класи чи звичайні об'єкти

Багато кодових баз на TypeScript використовують класи рідше, ніж C#. Часто досить функції та інтерфейсу:

```ts
interface Logger { log(message: string): void }

function createLogger(prefix: string): Logger {
  return { log: (message) => console.log(`[${prefix}] ${message}`) };
}
```

Обирайте класи, коли потрібне успадкування, перевірки `instanceof`, багато екземплярів зі спільними методами або коли їх вимагає фреймворк (PCF-контроли, Angular).
