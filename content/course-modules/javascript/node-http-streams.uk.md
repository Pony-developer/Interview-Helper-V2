## Сервер без фреймворку

```js
import { createServer } from "node:http";

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/api/time") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ now: Date.now() }));
  }
  res.writeHead(404).end("Not found");
});
server.listen(3000);
```

На практиці беруть фреймворк (Express, Fastify, Hono, NestJS): маршрути, middleware, розбір тіла й помилки вже готові.

```js
app.get("/users/:id", async (req, res) => {
  const user = await db.findUser(req.params.id);
  if (!user) return res.status(404).json({ error: "not found" });
  res.json(user);
});
```

## Що має робити сервер

1. **Перевіряти все**, що надходить: типи, довжини, діапазони.
2. Ніколи не складати SQL із рядків: беріть параметри (`WHERE id = $1`).
3. Перевіряти права в кожному запиті: «увійшов» — не те саме, що «може бачити це замовлення».
4. Обмежувати розмір тіла й частоту запитів.
5. Відповідати чесним статусом: 400 хибний запит, 401 увійдіть, 403 заборонено, 404 не знайдено, 500 наша провина.
6. Подробиці помилки писати в журнал, а не користувачеві.

## Потоки: дані шматками

Щоб надіслати файл на 2 ГБ, не потрібні 2 ГБ пам'яті. Потік читає шматок, надсилає його й читає наступний:

```js
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

await pipeline(
  createReadStream("huge.log"),
  createGzip(),
  createWriteStream("huge.log.gz"),
);
```

`pipeline` усе закриє, якщо станеться помилка. Він також дбає про **backpressure** (протитиск): якщо диск пише повільніше, ніж мережа читає, читання призупиняється, і пам'ять не переповнюється.

Текстовий потік може розрізати рядок посередині. Тому рядки збирають зі шматків: додають шматок до «хвоста», ділять за `\n`, а останню незавершену частину лишають новим хвостом. Це ви зробите на практиці.

## М'яка зупинка

```js
process.on("SIGTERM", () => {
  server.close(() => process.exit(0)); // finish current requests, accept no new ones
});
```

Без цього кожне розгортання обриває чийсь запит на півдорозі.
