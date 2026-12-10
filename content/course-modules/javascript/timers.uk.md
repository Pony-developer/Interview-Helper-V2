## setTimeout і setInterval

```js
const id = setTimeout((name) => console.log("Hi,", name), 500, "Ann");
clearTimeout(id);               // changed our mind

let n = 0;
const tick = setInterval(() => {
  n++;
  if (n === 3) clearInterval(tick);
}, 100);
```

`setInterval` не чекає, доки ваша робота завершиться. Якщо колбек повільний чи асинхронний, виклики накопичуються. **Рекурсивний `setTimeout`** гарантує паузу між запусками й дозволяє змінювати затримку:

```js
async function poll(delay = 1000) {
  try {
    await checkServer();
    delay = 1000;
  } catch {
    delay = Math.min(delay * 2, 30000);  // back off on errors
  }
  setTimeout(poll, delay, delay);
}
```

Варто знати: вкладені таймери сповільнюються щонайменше до 4 мс, у фонових вкладках — приблизно до секунди, а найбільша затримка — близько 24,8 доби. Завжди зупиняйте таймери, коли компонент зникає.

## Поділ важкої роботи

Завдання, довше за 50 мс, робить сторінку млявою. Розріжте його на шматки й давайте браузеру перепочити:

```js
async function processAll(items, handle) {
  let last = performance.now();
  for (const item of items) {
    handle(item);
    if (performance.now() - last > 16) {
      await new Promise((r) => setTimeout(r)); // a new task: the page can redraw
      last = performance.now();
    }
  }
}
```

Зауважте: `await Promise.resolve()` **не** допоможе. Це мікрозавдання, а всі мікрозавдання виконуються до перемальовування. Нескінченний ланцюг мікрозавдань заморожує сторінку так само, як нескінченний цикл.

## Який інструмент обрати

| Завдання | Інструмент |
| --- | --- |
| Виконати трохи згодом | `setTimeout` |
| Перед наступним перемальовуванням | `requestAnimationFrame` |
| Коли браузер вільний | `requestIdleCallback` |
| Одразу після поточного коду | `queueMicrotask` |
| Справді важкі обчислення | Web Worker: інший потік |
