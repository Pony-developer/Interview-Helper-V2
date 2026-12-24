Синхронна помилка зупиняє програму, і її важко не помітити. Помилка в промісі тиха: вона сидить усередині об'єкта й чекає, доки хтось спитає. Ця лекція про те, як її не загубити.

## Звідки беруться відхилення

- `reject(error)` у виконавці;
- `throw` у виконавці, в будь-якому `then`, `catch`, `finally` чи `async`-функції;
- будь-яка помилка рушія там само: `undefined.name`, `JSON.parse("{")`;
- повернений проміс, що сам відхилився.

Для `catch` усі вони однакові. Тому він ловить і «немає мережі», і одруківку в назві змінної.

## Обробіть своє, решту киньте далі

```js
class HttpError extends Error {
  constructor(status) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}
const load = (status) => Promise.reject(new HttpError(status));

const loadOrNull = (status) =>
  load(status).catch((error) => {
    if (error instanceof HttpError && error.status === 404) return null; // expected
    throw error;                                                        // not ours
  });

loadOrNull(404).then((v) => console.log(v));                // null
loadOrNull(500).catch((e) => console.log("up:", e.message)); // up: HTTP 500
```

Порожній `catch(() => {})` перетворює будь-який збій на успіх із `undefined`. Це найдорожчий рядок у коді: наступний крок упаде вже з незрозумілою помилкою.

## fetch не відхиляється через 404

Проміс від `fetch` відхиляється лише тоді, коли відповіді **немає**: зникла мережа, заблокував CORS, запит скасовано. Відповідь 404 чи 500 — теж відповідь, тож статус перевіряйте самі:

```js
const getJson = (url) =>
  fetch(url).then((response) => {
    if (!response.ok) throw new HttpError(response.status);
    return response.json();
  });
```

## Необроблене відхилення

Якщо після спорожнення черги мікрозавдань відхилений проміс усе ще не має обробника, середовище піднімає тривогу: у браузері подія `unhandledrejection`, у Node процес завершується.

```js
window.addEventListener("unhandledrejection", (event) => {
  report(event.reason);     // the error
  event.preventDefault();   // don't print it to the console
});
```

Зверніть увагу на слово «після». Обробник, доданий **пізніше**, спрацює, але тривогу вже піднято:

```js
const p = Promise.reject(new Error("early"));
setTimeout(() => p.catch(() => console.log("too late")), 100);
```

## Пастка: два await для вже запущених промісів

```js
const user = getUser();     // takes 100 ms
const news = getNews();     // fails after 10 ms
console.log(await user);
console.log(await news);    // nobody was listening for 90 ms!
```

Доки код чекає на `user`, проміс `news` відхиляється без жодного обробника. У Node це завершить процес, навіть якщо довкола є `try...catch`. Правильно чекати на обидва відразу:

```js
const [user, news] = await Promise.all([getUser(), getNews()]);
```

`Promise.all` підписується на всіх одразу. Коли перший відхилився, наступні відмови вже вважаються обробленими, хоч ви їх і не побачите. Якщо потрібні всі причини, беріть `allSettled`.

## try...catch і проміси

`try...catch` бачить лише те, на що ви **чекаєте** всередині нього:

```js
const fail = async () => { throw new Error("oops"); };
async function demo() {
  try {
    fail().catch((e) => console.log("own catch:", e.message)); // no await
    await fail();
  } catch (e) {
    console.log("try...catch:", e.message);
  }
}
demo();
// own catch: oops
// try...catch: oops
```

Без `await` і без власного `catch` перша помилка стала б необробленою.

## Перевірте себе

- Кожен ланцюжок або закінчується `catch`, або **повертається** тому, хто його викликав.
- У `catch` ви або відновлюєтеся з осмисленим значенням, або кидаєте далі.
- Відхиляєте лише об'єктами `Error`.
- Глобальний обробник є, але він звітує, а не лікує.

Докладніше: [Проміси: обробка помилок](https://uk.javascript.info/promise-error-handling).
