Проміс — це не «асинхронна функція» і не «завдання». Це **коробка для майбутнього результату**. Роботу виконує хтось інший (таймер, мережа, ваш код), а коробка лише пам'ятає, чим усе скінчилося, і повідомляє охочих.

## Виконавець

```js
const promise = new Promise((resolve, reject) => {
  console.log("executor");             // runs now, synchronously
  setTimeout(() => resolve("done"), 10);
});
console.log("after new");
promise.then(console.log);
// executor, after new, done
```

- Функцію-**виконавця** рушій викликає одразу, ще до того, як `new Promise` поверне об'єкт.
- `resolve` і `reject` дає сам рушій. Ваша справа — викликати один із них, коли результат готовий.
- Викликати можна й одразу, без жодної асинхронності: `resolve(cache.get(key))`.

## Лише один раз

```js
new Promise((resolve, reject) => {
  resolve("first");
  reject(new Error("ignored"));
  resolve("ignored too");
  console.log("the code goes on");     // resolve isn't return
}).then(console.log);
// the code goes on, first
```

`resolve` **не зупиняє** функцію. Якщо далі нічого робити не слід, пишіть `return resolve(value)`.

Результат теж один: `resolve(1, 2)` загубить двійку. Кілька значень передайте масивом або об'єктом.

## «Вирішений» — ще не «виконаний»

Слова, які часто плутають:

| Термін | Значення |
| --- | --- |
| pending | результату ще немає |
| fulfilled | є значення |
| rejected | є причина відмови |
| settled | fulfilled або rejected: остаточно |
| resolved | долю визначено: або вже є результат, або проміс **прив'язано до іншого** |

```js
const slow = new Promise((r) => setTimeout(r, 20, "slow result"));
const p = new Promise((resolve) => {
  resolve(slow);          // p is resolved, but still pending: it follows slow
  resolve("too late");    // ignored: the fate is already decided
});
p.then(console.log);      // slow result
```

Тому `resolve(promise)` ніколи не кладе проміс у проміс: він завжди розгортається. А `reject(promise)` не розгортає нічого: причиною буде сам проміс. Відхиляйте лише об'єктом `Error`, бо в нього є стек.

## Помилка у виконавці

Виконавець оточено невидимим `try...catch`, але діє він лише для **синхронного** коду:

```js
new Promise(() => {
  throw new Error("sync");             // becomes a rejection
}).catch((e) => console.log(e.message)); // sync

new Promise((resolve, reject) => {
  setTimeout(() => {
    try {
      JSON.parse("{");                 // without this try the promise would hang
    } catch (e) {
      reject(e);
    }
  });
}).catch((e) => console.log(e.name));  // SyntaxError
```

Колбек таймера виконується пізніше, коли того `try` уже немає. Виняток полетить у глобальну подію `error`, а проміс зависне назавжди.

## Чого проміс не вміє

- **Повідомити стан синхронно.** Властивості `promise.state` немає: результат дістають через `then` або `await`.
- **Скасуватися.** Скасовують саму роботу через `AbortController`, а проміс тоді відхиляється.
- **Почати знову.** Проміс описує одну спробу. Для повтору потрібна функція, що створює новий.
- **Звітувати кілька разів.** Для прогресу чи потоку подій беріть колбек, `EventTarget` або асинхронний ітератор.

## Підписатися можна будь-коли

Подія, на яку не встигли підписатися, втрачена. Проміс пам'ятає результат, тож запізнілий `then` спрацює теж. І підписників може бути багато:

```js
const config = Promise.resolve({ lang: "uk" });
config.then((c) => console.log("menu:", c.lang));
setTimeout(() => config.then((c) => console.log("late:", c.lang)), 10);
// menu: uk, late: uk
```

Докладніше: [Проміси](https://uk.javascript.info/promise-basics).
