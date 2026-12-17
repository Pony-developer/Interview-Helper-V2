## Що таке декоратор

Декоратор — звичайна функція, яку середовище виконання викликає з тим, що ви задекорували (класом, методом, аксесором чи полем), і об'єктом **контексту**, що це описує. Вона може спостерігати за ним, десь його зареєструвати або повернути заміну:

```ts
function log<This, Args extends unknown[], R>(
  method: (this: This, ...args: Args) => R,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>,
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): R {
    console.log(`→ ${name}`, args);
    return method.call(this, ...args);
  };
}

class Invoices {
  @log
  total(net: number, vat: number) {
    return net + vat;
  }
}
```

Повернена функція замінює `total` у прототипі. Узагальнена типізація декоратора (`This`, `Args`, `R`) зберігає сигнатуру методу й дає компілятору змогу відхилити `@log` там, де декоратор не впорається.

## Об'єкт контексту

Кожен вид декоратора отримує власний тип контексту: `ClassDecoratorContext`, `ClassMethodDecoratorContext`, `ClassGetterDecoratorContext`, `ClassFieldDecoratorContext`, `ClassAccessorDecoratorContext`. Спільні члени:

| Член | Значення |
| --- | --- |
| `kind` | `"class"`, `"method"`, `"getter"`, `"setter"`, `"field"` або `"accessor"` |
| `name` | назва члена (рядок або символ) |
| `static`, `private` | де живе член |
| `addInitializer(fn)` | виконує `fn`, коли налаштовується клас (або кожен екземпляр), наприклад щоб прив'язати метод |
| `metadata` | спільний об'єкт для класу (TypeScript 5.2+) |

Декоратор **поля** ще не бачить значення; він повертає функцію, яка перетворює початкове значення. Ключове слово `accessor` (`@observable accessor count = 0`) створює пару getter/setter, яку декоратор може обгорнути: звичайний спосіб будувати реактивні або перевірювані властивості.

## Фабрики та порядок

Декоратори з параметрами — це **фабрики**: функції, що повертають декоратор.

```ts
function retry(times: number) {
  return function <This, Args extends unknown[], R>(
    method: (this: This, ...args: Args) => Promise<R>,
    context: ClassMethodDecoratorContext,
  ) { /* return a wrapper that tries `times` more times */ };
}

class Sync {
  @log          // applied second: wraps what @retry returned
  @retry(3)     // applied first
  async push() { /* ... */ }
}
```

Вирази обчислюються згори вниз, але декоратори **застосовуються знизу вгору**: найближчий до методу обгортає його першим, а верхній опиняється зовні.

## Стандартні та застарілі декоратори

У TypeScript дві несумісні реалізації:

| | Стандартні (TS 5.0+) | Застарілі, `experimentalDecorators: true` |
| --- | --- | --- |
| Основа | пропозиція TC39, яку приймає JavaScript | старіша пропозиція 2015 року |
| Сигнатура | `(value, context)` | `(target, propertyKey, descriptor)` |
| Декоратори параметрів | ні | так |
| `emitDecoratorMetadata` | ні | так |
| Хто використовує | новий код, Lit, новіші бібліотеки | Angular, NestJS, TypeORM, class-validator, InversifyJS |

Фреймворки, що впроваджують залежності за типами параметрів конструктора (`constructor(private repo: UserRepository)`), спираються на декоратори параметрів і метадані типів, які записує `emitDecoratorMetadata`, тож їм досі потрібен застарілий прапорець. Не змішуйте два стилі в одному проєкті: прапорець визначає, як компілюється **кожен** декоратор у ньому.

## Коли писати власний

Декоратори добрі для наскрізних задач, оголошених поруч із кодом, на який вони впливають: логування, вимірювання часу, кешування, повтори, перевірки доступу, реєстрація обробників чи маршрутів. Робіть їх малими й передбачуваними. Декоратор, що непомітно змінює те, що повертає метод, дивує наступного читача; звичайна функція вищого порядку (`const cachedPrice = memoize(price)`) часто так само зрозуміла й працює й поза класами.
