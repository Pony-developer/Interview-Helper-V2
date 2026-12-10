## Де запускати JavaScript

- **Консоль браузера**: натисніть F12 і відкрийте *Console*. Введіть вираз, натисніть Enter і побачите результат.
- **HTML-сторінка**: `<script src="app.js" defer></script>` або `<script type="module" src="app.js"></script>`.
- **Node.js**: `node app.js`.
- **Цей курс**: у кожній практиці є редактор. Код виконується у вашому браузері, а те, що надрукує `console.log`, порівнюється з очікуваним виводом.

## Інструкції, крапки з комою, коментарі

```js
// one-line comment
/* a comment
   over several lines */
const name = "Olha";          // a statement ends with a semicolon
console.log("Hello,", name);  // Hello, Olha
```

JavaScript сам вставляє пропущені крапки з комою (**ASI**), але не завжди там, де ви чекаєте. Класична пастка — `return`:

```js
function getUser() {
  return          // ASI puts a semicolon here
  { name: "Olha" };
}
console.log(getUser()); // undefined
```

Рядок, що починається з `(`, `[` або зворотної лапки, «приклеюється» до попереднього. Тож або завжди ставте крапки з комою, або довірте це форматеру, наприклад Prettier.

## Не лише console.log

```js
console.log({ a: 1, b: [2, 3] }); // { a: 1, b: [ 2, 3 ] }
console.error("Something failed"); // prints to the error stream
console.table([{ id: 1 }, { id: 2 }]); // a table in DevTools
console.assert(1 > 2, "math is broken"); // prints only if false
```

Коли щось не працює, друкуйте значення **разом із типом**: `console.log(x, typeof x)`. Половина помилок початківців — це рядок там, де чекали число.

## Імена

Імена можуть містити літери, цифри, `$` та `_` і не можуть починатися з цифри. За домовленістю змінні та функції пишуть у `camelCase`, класи — у `PascalCase`, а наперед відомі константи — у `UPPER_SNAKE_CASE`, як-от `MAX_RETRIES`.
