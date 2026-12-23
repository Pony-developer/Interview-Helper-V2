import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const CONSUMER_DATA = `
// The business handler. A "flaky" message times out on its first \`flaky\` attempts.
function handle(msg, attempt, balances) {
  if (attempt <= (msg.flaky || 0)) throw new Error("timeout");
  balances[msg.account] = (balances[msg.account] || 0) + msg.amount;
}

const deliveries = [
  { id: "m1", account: "A", amount: 100 },
  { id: "m2", account: "B", amount: 50 },
  { id: "m1", account: "A", amount: 100 },
  { id: "m3", account: "A", amount: -30, flaky: 2 },
  { id: "m4", account: "C", amount: 70, flaky: 5 },
  { id: "m2", account: "B", amount: 50 },
  { id: "m5", account: "B", amount: 20 },
  { id: "m4", account: "C", amount: 70, flaky: 5 },
];

const consumer = createConsumer(3);
for (const msg of deliveries) console.log(consumer.consume(msg));
console.log("balances: " + JSON.stringify(consumer.balances()));
console.log("dead letters: " + consumer.deadLetters().join(", "));
`;

const WINDOW_DATA = `
const events = [
  { ts: 5, page: "home" },
  { ts: 12, page: "cart" },
  { ts: 30, page: "home" },
  { ts: 58, page: "home" },
  { ts: 65, page: "home" },
  { ts: 55, page: "cart" },
  { ts: 75, page: "search" },
  { ts: 50, page: "home" },
  { ts: 119, page: "cart" },
  { ts: 130, page: "home" },
  { ts: 125, page: "search" },
  { ts: 181, page: "home" },
];

for (const line of countViews(events, 60, 10)) console.log(line);
`;

export const messagingModule: ModuleDef = {
  slug: "sd-messaging",
  title: L("Queues, streams and events", "Черги, потоки та події"),
  slides: [
    lecture("queues-and-logs", L("Message queues and event logs", "Черги повідомлень і журнали подій")),
    lecture("delivery-semantics", L("Delivery guarantees, ordering and idempotency", "Гарантії доставки, впорядкування та ідемпотентність")),
    jsPractice({
      slug: "idempotent-consumer",
      title: L("Practice: An idempotent consumer with retries and a DLQ", "Практика: Ідемпотентний споживач із повторами та DLQ"),
      starter: `function createConsumer(maxAttempts) {
  const balances = {};
  return {
    consume(msg) {
      try {
        handle(msg, 1, balances);
        return msg.id + " applied";
      } catch (e) {
        return msg.id + " failed";
      }
    },
    balances: () => balances,
    deadLetters: () => [],
  };
}
` + CONSUMER_DATA,
      solution: `function createConsumer(maxAttempts) {
  const balances = {};
  const processed = new Set();
  const dead = [];

  function consume(msg) {
    if (processed.has(msg.id)) return msg.id + " duplicate, skipped";
    if (dead.includes(msg.id)) return msg.id + " already in DLQ, skipped";
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        handle(msg, attempt, balances);
        processed.add(msg.id);
        return msg.id + " applied" + (attempt > 1 ? " after " + attempt + " attempts" : "");
      } catch (e) {
        // retry
      }
    }
    dead.push(msg.id);
    return msg.id + " failed " + maxAttempts + " times, sent to DLQ";
  }

  return { consume, balances: () => balances, deadLetters: () => dead };
}
` + CONSUMER_DATA,
      expectedOutput: "m1 applied\nm2 applied\nm1 duplicate, skipped\nm3 applied after 3 attempts\nm4 failed 3 times, sent to DLQ\nm2 duplicate, skipped\nm5 applied\nm4 already in DLQ, skipped\nbalances: {\"A\":70,\"B\":70}\ndead letters: m4\n",
    }),
    lecture("event-driven-outbox", L("Event-driven architecture, the outbox and change data capture", "Подієво-орієнтована архітектура, outbox і захоплення змін")),
    lecture("stream-processing", L("Batch and stream processing", "Пакетна та потокова обробка")),
    jsPractice({
      slug: "tumbling-window",
      title: L("Practice: Tumbling windows with a watermark", "Практика: Tumbling-вікна з водяним знаком"),
      starter: `function countViews(events, size, lateness) {
  const windows = new Map();
  for (const e of events) {
    const start = Math.floor(e.ts / size) * size;
    windows.set(start, (windows.get(start) || 0) + 1);
  }
  return [...windows].map(([start, n]) => "[" + start + "-" + (start + size) + ") " + n + " views");
}
` + WINDOW_DATA,
      solution: `function countViews(events, size, lateness) {
  const open = new Map(); // window start -> Map(page -> count)
  const out = [];
  let watermark = -Infinity;
  let dropped = 0;

  function emit(start) {
    const counts = [...open.get(start)].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    out.push("[" + start + "-" + (start + size) + ") " + counts.map(([p, n]) => p + "=" + n).join(" "));
    open.delete(start);
  }

  for (const e of events) {
    const start = Math.floor(e.ts / size) * size;
    if (start + size <= watermark) {
      dropped++;
      out.push("late, dropped: " + e.page + " at " + e.ts);
      continue;
    }
    if (!open.has(start)) open.set(start, new Map());
    const w = open.get(start);
    w.set(e.page, (w.get(e.page) || 0) + 1);
    watermark = Math.max(watermark, e.ts - lateness);
    for (const s of [...open.keys()].sort((a, b) => a - b)) if (s + size <= watermark) emit(s);
  }
  for (const s of [...open.keys()].sort((a, b) => a - b)) emit(s);
  out.push("dropped: " + dropped);
  return out;
}
` + WINDOW_DATA,
      expectedOutput: "[0-60) home=3 cart=2\nlate, dropped: home at 50\n[60-120) cart=1 home=1 search=1\n[120-180) home=1 search=1\n[180-240) home=1\ndropped: 1\n",
    }),
    quiz("messaging-quiz", L("Quiz: Queues and streams", "Квіз: Черги та потоки"), [
      q(
        "queue-vs-log",
        L(
          "Three teams each need to process every order event independently, and a new team may need last week's events. What fits?",
          "Трьом командам потрібно незалежно обробляти кожну подію замовлення, а новій команді можуть знадобитися події за минулий тиждень. Що підходить?",
        ),
        [
          L("A work queue where each message is deleted once consumed", "Черга задач, де кожне повідомлення видаляється після споживання"),
          L("A log (Kafka-style topic) with retention and a consumer group per team", "Журнал (топік у стилі Kafka) зі зберіганням і групою споживачів для кожної команди"),
          L("Direct HTTP calls from the order service to each team", "Прямі HTTP-виклики з сервісу замовлень до кожної команди"),
          L("A shared database table polled by everyone", "Спільна таблиця бази, яку всі опитують"),
        ],
        "b",
      ),
      q(
        "exactly-once",
        L(
          "How do practical systems achieve \"exactly-once\" processing end to end?",
          "Як практичні системи досягають обробки «рівно один раз» від початку до кінця?",
        ),
        [
          L("The network guarantees it", "Це гарантує мережа"),
          L("Idempotent processing", "Ідемпотентна обробка"),
          L("At-most-once delivery", "Доставка щонайбільше один раз"),
          L("Larger timeouts", "Більші тайм-аути"),
        ],
        "b",
        L("At-least-once delivery plus idempotent (deduplicating) processing", "Доставка щонайменше один раз плюс ідемпотентна обробка (з усуненням дублікатів)"),
      ),
      q(
        "ordering",
        L(
          "All events of one order must be processed in order, at high throughput. What do you do in Kafka?",
          "Усі події одного замовлення мають оброблятися по порядку, з високою пропускною здатністю. Що ви зробите в Kafka?",
        ),
        [
          L("Use a single partition for the whole topic", "Використати одну партицію на весь топік"),
          L("Use the order id as the message key", "Використати id замовлення як ключ повідомлення"),
          L("Use random keys", "Використати випадкові ключі"),
          L("Disable consumer groups", "Вимкнути групи споживачів"),
        ],
        "b",
        L("Use the order id as the message key, so an order's events land in one partition", "Використати id замовлення як ключ повідомлення, щоб події замовлення потрапляли в одну партицію"),
      ),
      q(
        "dual-write",
        L(
          "A service commits an order to its database, then publishes OrderCreated; the publish fails. Which pattern prevents this?",
          "Сервіс фіксує замовлення у своїй базі, потім публікує OrderCreated; публікація не вдається. Який шаблон цьому запобігає?",
        ),
        [L("Transactional outbox", "Транзакційний outbox"), L("Circuit breaker", "Автоматичний вимикач"), L("Sticky sessions", "Липкі сесії"), L("Read replicas", "Репліки для читання")],
        "a",
      ),
      q(
        "dlq",
        L("What is a dead-letter queue for?", "Для чого потрібна черга мертвих листів (DLQ)?"),
        [
          L("Keeping failed messages", "Зберігати невдалі повідомлення"),
          L("Deleting old messages", "Видаляти старі повідомлення"),
          L("Encrypting messages", "Шифрувати повідомлення"),
          L("Speeding up consumers", "Пришвидшувати споживачів"),
        ],
        "a",
        L("Storing messages that keep failing, so they don't block the queue and can be inspected and replayed", "Зберігати повідомлення, що постійно падають, щоб вони не блокували чергу й їх можна було дослідити та повторити"),
      ),
      q(
        "backpressure",
        L(
          "Producers send 10k msg/s, consumers handle 6k msg/s for an hour. What happens and what helps? (choose all)",
          "Продюсери надсилають 10 тис. повідомлень/с, споживачі годину обробляють 6 тис./с. Що відбувається і що допоможе? (оберіть усі)",
        ),
        [
          L("Consumer lag grows; alert on it", "Відставання споживачів росте; на нього треба алертити"),
          L("Scale consumers (up to the number of partitions)", "Масштабувати споживачів (до кількості партицій)"),
          L("Apply backpressure or rate limit producers if the backlog can't be absorbed", "Застосувати зворотний тиск чи обмежити продюсерів, якщо черга не може поглинути беклог"),
          L("Nothing happens: queues are infinite", "Нічого не станеться: черги нескінченні"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "watermark",
        L("In stream processing, what does a watermark express?", "Що виражає водяний знак (watermark) у потоковій обробці?"),
        [
          L("The processing time of the server", "Час обробки на сервері"),
          L("Events up to time T have arrived", "Події до часу T уже надійшли"),
          L("The maximum message size", "Максимальний розмір повідомлення"),
          L("The consumer lag", "Відставання споживача"),
        ],
        "b",
        L("\"We believe all events up to event time T have arrived\", so windows ending before T can be closed", "«Ми вважаємо, що всі події до часу події T уже надійшли», тож вікна, що закінчуються до T, можна закривати"),
      ),
    ]),
  ],
};
