## Форма, а не назва

TypeScript порівнює типи за їхньою **структурою**. Якщо значення має всі властивості, яких вимагає тип, воно підходить, хоч би як називалося:

```ts
interface Named {
  name: string;
}

class Cat {
  constructor(public name: string, public lives = 9) {}
}

const user = { name: "Ann", age: 30 };

function hello(x: Named) {
  return `Hello, ${x.name}`;
}
hello(user);          // ok: extra 'age' is fine for a variable
hello(new Cat("Tom")); // ok: Cat has a name
```

Це не так, як у C# чи Java, де клас мусить оголосити, що реалізує інтерфейс. У TypeScript `implements` — лише перевірка, що клас підходить; підходив би він і без неї.

## Розширення інтерфейсів

```ts
interface Entity {
  readonly id: string;
  createdOn: Date;
}

interface Contact extends Entity {
  firstName: string;
  lastName: string;
}

interface Customer extends Contact, Auditable {} // several at once
```

У нащадку властивість можна оголосити повторно лише з сумісним (вужчим) типом.

## Перетини

`A & B` має все з `A` і все з `B`:

```ts
type WithTimestamps = { createdOn: Date; modifiedOn: Date };
type Account = { id: string; name: string } & WithTimestamps;
```

`extends` і `&` здебільшого дають той самий результат. `extends` повідомляє про конфлікт властивостей як про помилку в оголошенні, а `&` мовчки дає `never` для конфліктної властивості.

## Сумісність одним правилом

`B` можна присвоїти `A`, коли `B` має **щонайменше** те, чого вимагає `A`, із сумісними типами. Тож тип із більшою кількістю властивостей є **підтипом** типу з меншою:

```ts
type Animal = { name: string };
type Dog = { name: string; bark(): void };

let a: Animal = { name: "Rex", bark() {} } as Dog; // ok
let d: Dog = { name: "Rex" };                      // error: 'bark' is missing
```

## Object, object і {}

| Тип | Що приймає |
| --- | --- |
| `object` | будь-що не примітивне: об'єкти, масиви, функції |
| `{}` | усе, крім `null` і `undefined`, навіть `5` і `"text"` |
| `Object` | практично те саме, що `{}`; не використовуйте |
| `Record<string, unknown>` | звичайний об'єкт із рядковими ключами: часто саме те, що ви маєте на увазі |

## Коли потрібні номінальні типи

Іноді два типи однакової форми не можна змішувати, наприклад id контакту та id облікового запису — обидва рядки. Номінальних типів у TypeScript немає, але їх імітує **бренд**; ви збудуєте його в модулі про безпеку під час виконання.
