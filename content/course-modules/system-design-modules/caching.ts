import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const LRU_DATA = `
const cache = createCache(3);
const ops = [
  ["set", "user:1", "Ann", 100, 0],
  ["set", "user:2", "Bob", 100, 1],
  ["set", "user:3", "Cid", 10, 2],
  ["get", "user:1", 3],
  ["set", "user:4", "Dan", 100, 4],
  ["get", "user:2", 5],
  ["get", "user:3", 6],
  ["set", "user:5", "Eve", 100, 21],
  ["get", "user:4", 22],
  ["get", "user:1", 23],
  ["set", "user:1", "Ann B.", 100, 24],
  ["get", "user:1", 25],
];

for (const [op, key, a, b, c] of ops) {
  if (op === "set") {
    const evicted = cache.set(key, a, b, c);
    console.log("set " + key + (evicted ? " (evicted " + evicted + ")" : ""));
  } else {
    const value = cache.get(key, a);
    console.log("get " + key + " -> " + (value === undefined ? "miss" : value));
  }
}
console.log(cache.stats());
`;

export const cachingModule: ModuleDef = {
  slug: "sd-caching",
  title: L("Caching and CDNs", "Кешування та CDN"),
  slides: [
    lecture("caching-strategies", L("Where to cache and the read/write strategies", "Де кешувати та стратегії читання й запису")),
    lecture("cache-invalidation-eviction", L("Eviction, invalidation, stampedes and hot keys", "Витіснення, інвалідація, лавини запитів і гарячі ключі")),
    lecture("cdn-http-caching", L("CDNs and HTTP caching", "CDN і HTTP-кешування")),
    jsPractice({
      slug: "lru-ttl-cache",
      title: L("Practice: An LRU cache with TTL", "Практика: LRU-кеш із TTL"),
      starter: `function createCache(capacity) {
  const data = new Map();
  return {
    get(key, now) {
      return data.get(key);
    },
    set(key, value, ttl, now) {
      data.set(key, value);
      return null;
    },
    stats() {
      return "hits=0 misses=0";
    },
  };
}
` + LRU_DATA,
      solution: `function createCache(capacity) {
  const data = new Map(); // key -> { value, expiresAt }; Map order = least recently used first
  let hits = 0;
  let misses = 0;

  function get(key, now) {
    const entry = data.get(key);
    if (!entry || entry.expiresAt <= now) {
      if (entry) data.delete(key);
      misses++;
      return undefined;
    }
    data.delete(key);
    data.set(key, entry);
    hits++;
    return entry.value;
  }

  function set(key, value, ttl, now) {
    let evicted = null;
    if (data.has(key)) data.delete(key);
    else if (data.size >= capacity) {
      for (const [k, e] of data) {
        if (e.expiresAt <= now) {
          data.delete(k);
          evicted = k;
          break;
        }
      }
      if (!evicted) {
        evicted = data.keys().next().value;
        data.delete(evicted);
      }
    }
    data.set(key, { value, expiresAt: now + ttl });
    return evicted;
  }

  function stats() {
    const ratio = hits + misses === 0 ? 0 : Math.round((hits / (hits + misses)) * 100);
    return "hits=" + hits + " misses=" + misses + " hit ratio=" + ratio + "%";
  }

  return { get, set, stats };
}
` + LRU_DATA,
      expectedOutput: "set user:1\nset user:2\nset user:3\nget user:1 -> Ann\nset user:4 (evicted user:2)\nget user:2 -> miss\nget user:3 -> Cid\nset user:5 (evicted user:3)\nget user:4 -> Dan\nget user:1 -> Ann\nset user:1\nget user:1 -> Ann B.\nhits=5 misses=1 hit ratio=83%\n",
    }),
    quiz("caching-quiz", L("Quiz: Caching", "Квіз: Кешування"), [
      q(
        "cache-aside",
        L("In the cache-aside pattern, who loads data into the cache on a miss?", "Хто в шаблоні cache-aside завантажує дані в кеш при промаху?"),
        [
          L("The cache itself, from the database", "Сам кеш — з бази даних"),
          L("The application", "Застосунок"),
          L("The database, through a trigger", "База даних — через тригер"),
          L("Nobody: the cache is warmed once at startup", "Ніхто: кеш прогрівається один раз під час запуску"),
        ],
        "b",
        L("The application: it reads the database and writes the result to the cache", "Застосунок: він читає базу й записує результат у кеш"),
      ),
      q(
        "write-behind",
        L("What is the main risk of write-behind (write-back) caching?", "Який головний ризик кешування write-behind (write-back)?"),
        [
          L("Writes become slower", "Записи стають повільнішими"),
          L("Acknowledged data can be lost", "Підтверджені дані можна втратити"),
          L("Reads always miss", "Читання завжди промахуються"),
          L("It can't be used with Redis", "Його не можна використовувати з Redis"),
        ],
        "b",
        L("Data acknowledged to the user can be lost if the cache fails before it's flushed", "Підтверджені користувачу дані можуть загубитися, якщо кеш відмовить до скидання в базу"),
      ),
      q(
        "stampede",
        L(
          "A hot key expires and 10,000 requests hit the database at once. Which techniques help? (choose all)",
          "Гарячий ключ протермінувався, і 10 000 запитів одночасно вдарили по базі. Що допоможе? (оберіть усі)",
        ),
        [
          L("Request coalescing: one request recomputes, the others wait for it", "Об'єднання запитів: один запит перераховує, решта чекає на нього"),
          L("Early (probabilistic) refresh before expiry", "Раннє (імовірнісне) оновлення до закінчення терміну"),
          L("Adding random jitter to TTLs", "Додавання випадкового розкиду до TTL"),
          L("Lowering the TTL of the hot key to one second", "Зменшення TTL гарячого ключа до однієї секунди"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "invalidate",
        L(
          "With cache-aside, what is the usual safe order when updating a record?",
          "Який зазвичай безпечний порядок під час оновлення запису з cache-aside?",
        ),
        [
          L("Update the cache, then the database", "Оновити кеш, потім базу"),
          L("Update the database, then delete the cache key", "Оновити базу, потім видалити ключ із кешу"),
          L("Delete the database row, then the cache", "Видалити рядок бази, потім кеш"),
          L("Only update the cache", "Оновити лише кеш"),
        ],
        "b",
      ),
      q(
        "cdn-dynamic",
        L("Which response should NOT be cached by a shared CDN?", "Яку відповідь НЕ можна кешувати на спільному CDN?"),
        [
          L("A product image with a hashed file name", "Зображення товару з хешем у назві файлу"),
          L("A public blog article", "Публічна стаття блогу"),
          L("The signed-in user's account page", "Сторінка акаунта користувача, що увійшов"),
          L("A JavaScript bundle", "JavaScript-бандл"),
        ],
        "c",
      ),
      q(
        "immutable",
        L(
          "How do you deploy a new version of app.js cached with Cache-Control: max-age=31536000, immutable?",
          "Як розгорнути нову версію app.js, закешованого з Cache-Control: max-age=31536000, immutable?",
        ),
        [
          L("Purge every CDN node and every browser", "Очистити кожен вузол CDN і кожен браузер"),
          L("Publish it under a new URL", "Опублікувати під новим URL"),
          L("Wait a year", "Чекати рік"),
          L("Lower max-age on the old file", "Зменшити max-age у старого файлу"),
        ],
        "b",
        L("Publish it under a new URL, e.g. app.3f9a1c.js, and reference that from the HTML", "Опублікувати його за новою адресою, наприклад app.3f9a1c.js, і посилатися на неї з HTML"),
      ),
      q(
        "lru",
        L(
          "An LRU cache of size 2 receives: set A, set B, get A, set C. What is evicted?",
          "LRU-кеш розміром 2 отримує: set A, set B, get A, set C. Що витісняється?",
        ),
        [L("A", "A"), L("B", "B"), L("C", "C"), L("Nothing", "Нічого")],
        "b",
      ),
    ]),
  ],
};
