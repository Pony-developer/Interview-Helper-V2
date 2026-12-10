**Node.js** — це рушій V8 із Chrome і набір модулів для файлів, мережі та процесів. Тут немає ні `document`, ні `window`, зате є доступ до комп'ютера.

## Перша програма

```js
// app.js (with "type": "module" in package.json)
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const file = path.join(import.meta.dirname, "notes.txt");
const text = await readFile(file, "utf8");
await writeFile("copy.txt", text.toUpperCase());
console.log(process.argv.slice(2), process.env.NODE_ENV);
```

| Модуль | Для чого |
| --- | --- |
| `node:fs/promises` | файли |
| `node:path` | шляхи (у Windows і Linux вони різні) |
| `node:http` | сервери |
| `node:crypto` | хеші, випадкові значення |
| `node:test` | вбудовані тести |
| `process` | аргументи, середовище, код завершення |

## Налаштування й секрети

Паролям і ключам не місце в коді. Їх передають **змінними середовища**: `process.env.DB_URL`. Локально їх тримають у файлі `.env`, занесеному в `.gitignore`. Усі значення — рядки: `process.env.DEBUG`, що дорівнює `"false"`, — це істинний рядок!

## Три способи прочитати файл

```js
fs.readFileSync("a.txt");             // blocks everything: fine in scripts, bad in servers
fs.readFile("a.txt", (err, data) => {}); // the old style, with a callback
await fs.promises.readFile("a.txt");  // the modern one
```

Сервер обслуговує всіх користувачів в **одному потоці**. Поки виконується `readFileSync` чи важкий цикл, решта чекає. Це головне правило Node: **не блокуйте event loop**.

## Як один потік обслуговує тисячі

Чекає (на диск, мережу, базу) операційна система й невеликий пул потоків, а JavaScript лише реагує, коли дані готові. Тож Node чудовий для сервісів, які здебільшого чекають, і слабкий для довгих обчислень. Їх виносять у `worker_threads` або в інший сервіс.

## Порядок колбеків у Node

Після поточного коду: спершу `process.nextTick`, далі проміси, потім таймери й введення-виведення, а `setImmediate` — одразу після фази введення-виведення. `nextTick` терміновіший навіть за проміси, тож не зловживайте ним.
