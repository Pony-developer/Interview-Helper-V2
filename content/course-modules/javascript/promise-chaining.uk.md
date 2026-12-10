Кожен `then` повертає **новий** проміс. Його долю визначає те, що поверне колбек:

| Колбек | Наступний проміс |
| --- | --- |
| повертає значення | виконується з ним |
| повертає проміс | чекає на нього |
| кидає помилку | відхиляється |
| нічого не повертає | виконується з `undefined` |

```js
Promise.resolve(2)
  .then((n) => n * 10)                     // value
  .then((n) => Promise.resolve(n + 1))     // promise: the chain waits
  .then((n) => console.log(n));            // 21
```

## Найпоширеніша помилка: забутий return

```js
Promise.resolve()
  .then(() => { new Promise((r) => setTimeout(r, 100)); }) // braces, no return!
  .then(() => console.log("doesn't wait 100 ms"));
```

Проміс, якого ніхто не повернув, «висить»: на нього ніхто не чекає, і його помилок ніхто не бачить.

## Помилки йдуть униз

Відхилення оминає всі `then` аж до найближчого `catch`:

```js
Promise.reject(new Error("no network"))
  .then(() => console.log("skipped"))
  .catch((e) => {
    console.log("caught:", e.message);
    return "default";               // recovered
  })
  .then((v) => console.log("continue with", v)); // continue with default
```

Після `catch`, який не кидає помилки, ланцюжок знову здоровий. Якщо ви не можете обробити помилку, киньте її далі.

## Куди ставити catch

`then(ok, fail)` не ловить помилок, кинутих **у самому `ok`**. `then(ok).catch(fail)` — ловить. Тому майже завжди правильна друга форма.

Помилка зовсім без `catch` спричиняє подію `unhandledrejection` у браузері та завершує процес у Node.

## finally

`finally(fn)` не отримує аргументів і передає результат далі без змін. Це місце для прибирання.
