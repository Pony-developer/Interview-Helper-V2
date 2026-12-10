Коли значення надходять із часом (сторінки з API, шматки файлу, повідомлення із сокета), потрібен **асинхронний ітератор**: його `next()` повертає проміс. Цикл — `for await...of`, а найпростіше створити його **асинхронним генератором**.

```js
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function* ticks(count, ms) {
  for (let i = 1; i <= count; i++) {
    await wait(ms);
    yield i;
  }
}
for await (const n of ticks(3, 10)) console.log("tick", n);
```

## Найкраще застосування: посторінкове завантаження

Споживач бачить один суцільний список і нічого не знає про сторінки:

```js
async function* allUsers() {
  let url = "/api/users?page=1";
  while (url) {
    const res = await fetch(url);
    const page = await res.json();
    yield* page.items;
    url = page.next;          // null on the last page
  }
}
for await (const user of allUsers()) {
  if (user.name === "Ann") break;  // the remaining pages are never requested
}
```

Лінивість тут економить запити: після `break` генератор зупиняється.

## Потоки

Тіло відповіді `fetch` можна читати шматками, не завантажуючи все в пам'ять:

```js
const res = await fetch("/big.txt");
const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
let total = 0;
while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  total += value.length;
}
```

У Node потоки є асинхронно ітерабельними, тож `for await (const chunk of stream)` працює напряму.

## Прибирання

Якщо цикл зупинився раніше, викликається `return()` ітератора. Тому прибирання (закрити з'єднання, скасувати читання) кладіть у `finally` всередині генератора.
