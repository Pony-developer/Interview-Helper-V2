До появи класів однотипні об'єкти створювала **функція-конструктор**, і під капотом класи досі працюють саме так.

```js
function User(name) {
  this.name = name;              // own data
}
User.prototype.hello = function () {  // shared method
  return `Hi, ${this.name}`;
};
const ann = new User("Ann");
const bob = new User("Bob");
console.log(ann.hello());            // Hi, Ann
console.log(ann.hello === bob.hello); // true: one function for all
```

## Що робить new

1. Створює порожній об'єкт.
2. Робить його прототипом `User.prototype`.
3. Викликає `User` із `this` = новий об'єкт.
4. Повертає цей об'єкт, якщо функція сама не повернула інший **об'єкт**.

## Два різні «прототипи»

Це плутає всіх, тож повільно:

- `User.prototype` — звичайна властивість **функції**. Це об'єкт, який екземпляри отримають як прототип.
- Приховане посилання **екземпляра** — те, що справді використовується для пошуку: `Object.getPrototypeOf(ann) === User.prototype`.

```js
console.log(Object.getPrototypeOf(ann) === User.prototype); // true
console.log(ann.prototype);                                 // undefined
console.log(User.prototype.constructor === User);           // true
console.log(ann instanceof User);                           // true
```

`instanceof` питає: чи є `User.prototype` десь у ланцюзі `ann`? І не більше.

## Успадкування вручну

```js
function Admin(name) {
  User.call(this, name);                       // run the parent's constructor
}
Admin.prototype = Object.create(User.prototype);
Admin.prototype.constructor = Admin;
console.log(new Admin("Eva").hello()); // Hi, Eva
```

`class Admin extends User` пише ці рядки за вас. Знаючи їх, легко відповісти на багато питань співбесід.

## Вбудовані прототипи

Додати метод до `Array.prototype` *можна*, але не варто: дві бібліотеки можуть додати різні методи з однаковим ім'ям, та й майбутній стандарт теж. Єдиний прийнятний випадок — **поліфіл**: додавання стандартного методу, якого бракує старому рушію.
