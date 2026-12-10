Проміс починає працювати, коли його **створено**, а не коли на нього чекають. Тож кілька операцій можуть іти одночасно, і треба лише зібрати результати.

| Метод | Успіх, коли | Невдача, коли |
| --- | --- | --- |
| `Promise.all` | усі успішні → масив значень | хоч один невдалий |
| `Promise.allSettled` | усі завершилися → масив звітів | ніколи |
| `Promise.race` | перший завершений успішний | перший завершений невдалий |
| `Promise.any` | перший **успішний** | усі невдалі → `AggregateError` |

```js
const wait = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
const fail = (ms, m) => new Promise((_, rej) => setTimeout(rej, ms, new Error(m)));

const all = await Promise.all([wait(30, "a"), wait(10, "b"), "c"]);
console.log(all); // [ 'a', 'b', 'c' ]: the order of the input, not of finishing

const reports = await Promise.allSettled([wait(5, "ok"), fail(5, "no")]);
console.log(reports.map((r) => r.status)); // [ 'fulfilled', 'rejected' ]

console.log(await Promise.any([fail(5, "x"), wait(20, "backup")])); // backup
```

## Що обрати

- Для продовження потрібне все: `all`.
- Дашборд, де один віджет може не завантажитися: `allSettled`.
- Обмеження часу: `race` з таймером.
- Кілька дзеркал тих самих даних: `any`.

## Тайм-аут через race

```js
function withTimeout(promise, ms) {
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(reject, ms, new Error(`timeout ${ms} ms`));
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}
```

Важливо: `all` і `race` не **скасовують** тих, хто програв. Вони працюють далі, ви лише ігноруєте результат. Для справжнього скасування потрібен `AbortController` (див. наступний модуль).

Порожні масиви: `Promise.all([])` виконується одразу, `Promise.race([])` висить вічно, `Promise.any([])` відхиляється.
