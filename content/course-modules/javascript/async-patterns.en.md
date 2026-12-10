## The hidden slowness

```js
// 200 ms: the second starts only after the first has finished
const user = await getUser();
const news = await getNews();

// 100 ms: both started together
const [user2, news2] = await Promise.all([getUser(), getNews()]);
```

If the operations don't depend on each other, start them together.

## Three ways to process a list

```js
// 1. One after another: slow, gentle to the server, keeps the order
for (const id of ids) results.push(await load(id));

// 2. All at once: fast, but 1000 ids mean 1000 requests at the same time
const results = await Promise.all(ids.map((id) => load(id)));

// 3. A pool: at most N at a time, usually the best choice
```

## A pool in ten lines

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

`limit` "workers" pick tasks from a shared counter. It is safe without locks because JavaScript has one thread: nothing can get between `next` and `next++`.

## Retries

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

The pause doubles each time (**exponential backoff**), so that a struggling server isn't finished off. Retry only what is safe to repeat: reading, not paying.
