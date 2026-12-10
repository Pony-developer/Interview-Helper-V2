Коли щось іде не так, JavaScript **кидає** помилку: зупиняє поточну функцію і йде вгору стеком викликів у пошуках `catch`. Якщо його немає, скрипт зупиняється (у Node завершується весь процес).

```js
function parse(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    console.log(error.name);  // SyntaxError
    return null;
  } finally {
    console.log("done");      // runs in any case
  }
}
console.log(parse("{bad"));   // SyntaxError, done, null
```

`finally` виконується навіть після `return`, тож саме тут місце прибиранню: закрити файл, сховати індикатор завантаження. Не пишіть `return` у `finally`: він перекриє результат і проковтне помилку.

## Що містить Error

`name` (тип), `message` (для людей), `stack` (де сталося) і, за бажанням, `cause`. Найчастіші вбудовані типи:

| Тип | Коли |
| --- | --- |
| `ReferenceError` | невідома змінна або TDZ |
| `TypeError` | хибний тип: `null.x`, виклик не функції |
| `RangeError` | число поза межами, переповнення стека |
| `SyntaxError` | хибний код чи JSON |

## Власне викидання

```js
function divide(a, b) {
  if (b === 0) throw new Error("division by zero");
  return a / b;
}
```

Кидати можна що завгодно, але кидайте лише об'єкти `Error`: у рядка немає стека.

## Три правила

1. **Ловіть лише те, що можете обробити.** Порожній `catch {}` місяцями ховає баги. Перевірте тип, а решту киньте далі:

```js
try {
  risky();
} catch (error) {
  if (!(error instanceof SyntaxError)) throw error; // not mine
  console.log("bad input");
}
```

2. **`try` синхронний.** Він не зловить помилку в колбеку, який виконається пізніше: на той час блок `try` давно завершився. В `async`-функціях `await` усередині `try` працює.
3. **Падайте рано й голосно.** Перевіряйте аргументи на початку функції, а не повертайте загадкове `undefined`.
