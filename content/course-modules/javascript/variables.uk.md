Змінна — це ім'я, прикріплене до значення. Оголосити її можна трьома ключовими словами.

```js
const taxRate = 0.2; // can't be reassigned
let total = 100;     // can be reassigned
total = total + total * taxRate;
console.log(total);  // 120
```

## Що обирати

За замовчуванням беріть `const`, `let` — коли треба переприсвоїти, а `var` у новому коді не вживайте зовсім. Побачивши `const`, читач знає, що ім'я весь час вказує на те саме значення, і код читати легше.

## const не означає «заморожено»

`const` фіксує **прив'язку імені**, а не саме значення. Вміст об'єкта чи масиву й далі може змінюватися:

```js
const cart = ["apple"];
cart.push("bread");   // fine: the same array
console.log(cart);    // [ 'apple', 'bread' ]
cart = [];            // TypeError: Assignment to constant variable.
```

## Що не так із var

| | `var` | `let` / `const` |
| --- | --- | --- |
| Область видимості | уся функція | найближчий блок `{ }` |
| Звертання до оголошення | `undefined` | ReferenceError |
| Повторне оголошення | мовчки дозволене | SyntaxError |
| На верхньому рівні скрипта | стає властивістю `window` | ні |

```js
if (true) {
  var a = 1;
  let b = 2;
}
console.log(a);        // 1: var ignores the block
console.log(typeof b); // "undefined": b lives only inside the block
```

## Присвоєння кількох значень

```js
let x = 1, y = 2;
[x, y] = [y, x];    // swap without a temporary variable
console.log(x, y);  // 2 1
```

Для примітивів (чисел, рядків, булевих) присвоєння **копіює значення**, а для об'єктів — **копіює посилання**. Ця різниця пояснює чимало помилок, і модуль про об'єкти до неї повернеться.
