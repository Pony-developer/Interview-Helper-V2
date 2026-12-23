import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const webAppsModule: ModuleDef = {
  slug: "web-apps",
  title: L("Web applications: routing, components, offline", "Вебзастосунки: маршрути, компоненти, офлайн"),
  slides: [
    lecture("spa-routing", L("URL, history and routing", "URL, історія та маршрутизація")),
    lecture("web-components-animation", L("Web components and animation", "Вебкомпоненти та анімація")),
    lecture("pwa-offline", L("Offline work and service workers", "Офлайн і service worker")),
    jsPractice({
      slug: "router",
      title: L("Practice: A router", "Практика: Маршрутизатор"),
      starter: `function createRouter() {
  return {
    add(pattern, name) {
      return this;
    },
    match(url) {
      return null;
    },
  };
}

const router = createRouter()
  .add("/", "home")
  .add("/users/new", "createUser")
  .add("/users/:id", "user")
  .add("/users/:id/posts/:post", "post")
  .add("/files/*", "files");

for (const url of ["/", "/users/new", "/users/42/?tab=info#top", "/users/7/posts/%D1%97%D0%B6", "/files/a/b.txt", "/files", "/nope", "/users"]) {
  console.log(url, router.match(url));
}
`,
      solution: `function createRouter() {
  const routes = [];
  const split = (path) => path.split("/").filter(Boolean);

  function matchParts(pattern, parts) {
    const params = {};
    for (let i = 0; i < pattern.length; i++) {
      const p = pattern[i];
      if (p === "*") {
        params.rest = parts.slice(i).map(decodeURIComponent).join("/");
        return params;
      }
      if (i >= parts.length) return null;
      if (p.startsWith(":")) params[p.slice(1)] = decodeURIComponent(parts[i]);
      else if (p !== parts[i]) return null;
    }
    return pattern.length === parts.length ? params : null;
  }

  return {
    add(pattern, name) {
      routes.push({ parts: split(pattern), name });
      return this;
    },
    match(url) {
      const { pathname, searchParams } = new URL(url, "https://any.host");
      const parts = split(pathname);
      for (const route of routes) {
        const params = matchParts(route.parts, parts);
        if (params) return { name: route.name, params, query: Object.fromEntries(searchParams) };
      }
      return null;
    },
  };
}

const router = createRouter()
  .add("/", "home")
  .add("/users/new", "createUser")
  .add("/users/:id", "user")
  .add("/users/:id/posts/:post", "post")
  .add("/files/*", "files");

for (const url of ["/", "/users/new", "/users/42/?tab=info#top", "/users/7/posts/%D1%97%D0%B6", "/files/a/b.txt", "/files", "/nope", "/users"]) {
  console.log(url, router.match(url));
}
`,
      expectedOutput: "/ { name: 'home', params: {}, query: {} }\n/users/new { name: 'createUser', params: {}, query: {} }\n/users/42/?tab=info#top { name: 'user', params: { id: '42' }, query: { tab: 'info' } }\n/users/7/posts/%D1%97%D0%B6 { name: 'post', params: { id: '7', post: 'їж' }, query: {} }\n/files/a/b.txt { name: 'files', params: { rest: 'a/b.txt' }, query: {} }\n/files { name: 'files', params: { rest: '' }, query: {} }\n/nope null\n/users null\n",
    }),
    jsPractice({
      slug: "cache-strategies",
      title: L("Practice: Offline strategies", "Практика: Стратегії офлайну"),
      starter: `async function cacheFirst(key, cache, network) {
  return network(key);
}

async function networkFirst(key, cache, network) {
  return network(key);
}

async function staleWhileRevalidate(key, cache, network) {
  return network(key);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let version = 1;
let online = true;
const network = async (key) => {
  await wait(5);
  if (!online) throw new Error("offline");
  return \`\${key} v\${version}\`;
};

const a = new Map();
console.log(await cacheFirst("app.js", a, network));
version = 2;
console.log(await cacheFirst("app.js", a, network));

const b = new Map();
console.log(await networkFirst("news", b, network));
online = false;
console.log(await networkFirst("news", b, network));
await networkFirst("other", b, network).catch((e) => console.log("error:", e.message));

const c = new Map([["list", "list v1"]]);
console.log(await staleWhileRevalidate("list", c, network));
await wait(20);
online = true;
console.log(await staleWhileRevalidate("list", c, network));
await wait(20);
console.log(await staleWhileRevalidate("list", c, network), await staleWhileRevalidate("new", c, network));
`,
      solution: `async function load(key, cache, network) {
  const answer = await network(key);
  cache.set(key, answer);
  return answer;
}

async function cacheFirst(key, cache, network) {
  return cache.has(key) ? cache.get(key) : load(key, cache, network);
}

async function networkFirst(key, cache, network) {
  try {
    return await load(key, cache, network);
  } catch (error) {
    if (cache.has(key)) return cache.get(key);
    throw error;
  }
}

async function staleWhileRevalidate(key, cache, network) {
  const fresh = load(key, cache, network);
  if (!cache.has(key)) return fresh;
  fresh.catch(() => {});
  return cache.get(key);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let version = 1;
let online = true;
const network = async (key) => {
  await wait(5);
  if (!online) throw new Error("offline");
  return \`\${key} v\${version}\`;
};

const a = new Map();
console.log(await cacheFirst("app.js", a, network));
version = 2;
console.log(await cacheFirst("app.js", a, network));

const b = new Map();
console.log(await networkFirst("news", b, network));
online = false;
console.log(await networkFirst("news", b, network));
await networkFirst("other", b, network).catch((e) => console.log("error:", e.message));

const c = new Map([["list", "list v1"]]);
console.log(await staleWhileRevalidate("list", c, network));
await wait(20);
online = true;
console.log(await staleWhileRevalidate("list", c, network));
await wait(20);
console.log(await staleWhileRevalidate("list", c, network), await staleWhileRevalidate("new", c, network));
`,
      expectedOutput: "app.js v1\napp.js v1\nnews v2\nnews v2\nerror: offline\nlist v1\nlist v1\nlist v2 new v2\n",
    }),
    jsPractice({
      slug: "keyframes",
      title: L("Practice: Animation by keyframes", "Практика: Анімація за ключовими кадрами"),
      starter: `function timeline(frames, easing = (t) => t) {
  return (time) => ({});
}

const frames = [
  { at: 100, x: 0, opacity: 0 },
  { at: 300, x: 50, opacity: 1 },
  { at: 400, x: 50, opacity: 0.5 },
];
const linear = timeline(frames);
for (const t of [0, 100, 150, 200, 300, 350, 400, 999]) console.log(t, linear(t));
const eased = timeline(frames, (t) => t * t);
console.log(eased(200), eased(166));
`,
      solution: `function timeline(frames, easing = (t) => t) {
  const round = (n) => Math.round(n * 100) / 100;
  const values = ({ at, ...rest }) => rest;

  return (time) => {
    const last = frames[frames.length - 1];
    if (time <= frames[0].at) return values(frames[0]);
    if (time >= last.at) return values(last);

    const i = frames.findIndex((f) => f.at > time);
    const from = frames[i - 1];
    const to = frames[i];
    const k = easing((time - from.at) / (to.at - from.at));
    return Object.fromEntries(
      Object.entries(values(from)).map(([name, start]) => [name, round(start + (to[name] - start) * k)]),
    );
  };
}

const frames = [
  { at: 100, x: 0, opacity: 0 },
  { at: 300, x: 50, opacity: 1 },
  { at: 400, x: 50, opacity: 0.5 },
];
const linear = timeline(frames);
for (const t of [0, 100, 150, 200, 300, 350, 400, 999]) console.log(t, linear(t));
const eased = timeline(frames, (t) => t * t);
console.log(eased(200), eased(166));
`,
      expectedOutput: "0 { x: 0, opacity: 0 }\n100 { x: 0, opacity: 0 }\n150 { x: 12.5, opacity: 0.25 }\n200 { x: 25, opacity: 0.5 }\n300 { x: 50, opacity: 1 }\n350 { x: 50, opacity: 0.75 }\n400 { x: 50, opacity: 0.5 }\n999 { x: 50, opacity: 0.5 }\n{ x: 12.5, opacity: 0.25 } { x: 5.45, opacity: 0.11 }\n",
    }),
    quiz("web-apps-quiz", L("Quiz: Web applications", "Квіз: Вебзастосунки"), [
      q(
        "pushstate",
        L("What does `history.pushState(null, \"\", \"/cart\")` do?", "Що робить `history.pushState(null, \"\", \"/cart\")`?"),
        [
          L("Loads the page `/cart`", "Завантажує сторінку `/cart`"),
          L("Fires `popstate`", "Породжує `popstate`"),
          L("Changes only the address", "Змінює лише адресу"),
          L("Opens a new tab", "Відкриває нову вкладку"),
        ],
        "c",
        L("Changes the address without reloading the page", "Змінює адресу без перезавантаження сторінки"),
      ),
      q(
        "refresh-404",
        L("An SPA works, but refreshing `/goods/7` gives a 404. What has to be set up?", "SPA працює, але оновлення `/goods/7` дає 404. Що треба налаштувати?"),
        [
          L("A service worker", "Service worker"),
          L("CORS", "CORS"),
          L("Cookies", "Cookies"),
          L("Serving `index.html`", "Віддачу `index.html`"),
        ],
        "d",
        L("The server should return `index.html` for any address", "Сервер має віддавати `index.html` на будь-яку адресу"),
      ),
      q(
        "search-params",
        L("What does this print?\n\n```js\nconst p = new URLSearchParams(\"a=1&a=2&b=x%26y\");\nconsole.log(p.get(\"a\"), p.getAll(\"a\").length, p.get(\"b\"));\n```", "Що це надрукує?\n\n```js\nconst p = new URLSearchParams(\"a=1&a=2&b=x%26y\");\nconsole.log(p.get(\"a\"), p.getAll(\"a\").length, p.get(\"b\"));\n```"),
        [
          L("`1 1 x%26y`", "`1 1 x%26y`"),
          L("`2 2 x&y`", "`2 2 x&y`"),
          L("`1 2 x&y`", "`1 2 x&y`"),
          L("`1,2 2 x`", "`1,2 2 x`"),
        ],
        "c",
      ),
      q(
        "custom-name",
        L("Which name may a custom element have?", "Яке ім'я може мати власний елемент?"),
        [
          L("`usercard`", "`usercard`"),
          L("`user-card`", "`user-card`"),
          L("`UserCard`", "`UserCard`"),
          L("`user_card`", "`user_card`"),
        ],
        "b",
      ),
      q(
        "shadow",
        L("What is Shadow DOM for?", "Навіщо потрібен Shadow DOM?"),
        [
          L("To draw shadows", "Щоб малювати тіні"),
          L("To isolate a component's styles and markup", "Щоб ізолювати стилі та розмітку компонента"),
          L("To hide an element from the user", "Щоб сховати елемент від користувача"),
          L("To speed up JavaScript", "Щоб прискорити JavaScript"),
        ],
        "b",
      ),
      q(
        "frames-time",
        L("Why should an animation be computed from time and not from the number of frames?", "Чому анімацію рахують від часу, а не від кількості кадрів?"),
        [
          L("Frame rates differ", "Частота кадрів різна"),
          L("It saves memory", "Це економить пам'ять"),
          L("Time is always an integer", "Час завжди цілий"),
          L("Frames can't be counted", "Кадри неможливо порахувати"),
        ],
        "a",
        L("Screens have different refresh rates, and frames get skipped", "Екрани мають різну частоту, а кадри інколи пропускаються"),
      ),
      q(
        "swr",
        L("Which strategy answers at once from the cache and refreshes it in the background?", "Яка стратегія відповідає одразу з кешу, а у фоні його оновлює?"),
        [
          L("Cache first", "«Спершу кеш»"),
          L("Network only", "«Лише мережа»"),
          L("Stale while revalidate", "«Старе, поки оновлюємо»"),
          L("Network first", "«Спершу мережа»"),
        ],
        "c",
      ),
      q(
        "sw-dom",
        L("What can't a service worker do?", "Чого не може service worker?"),
        [
          L("Receive push notifications", "Отримувати push-сповіщення"),
          L("Store answers in a cache", "Зберігати відповіді в кеші"),
          L("Change the DOM of the page directly", "Напряму змінювати DOM сторінки"),
          L("Intercept requests", "Перехоплювати запити"),
        ],
        "c",
      ),
    ]),
  ],
};
