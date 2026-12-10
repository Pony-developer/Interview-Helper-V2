## Три способи написати функцію

```js
function add(a, b) {            // declaration
  return a + b;
}
const sub = function (a, b) {   // expression
  return a - b;
};
const mul = (a, b) => a * b;    // arrow
console.log(add(2, 3), sub(5, 1), mul(2, 4)); // 5 4 8
```

- **Оголошення** (declaration) «спливає» разом із тілом: його можна викликати вище за рядок, де його написано.
- **Вираз** (expression) існує лише після виконання свого рядка.
- **Стрілка** коротка і не має власних `this`, `arguments` та `new`. Докладніше — у модулі про `this`.

## Параметри й аргументи

JavaScript не перевіряє кількість аргументів. Пропущені дорівнюють `undefined`, зайві ігноруються.

```js
function greet(name = "guest", ...titles) {
  return [...titles, name].join(" ");
}
console.log(greet());                    // guest
console.log(greet("Franko", "Dr", "Prof")); // Dr Prof Franko
console.log(greet(undefined), greet(null)); // guest, then an empty string
```

- **Значення за замовчуванням** спрацьовує лише для `undefined`, але не для `null`. Воно обчислюється під час кожного виклику, тож `(list = [])` щоразу дає новий масив.
- **Залишковий параметр** `...titles` збирає решту аргументів у справжній масив. Він замінює старий масивоподібний об'єкт `arguments`.

## Об'єкт параметрів

Більше двох-трьох параметрів? Передайте об'єкт і деструктуруйте його. Порядок стає неважливим, а виклики пояснюють себе самі:

```js
function createUser({ name, role = "user", active = true } = {}) {
  return `${name}:${role}:${active}`;
}
console.log(createUser({ name: "Ann", active: false })); // Ann:user:false
```

`= {}` наприкінці дозволяє викликати `createUser()` без аргументів.

## Повернення

Функція без `return` дає `undefined`. Щоб повернути кілька значень, поверніть об'єкт чи масив і деструктуруйте його в місці виклику.

Добра функція робить щось одне, має дієслово в назві (`getUser`, `isValid`, `calcTotal`) і така коротка, що читається без прокручування.
