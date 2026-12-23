import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const networkStorageModule: ModuleDef = {
  slug: "network-storage",
  title: L("Network, storage and workers", "Мережа, сховища та воркери"),
  slides: [
    lecture("fetch-api", L("fetch in practice", "fetch на практиці")),
    lecture("storage", L("Cookies, localStorage and IndexedDB", "Cookies, localStorage та IndexedDB")),
    lecture("workers-realtime", L("Workers, WebSocket and binary data", "Воркери, WebSocket і бінарні дані")),
    jsPractice({
      slug: "http-client",
      title: L("Practice: An HTTP client with cache", "Практика: HTTP-клієнт із кешем"),
      starter: `function createClient(fetchFn) {
  return {
    async get(url) {
      const response = await fetchFn(url);
      return response.json();
    },
  };
}

let calls = 0;
let broken = true;
async function fakeFetch(url) {
  calls++;
  await new Promise((r) => setTimeout(r, 5));
  if (url === "/broken" && broken) return { ok: false, status: 500, json: async () => ({ error: true }) };
  return { ok: true, status: 200, json: async () => ({ url }) };
}

const api = createClient(fakeFetch);
const [a, b] = await Promise.all([api.get("/a"), api.get("/a")]);
console.log(a, b, "calls:", calls);
await api.get("/a");
console.log("calls:", calls);
await api.get("/broken").catch((e) => console.log(e.message));
broken = false;
console.log(await api.get("/broken"), "calls:", calls);
`,
      solution: `function createClient(fetchFn) {
  const cache = new Map();

  async function load(url) {
    const response = await fetchFn(url);
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    return response.json();
  }

  return {
    get(url) {
      if (!cache.has(url)) {
        const promise = load(url);
        cache.set(url, promise);
        promise.catch(() => cache.delete(url));
      }
      return cache.get(url);
    },
  };
}

let calls = 0;
let broken = true;
async function fakeFetch(url) {
  calls++;
  await new Promise((r) => setTimeout(r, 5));
  if (url === "/broken" && broken) return { ok: false, status: 500, json: async () => ({ error: true }) };
  return { ok: true, status: 200, json: async () => ({ url }) };
}

const api = createClient(fakeFetch);
const [a, b] = await Promise.all([api.get("/a"), api.get("/a")]);
console.log(a, b, "calls:", calls);
await api.get("/a");
console.log("calls:", calls);
await api.get("/broken").catch((e) => console.log(e.message));
broken = false;
console.log(await api.get("/broken"), "calls:", calls);
`,
      expectedOutput: "{ url: '/a' } { url: '/a' } calls: 1\ncalls: 1\nHTTP 500\n{ url: '/broken' } calls: 3\n",
    }),
    jsPractice({
      slug: "storage-ttl",
      title: L("Practice: Storage with an expiry time", "Практика: Сховище з терміном придатності"),
      starter: `function createStore(storage, now) {
  return {
    set(key, value, ttl) {
      storage.setItem(key, value);
      return true;
    },
    get(key, fallback = null) {
      return storage.getItem(key) ?? fallback;
    },
  };
}

const data = new Map();
const fakeStorage = {
  getItem: (k) => data.get(k) ?? null,
  setItem(k, v) {
    if (String(v).length > 100) throw new Error("QuotaExceeded");
    data.set(k, String(v));
  },
  removeItem: (k) => data.delete(k),
};
let time = 1000;
const store = createStore(fakeStorage, () => time);

console.log(store.set("user", { name: "Ann" }, 500), store.set("zero", 0));
console.log(store.get("user"), store.get("zero", "default"));
time = 1600;
console.log(store.get("user"), data.has("user"), store.get("zero"));
data.set("bad", "{oops");
console.log(store.get("bad", "fallback"), store.get("missing"));
console.log(store.set("big", "x".repeat(200)));
`,
      solution: `function createStore(storage, now) {
  return {
    set(key, value, ttl) {
      try {
        const expires = ttl === undefined ? null : now() + ttl;
        storage.setItem(key, JSON.stringify({ value, expires }));
        return true;
      } catch {
        return false;
      }
    },
    get(key, fallback = null) {
      const raw = storage.getItem(key);
      if (raw === null) return fallback;
      try {
        const { value, expires } = JSON.parse(raw);
        if (expires !== null && now() >= expires) {
          storage.removeItem(key);
          return fallback;
        }
        return value;
      } catch {
        return fallback;
      }
    },
  };
}

const data = new Map();
const fakeStorage = {
  getItem: (k) => data.get(k) ?? null,
  setItem(k, v) {
    if (String(v).length > 100) throw new Error("QuotaExceeded");
    data.set(k, String(v));
  },
  removeItem: (k) => data.delete(k),
};
let time = 1000;
const store = createStore(fakeStorage, () => time);

console.log(store.set("user", { name: "Ann" }, 500), store.set("zero", 0));
console.log(store.get("user"), store.get("zero", "default"));
time = 1600;
console.log(store.get("user"), data.has("user"), store.get("zero"));
data.set("bad", "{oops");
console.log(store.get("bad", "fallback"), store.get("missing"));
console.log(store.set("big", "x".repeat(200)));
`,
      expectedOutput: "true true\n{ name: 'Ann' } 0\nnull false 0\nfallback null\nfalse\n",
    }),
    quiz("network-quiz", L("Quiz: Network and storage", "Квіз: Мережа та сховища"), [
      q(
        "fetch-404",
        L("The server answers 404. What happens to the promise of `fetch`?", "Сервер відповів 404. Що станеться з промісом `fetch`?"),
        [
          L("It is fulfilled as usual", "Він виконається, як завжди"),
          L("It never settles", "Він ніколи не завершиться"),
          L("It is rejected", "Він відхилиться"),
          L("It is fulfilled with `null`", "Він виконається зі значенням `null`"),
        ],
        "a",
        L("It is fulfilled, and `response.ok` is `false`", "Він виконається, а `response.ok` буде `false`"),
      ),
      q(
        "cors-where",
        L("Where is a CORS error really fixed?", "Де насправді виправляють помилку CORS?"),
        [
          L("In JavaScript, with `mode: \"no-cors\"`", "У JavaScript, через `mode: \"no-cors\"`"),
          L("In CSS", "У CSS"),
          L("On the server, with a response header", "На сервері, заголовком відповіді"),
          L("In HTML, with a `<meta>` tag", "В HTML, тегом `<meta>`"),
        ],
        "c",
        L("On the server, with the `Access-Control-Allow-Origin` header", "На сервері, заголовком `Access-Control-Allow-Origin`"),
      ),
      q(
        "token",
        L("Where is it safest to keep a session token in a browser?", "Де у браузері найбезпечніше тримати токен сесії?"),
        [
          L("In `localStorage`", "У `localStorage`"),
          L("In an `HttpOnly` cookie", "У cookie `HttpOnly`"),
          L("In a `data-` attribute", "В атрибуті `data-`"),
          L("In the URL", "В URL"),
        ],
        "b",
        L("In an `HttpOnly; Secure; SameSite` cookie", "У cookie з `HttpOnly; Secure; SameSite`"),
      ),
      q(
        "ls-types",
        L("What does `localStorage.setItem(\"a\", { x: 1 })` store?", "Що збереже `localStorage.setItem(\"a\", { x: 1 })`?"),
        [
          L("The JSON `{\"x\":1}`", "JSON `{\"x\":1}`"),
          L("An error", "Помилка"),
          L("The object `{ x: 1 }`", "Об'єкт `{ x: 1 }`"),
          L("The string `\"[object Object]\"`", "Рядок `\"[object Object]\"`"),
        ],
        "d",
      ),
      q(
        "worker-dom",
        L("What can't a Web Worker do?", "Чого не може Web Worker?"),
        [
          L("Use `fetch`", "Користуватися `fetch`"),
          L("Do calculations", "Робити обчислення"),
          L("Access the DOM", "Звертатися до DOM"),
          L("Run timers", "Запускати таймери"),
        ],
        "c",
      ),
      q(
        "sse-ws",
        L("You only need to push notifications from the server to the page. What is the simplest choice?", "Треба лише надсилати сповіщення із сервера на сторінку. Що найпростіше?"),
        [
          L("WebRTC", "WebRTC"),
          L("Server-Sent Events", "Server-Sent Events"),
          L("WebSocket", "WebSocket"),
          L("An `iframe`", "`iframe`"),
        ],
        "b",
      ),
      q(
        "origin",
        L("Which addresses have a different origin from `https://site.ua/page`?", "Які адреси мають інше джерело (origin), ніж `https://site.ua/page`?"),
        [
          L("`https://site.ua/other`", "`https://site.ua/other`"),
          L("`https://api.site.ua/page`", "`https://api.site.ua/page`"),
          L("`http://site.ua/page`", "`http://site.ua/page`"),
          L("`https://site.ua:8080/page`", "`https://site.ua:8080/page`"),
        ],
        ["b","c","d"],
      ),
      q(
        "post-retry",
        L("Why is it dangerous to retry a POST automatically?", "Чому небезпечно автоматично повторювати POST?"),
        [
          L("The browser forbids it", "Браузер це забороняє"),
          L("The body is lost", "Тіло загубиться"),
          L("POST is always slow", "POST завжди повільний"),
          L("The order may double", "Можливий дубль"),
        ],
        "d",
        L("The first attempt may have worked, and the order would be created twice", "Перша спроба могла спрацювати, і замовлення створиться двічі"),
      ),
    ]),
  ],
};
