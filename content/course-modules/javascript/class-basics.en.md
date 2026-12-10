A class describes objects of one kind: what they store and what they can do.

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

## What a class really is

```js
console.log(typeof Account);                          // function
console.log(Object.getOwnPropertyNames(Account.prototype));
// [ 'constructor', 'deposit', 'balance' ]
```

A class is a function plus a filled-in `prototype`. But it isn't only sugar:

- it can't be called without `new`;
- the body is always strict;
- methods aren't enumerable;
- it isn't usable before its line (TDZ);
- private `#fields` can't be made any other way.

## Private members

`#balance` isn't a naming convention: code outside the class that mentions `acc.#balance` doesn't even parse. An older convention, `_balance`, only asks politely. To check that an object really is yours: `#balance in obj`.

## Methods that keep this

```js
class Button {
  label = "OK";
  onClick = () => this.label;   // an arrow in a field: this is fixed
}
const { onClick } = new Button();
console.log(onClick()); // OK
```

The price: every instance gets its own copy of the function, and it isn't in the prototype, so `super.onClick` doesn't work.
