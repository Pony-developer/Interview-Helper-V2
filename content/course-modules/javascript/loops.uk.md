## Три базові цикли

```js
for (let i = 0; i < 3; i++) console.log(i);  // 0 1 2

let n = 3;
while (n > 0) n--;           // checks first, may run zero times

do {
  n++;
} while (n < 3);             // runs at least once
```

## for...of і for...in

```js
const letters = ["a", "b"];
for (const value of letters) console.log(value);             // a, b
for (const [i, value] of letters.entries()) console.log(i, value);

const user = { name: "Ann", age: 30 };
for (const key in user) console.log(key, user[key]);
for (const [key, value] of Object.entries(user)) console.log(key, value);
```

- `for...of` обходить **значення** всього, що можна перебрати: масивів, рядків, `Map`, `Set`.
- `for...in` обходить **ключі** об'єкта, *зокрема успадковані*. Для масивів його не вживайте: ключі — рядки, а порядок не той, який ви мали на увазі.

## break, continue і мітки

```js
outer: for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 3; col++) {
    if (col === 2) continue outer; // next row
    if (row === 2) break outer;    // leave both loops
    console.log(row, col);
  }
}
```

Мітка трапляється рідко, але це найчистіший спосіб вийти одразу з двох циклів. Зазвичай краще винести цикли у функцію й скористатися `return`.

## Який цикл обрати

| Завдання | Беріть |
| --- | --- |
| Зробити щось із кожним елементом | `for...of` |
| Побудувати новий масив | `map`, `filter` (див. модуль про масиви) |
| Зупинитися раніше | `for...of` з `break` або `some` / `find` |
| Лічильник або крок, відмінний від 1 | `for` |
| Повторювати, доки щось не станеться | `while` |

Зауважте: `forEach` не можна зупинити через `break`, і він не чекає на `await`.

## Помилки на одиницю

Останній індекс — `length - 1`. Пишіть `i < arr.length`, а не `<=`. Обхід у зворотному напрямку: `for (let i = arr.length - 1; i >= 0; i--)`. Він же безпечний, коли треба видаляти елементи під час обходу: ще не відвідані індекси не зсуваються.
