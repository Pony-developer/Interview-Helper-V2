## Прихована повільність

```js
// 200 ms: the second starts only after the first has finished
const user = await getUser();
const news = await getNews();

// 100 ms: both started together
const [user2, news2] = await Promise.all([getUser(), getNews()]);
```

Якщо операції не залежать одна від одної, запускайте їх разом.

## Три способи обробити список

```js
// 1. One after another: slow, gentle to the server, keeps the order
for (const id of ids) results.push(await load(id));

// 2. All at once: fast, but 1000 ids mean 1000 requests at the same time
const results = await Promise.all(ids.map((id) => load(id)));

// 3. A pool: at most N at a time, usually the best choice
```

## Пул на десять рядків

```js
async function pool(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: limit }, run));
  return results;
}
```

`limit` «працівників» беруть завдання зі спільного лічильника. Без блокувань це безпечно, бо в JavaScript один потік: між `next` і `next++` ніхто не втрутиться.

## Повторні спроби

```js
async function retry(fn, times = 3, delay = 100) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === times) throw error;
      await new Promise((r) => setTimeout(r, delay * 2 ** (attempt - 1)));
    }
  }
}
```

Пауза щоразу подвоюється (**експоненційна затримка**), щоб не добити сервер, якому й так важко. Повторюйте лише те, що повторювати безпечно: читання, а не оплату.
