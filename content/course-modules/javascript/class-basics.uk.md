Клас описує об'єкти одного виду: що вони зберігають і що вміють.

```js
class Account {
  #balance = 0;                 // private field
  currency = "UAH";             // public field
  static count = 0;             // belongs to the class itself

  constructor(owner) {
    this.owner = owner;
    Account.count++;
  }
  deposit(sum) {                // method: lives in Account.prototype
    if (sum <= 0) throw new RangeError("sum must be positive");
    this.#balance += sum;
    return this;                // allows chaining
  }
  get balance() {
    return this.#balance;
  }
  static empty() {              // factory
    return new Account("nobody");
  }
}
const acc = new Account("Ann").deposit(50).deposit(20);
console.log(acc.balance, acc.currency, Account.count); // 70 UAH 1
console.log(Account.empty().owner);                    // nobody
```

## Чим клас є насправді

```js
console.log(typeof Account);                          // function
console.log(Object.getOwnPropertyNames(Account.prototype));
// [ 'constructor', 'deposit', 'balance' ]
```

Клас — це функція із заповненим `prototype`. Але не лише цукор:

- його не можна викликати без `new`;
- тіло завжди строге;
- методи неперелічувані;
- його не можна вжити до свого рядка (TDZ);
- приватні `#поля` іншим способом не зробити.

## Приватні члени

`#balance` — це не домовленість про імена: код поза класом, який згадує `acc.#balance`, навіть не розбереться. Старіша домовленість `_balance` лише ввічливо просить. Перевірити, що об'єкт справді ваш: `#balance in obj`.

## Методи, що не гублять this

```js
class Button {
  label = "OK";
  onClick = () => this.label;   // an arrow in a field: this is fixed
}
const { onClick } = new Button();
console.log(onClick()); // OK
```

Ціна: кожен екземпляр отримує власну копію функції, і її немає в прототипі, тож `super.onClick` не працюватиме.
