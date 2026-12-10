## Web Workers: інший потік

Важкі обчислення в головному потоці заморожують сторінку. Воркер працює паралельно, не має доступу до DOM і спілкується повідомленнями:

```js
// main.js
const worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
worker.postMessage({ numbers });
worker.onmessage = (e) => console.log("sum", e.data);

// worker.js
onmessage = (e) => postMessage(e.data.numbers.reduce((a, b) => a + b, 0));
```

Повідомлення **копіюються** тим самим алгоритмом, що й `structuredClone`, тож функції та елементи DOM надіслати не можна. Великі буфери можна **передати** без копіювання: `postMessage(buffer, [buffer])`. Практики цього курсу виконуються саме в такому воркері.

**Service worker** — це інше: посередник між сторінкою та мережею. Він дає сайту працювати офлайн і приймає push-сповіщення.

## Живі дані

| | Напрямок | Коли |
| --- | --- | --- |
| Опитування | клієнт питає кожні N секунд | прості й рідкі оновлення |
| Server-Sent Events | сервер → клієнт | сповіщення, відповіді ШІ, стрічки |
| WebSocket | в обидва боки | чати, ігри, спільне редагування |

```js
const socket = new WebSocket("wss://example.com/chat");
socket.onmessage = (e) => show(JSON.parse(e.data));
socket.onclose = () => setTimeout(connect, 1000); // reconnect yourself, with a growing pause
```

`EventSource` (SSE) перепід'єднується сам і працює через звичайний HTTP.

## Бінарні дані

- `ArrayBuffer`: блок сирої пам'яті, напряму не читається;
- `Uint8Array`, `Float32Array`…: **подання** цієї пам'яті як масиву чисел;
- `Blob` і `File`: дані на кшталт файлу, що мають тип.

```js
const bytes = new TextEncoder().encode("Привіт");
console.log(bytes.length);                        // 12: Cyrillic letters take two bytes
console.log(new TextDecoder().decode(bytes));     // Привіт
const clamped = new Uint8Array([255]);
clamped[0]++;
console.log(clamped[0]);                          // 0: overflow wraps around
```

Щоб дати користувачеві щось завантажити: `URL.createObjectURL(blob)`, покладіть його в `href` посилання з `download`, а потім викличте `URL.revokeObjectURL`, щоб не було витоку пам'яті.
