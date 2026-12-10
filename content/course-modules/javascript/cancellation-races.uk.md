## AbortController

Проміс скасувати не можна. Але можна скасувати операцію за ним, якщо вона погодилася слухати сигнал:

```js
const controller = new AbortController();
fetch("/api/report", { signal: controller.signal })
  .catch((e) => { if (e.name !== "AbortError") throw e; });
controller.abort();   // the request is really interrupted

// a ready-made time limit
fetch("/api/report", { signal: AbortSignal.timeout(5000) });
```

Підтримка у власній функції займає кілька рядків:

```js
function wait(ms, { signal } = {}) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}
```

Один сигнал може зупинити багато операцій, і `addEventListener` його теж приймає: `el.addEventListener("click", fn, { signal })`.

## Гонитва в одному потоці

Потік один, але між `await` виконується інший код. Типовий баг — пошук під час введення: відповідь на «ca» надходить **після** відповіді на «cat», і старі результати перекривають нові.

```js
let current = 0;
async function search(query) {
  const id = ++current;
  const results = await request(query);
  if (id !== current) return;   // a newer search has started: this one is stale
  show(results);
}
```

Або ігноруйте застарілі відповіді, як тут, або скасовуйте попередній запит через `AbortController`.

## Прочитав, зачекав, записав

```js
let balance = 100;
async function withdraw(sum) {
  const before = balance;         // read
  await wait(10);                 // somebody else runs meanwhile
  balance = before - sum;         // write an outdated value
}
await Promise.all([withdraw(30), withdraw(50)]);
console.log(balance); // 50, and not 20!
```

Не тримайте копію спільного стану через `await`: перечитайте його після очікування або поставте такі операції в чергу.
