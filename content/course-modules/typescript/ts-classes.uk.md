Класи TypeScript — це класи JavaScript із типами та кількома додатковими ключовими словами. Більшість цих доповнень перевіряє лише компілятор, і з результату вони зникають.

## Поля треба оголошувати

```ts
class Counter {
  count = 0;              // type inferred: number
  label: string;          // must be assigned in the constructor
  owner?: string;         // optional
  readonly createdOn = new Date();

  constructor(label: string) {
    this.label = label;
  }
}
```

Зі `strict` (`strictPropertyInitialization`) поле, яке ніде не ініціалізовано, є помилкою. Якщо його встановлює щось інше, скажіть про це через `!`: `container!: HTMLElement`.

## Модифікатори доступу

| Модифікатор | Звідки доступний |
| --- | --- |
| `public` (за замовчуванням) | звідусіль |
| `protected` | із класу та його нащадків |
| `private` | лише з класу |
| `readonly` | звідусіль, але присвоїти можна лише в оголошенні чи конструкторі |

```ts
class BankAccount {
  private balance = 0;

  deposit(amount: number) {
    if (amount <= 0) throw new Error("Amount must be positive");
    this.balance += amount;
  }

  get current(): number {   // a getter: read as account.current
    return this.balance;
  }
}

const acc = new BankAccount();
acc.balance = 1_000_000; // error: 'balance' is private
```

## Параметри-властивості

Модифікатор на параметрі конструктора оголошує поле й одразу присвоює його:

```ts
class Contact {
  constructor(
    public readonly id: string,
    public name: string,
    private email?: string,
  ) {}
}
```

Це те саме, що оголосити поля `id`, `name` і `email` та присвоїти їх у тілі. Запис компактний, але це одна з небагатьох можливостей TypeScript, що **генерує код**, тож інструменти, які лише вирізають типи (вирізання типів у Node без прапорця, `erasableSyntaxOnly`), її не приймають.

## Статичні члени

```ts
class IdGenerator {
  static #next = 1;
  static create(prefix: string) {
    return `${prefix}-${IdGenerator.#next++}`;
  }
}
IdGenerator.create("INV"); // "INV-1"
```

## Успадкування та override

```ts
class Animal {
  constructor(public name: string) {}
  speak(): string { return `${this.name} makes a sound`; }
}

class Dog extends Animal {
  override speak(): string {
    return `${super.speak()}: woof`;
  }
}
```

`override` необов'язковий, але з `noImplicitOverride` він стає обов'язковим, і тоді компілятор ловить метод, якого після перейменування вже немає в базовому класі.

## Клас — це ще й тип

`class Point { x = 0; y = 0 }` створює значення (конструктор) і тип (форму екземпляра). Оскільки типізація структурна, будь-який об'єкт `{ x: number; y: number }` підходить під тип `Point`, навіть якщо його ніколи не створювали через `new`.
