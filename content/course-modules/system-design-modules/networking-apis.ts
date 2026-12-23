import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const PAGINATION_DATA = `
const posts = [
  { id: 101, createdAt: 1000 },
  { id: 102, createdAt: 1005 },
  { id: 103, createdAt: 1005 },
  { id: 104, createdAt: 1010 },
  { id: 105, createdAt: 1020 },
  { id: 106, createdAt: 1020 },
  { id: 107, createdAt: 1030 },
];

const first = listPosts(posts, 3, null);
console.log("page 1: " + first.items.map((p) => p.id).join(", ") + " next=" + first.next);

// A new post arrives between the two requests.
posts.push({ id: 108, createdAt: 1040 });

const second = listPosts(posts, 3, first.next);
console.log("page 2: " + second.items.map((p) => p.id).join(", ") + " next=" + second.next);
const third = listPosts(posts, 3, second.next);
console.log("page 3: " + third.items.map((p) => p.id).join(", ") + " next=" + third.next);
`;

export const networkingApisModule: ModuleDef = {
  slug: "sd-networking-apis",
  title: L("Networking and APIs", "Мережа та API"),
  slides: [
    lecture("how-requests-travel", L("How a request travels: DNS, TCP, TLS and HTTP", "Як подорожує запит: DNS, TCP, TLS і HTTP")),
    lecture("api-styles", L("API styles: REST, GraphQL, gRPC and real-time channels", "Стилі API: REST, GraphQL, gRPC і канали реального часу")),
    lecture("api-design", L("Designing an API: resources, pagination, versioning and idempotency", "Проєктування API: ресурси, пагінація, версіонування та ідемпотентність")),
    jsPractice({
      slug: "cursor-pagination",
      title: L("Practice: Cursor pagination", "Практика: Пагінація курсором"),
      starter: `// Offset pagination: breaks when new posts arrive between requests.
function listPosts(posts, limit, cursor) {
  const sorted = [...posts].sort((a, b) => b.createdAt - a.createdAt || b.id - a.id);
  const offset = cursor === null ? 0 : Number(cursor);
  const items = sorted.slice(offset, offset + limit);
  return { items, next: offset + limit < sorted.length ? String(offset + limit) : null };
}
` + PAGINATION_DATA,
      solution: `function listPosts(posts, limit, cursor) {
  const sorted = [...posts].sort((a, b) => b.createdAt - a.createdAt || b.id - a.id);
  let rest = sorted;
  if (cursor !== null) {
    const [ts, id] = cursor.split(":").map(Number);
    rest = sorted.filter((p) => p.createdAt < ts || (p.createdAt === ts && p.id < id));
  }
  const items = rest.slice(0, limit);
  const last = items[items.length - 1];
  const next = rest.length > limit ? last.createdAt + ":" + last.id : null;
  return { items, next };
}
` + PAGINATION_DATA,
      expectedOutput: "page 1: 107, 106, 105 next=1020:105\npage 2: 104, 103, 102 next=1005:102\npage 3: 101 next=null\n",
    }),
    quiz("networking-apis-quiz", L("Quiz: Networking and APIs", "Квіз: Мережа та API"), [
      q(
        "tcp-udp",
        L("Which use case fits UDP better than TCP?", "Для якого випадку UDP підходить краще за TCP?"),
        [
          L("Uploading a file that must arrive intact", "Завантаження файлу, що має дійти без пошкоджень"),
          L("Real-time voice", "Голос у реальному часі"),
          L("A bank transfer API", "API банківських переказів"),
          L("Loading a web page over HTTP/1.1", "Завантаження вебсторінки через HTTP/1.1"),
        ],
        "b",
        L("Real-time voice, where a late packet is useless anyway", "Голос у реальному часі, де пакет, що запізнився, все одно марний"),
      ),
      q(
        "http2",
        L(
          "What problem does HTTP/3 (QUIC) solve that HTTP/2 over TCP cannot?",
          "Яку проблему розв'язує HTTP/3 (QUIC), яку не може розв'язати HTTP/2 поверх TCP?",
        ),
        [
          L("Transport head-of-line blocking", "Head-of-line blocking у транспорті"),
          L("The lack of encryption", "Відсутність шифрування"),
          L("Text headers that can't be compressed", "Текстові заголовки, які не можна стиснути"),
          L("The need for DNS", "Потребу в DNS"),
        ],
        "a",
        L("Head-of-line blocking at the transport layer when a packet is lost", "Блокування черги (head-of-line) на транспортному рівні, коли пакет губиться"),
      ),
      q(
        "idempotent",
        L("Which HTTP methods are idempotent by definition? (choose all)", "Які HTTP-методи ідемпотентні за визначенням? (оберіть усі)"),
        [L("GET", "GET"), L("POST", "POST"), L("PUT", "PUT"), L("DELETE", "DELETE")],
        ["a", "c", "d"],
      ),
      q(
        "realtime",
        L(
          "A dashboard only needs the server to push price updates to the browser. What is the simplest fit?",
          "Дашборду потрібно лише, щоб сервер надсилав оновлення цін у браузер. Що найпростіше підходить?",
        ),
        [
          L("Server-Sent Events", "Server-Sent Events"),
          L("Polling every 10 ms", "Опитування кожні 10 мс"),
          L("gRPC bidirectional streaming from the browser", "Двонапрямний стримінг gRPC із браузера"),
          L("A WebSocket per price", "Окремий WebSocket на кожну ціну"),
        ],
        "a",
      ),
      q(
        "cursor",
        L(
          "Why do feeds use cursor (keyset) pagination instead of OFFSET?",
          "Чому стрічки використовують пагінацію курсором (keyset), а не OFFSET?",
        ),
        [
          L("Cursors let the client jump to page 500 directly", "Курсор дає змогу клієнту одразу перейти на сторінку 500"),
          L("It stays stable when new items arrive", "Лишається стабільною з новими записами"),
          L("OFFSET isn't supported by SQL databases", "OFFSET не підтримують SQL-бази"),
          L("Cursors encrypt the data", "Курсори шифрують дані"),
        ],
        "b",
        L("It stays stable when new items arrive and uses an index instead of skipping rows", "Вона стабільна, коли з'являються нові елементи, і використовує індекс замість пропуску рядків"),
      ),
      q(
        "grpc",
        L("When is gRPC a strong choice?", "Коли gRPC — сильний вибір?"),
        [
          L("A public API that third-party web developers call from browsers", "Публічне API, яке сторонні веброзробники викликають із браузерів"),
          L("Low-latency calls between services", "Виклики між сервісами з малою затримкою"),
          L("Serving static images", "Віддача статичних зображень"),
          L("Human-readable debugging with curl", "Налагодження за допомогою curl у людиночитному вигляді"),
        ],
        "b",
        L("Internal service-to-service calls that need low latency, strict contracts and streaming", "Внутрішні виклики між сервісами, яким потрібні низька затримка, суворі контракти й стримінг"),
      ),
      q(
        "idempotency-key",
        L(
          "A mobile client retries POST /payments after a timeout. How do you avoid charging twice?",
          "Мобільний клієнт повторює POST /payments після тайм-ауту. Як уникнути подвійного списання?",
        ),
        [
          L("Tell the client never to retry", "Заборонити клієнту повторювати запити"),
          L("Use PUT instead and hope", "Використати PUT і сподіватися"),
          L("The client sends an Idempotency-Key", "Клієнт надсилає Idempotency-Key"),
          L("Make the timeout longer", "Збільшити тайм-аут"),
        ],
        "c",
        L("The client sends an Idempotency-Key; the server stores the result per key and returns it on a repeat", "Клієнт надсилає Idempotency-Key; сервер зберігає результат для ключа й повертає його на повтор"),
      ),
    ]),
  ],
};
