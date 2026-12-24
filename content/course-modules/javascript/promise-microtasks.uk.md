Чому `then` ніколи не виконується одразу, навіть коли результат уже є? Щоб код поводився **однаково** щоразу: спершу дочитується поточний код, потім ідуть обробники. Для цього є **черга мікрозавдань**. Розібравшись із нею, ви розв'яжете будь-яку задачу «в якому порядку».

## Що потрапляє в чергу

- обробник `then`/`catch`/`finally`, коли проміс **завершився** (або вже був завершений у мить виклику);
- продовження функції після `await`;
- колбек `queueMicrotask`.

Сама черга проста: хто раніше став, того раніше й виконають. Наступне завдання (таймер, клік) почнеться, лише коли вона порожня.

## Метод: записуйте чергу

```js
Promise.resolve()
  .then(() => console.log("a1"))
  .then(() => console.log("a2"));
Promise.resolve()
  .then(() => console.log("b1"))
  .then(() => console.log("b2"));
```

| Крок | Виконується | Черга після кроку |
| --- | --- | --- |
| синхронний код | — | a1, b1 |
| 1 | a1 | b1, a2 |
| 2 | b1 | a2, b2 |
| 3 | a2 | b2 |
| 4 | b2 | — |

Вивід: `a1 b1 a2 b2`. Другий `then` потрапляє в чергу не одразу, а лише коли **виконався перший**. Тому два ланцюжки йдуть упереміж, як гравці за столом.

## Прохід наскрізь теж коштує кроку

```js
Promise.reject(new Error("x"))
  .then(() => console.log("never"))
  .catch(() => console.log("caught"));
Promise.resolve()
  .then(() => console.log("one"))
  .then(() => console.log("two"));
// one, caught, two
```

`then` без обробника помилки все одно забирає одне мікрозавдання, щоб передати відмову далі. Тому `caught` стоїть після `one`.

## await — це той самий then

```js
async function f() {
  console.log("f start");      // synchronous
  await null;
  console.log("f end");        // a microtask
}
console.log("start");
f();
Promise.resolve().then(() => console.log("then"));
console.log("end");
// start, f start, end, f end, then
```

Подумки замініть `await x; решта` на `Promise.resolve(x).then(() => решта)`, і завдання знову стане звичайним.

## Повернений проміс запізнюється

Коли `then` повертає проміс, потрібне одне мікрозавдання, щоб на нього підписатися, і ще одне, щоб отримати відповідь:

```js
Promise.resolve()
  .then(() => Promise.resolve("inner"))
  .then(console.log);
Promise.resolve()
  .then(() => console.log(1))
  .then(() => console.log(2))
  .then(() => console.log(3))
  .then(() => console.log(4));
// 1, 2, 3, inner, 4
```

Так само повільніше працює `return promise` в `async`-функції. На співбесіді це запитують, у справжньому коді на таке не спирайтеся.

## Мікрозавдання можуть заблокувати сторінку

Черга спорожнюється **до кінця**, зокрема разом із тими, хто став у неї щойно. Нескінченний ланцюжок `then` зупиняє таймери й перемальовування так само надійно, як `while (true)`. Довгу роботу ділять через `setTimeout` або `scheduler.yield()`, а не через `Promise.resolve().then`.

## Навіщо це в роботі

- **Стабільний порядок.** Функція, що інколи викликає колбек одразу, а інколи пізніше, породжує баги, яких не відтворити. Проміс цього не допускає.
- **Групування.** Десять змін поспіль, одне оновлення наприкінці:

```js
let planned = false;
function scheduleRender() {
  if (planned) return;
  planned = true;
  queueMicrotask(() => {
    planned = false;
    console.log("render once");
  });
}
scheduleRender();
scheduleRender();
scheduleRender();   // render once
```

Докладніше: [Мікрозадачі](https://uk.javascript.info/microtask-queue).
