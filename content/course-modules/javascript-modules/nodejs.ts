import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const nodejsModule: ModuleDef = {
  slug: "nodejs",
  title: L("JavaScript on the server: Node.js", "JavaScript на сервері: Node.js"),
  slides: [
    lecture("node-basics", L("Node.js from scratch", "Node.js з нуля")),
    lecture("node-http-streams", L("HTTP servers and streams", "HTTP-сервери та потоки")),
    jsPractice({
      slug: "cli-args",
      title: L("Practice: Command-line arguments", "Практика: Аргументи командного рядка"),
      starter: `function parseArgs(argv) {
  return { options: {}, files: argv };
}

for (const line of [
  "--port=8080 --host localhost app.js",
  "-vf --no-color --watch",
  "--tag a --tag=b --tag c one.txt",
  "--dry --out dist -- --not-an-option -x",
  "--url=http://x.ua/?a=b",
]) {
  console.log(parseArgs(line.split(" ")));
}
`,
      solution: `function parseArgs(argv) {
  const options = {};
  const files = [];
  const set = (name, value) => {
    if (!Object.hasOwn(options, name)) options[name] = value;
    else options[name] = [options[name], value].flat();
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--") {
      files.push(...argv.slice(i + 1));
      break;
    }
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      const name = arg.slice(2, eq === -1 ? undefined : eq);
      const next = argv[i + 1];
      if (eq !== -1) set(name, arg.slice(eq + 1));
      else if (name.startsWith("no-")) set(name.slice(3), false);
      else if (next !== undefined && !next.startsWith("-")) {
        set(name, next);
        i++;
      } else set(name, true);
    } else if (arg.startsWith("-") && arg.length > 1) {
      for (const flag of arg.slice(1)) set(flag, true);
    } else {
      files.push(arg);
    }
  }
  return { options, files };
}

for (const line of [
  "--port=8080 --host localhost app.js",
  "-vf --no-color --watch",
  "--tag a --tag=b --tag c one.txt",
  "--dry --out dist -- --not-an-option -x",
  "--url=http://x.ua/?a=b",
]) {
  console.log(parseArgs(line.split(" ")));
}
`,
      expectedOutput: "{ options: { port: '8080', host: 'localhost' }, files: [ 'app.js' ] }\n{ options: { v: true, f: true, color: false, watch: true }, files: [] }\n{ options: { tag: [ 'a', 'b', 'c' ] }, files: [ 'one.txt' ] }\n{\n  options: { dry: true, out: 'dist' },\n  files: [ '--not-an-option', '-x' ]\n}\n{ options: { url: 'http://x.ua/?a=b' }, files: [] }\n",
    }),
    jsPractice({
      slug: "stream-lines",
      title: L("Practice: Lines from a stream", "Практика: Рядки з потоку"),
      starter: `async function* lines(chunks) {}

async function stats(chunks) {
  return { total: 0, errors: 0, slowest: null };
}

async function* source(text, size) {
  const bytes = new TextEncoder().encode(text);
  for (let i = 0; i < bytes.length; i += size) {
    await null;
    yield bytes.slice(i, i + size);
  }
}

const log = "200 / 15ms\\n500 /pay 120ms\\n\\n200 /пошук 340ms\\n503 /api 7ms";
for await (const line of lines(source(log, 7))) console.log(JSON.stringify(line));
console.log(await stats(source(log, 1)));
console.log(await stats(source("", 5)));
`,
      solution: `async function* lines(chunks) {
  const decoder = new TextDecoder();
  let tail = "";
  for await (const chunk of chunks) {
    tail += decoder.decode(chunk, { stream: true });
    const parts = tail.split("\\n");
    tail = parts.pop();
    for (const line of parts) if (line) yield line;
  }
  tail += decoder.decode();
  if (tail) yield tail;
}

async function stats(chunks) {
  let total = 0;
  let errors = 0;
  let slowest = null;
  let worst = -1;
  for await (const line of lines(chunks)) {
    const [status, path, time] = line.split(" ");
    total++;
    if (Number(status) >= 500) errors++;
    const ms = parseInt(time, 10);
    if (ms > worst) {
      worst = ms;
      slowest = path;
    }
  }
  return { total, errors, slowest };
}

async function* source(text, size) {
  const bytes = new TextEncoder().encode(text);
  for (let i = 0; i < bytes.length; i += size) {
    await null;
    yield bytes.slice(i, i + size);
  }
}

const log = "200 / 15ms\\n500 /pay 120ms\\n\\n200 /пошук 340ms\\n503 /api 7ms";
for await (const line of lines(source(log, 7))) console.log(JSON.stringify(line));
console.log(await stats(source(log, 1)));
console.log(await stats(source("", 5)));
`,
      expectedOutput: "\"200 / 15ms\"\n\"500 /pay 120ms\"\n\"200 /пошук 340ms\"\n\"503 /api 7ms\"\n{ total: 4, errors: 2, slowest: '/пошук' }\n{ total: 0, errors: 0, slowest: null }\n",
    }),
    jsPractice({
      slug: "mini-express",
      title: L("Practice: A tiny web framework", "Практика: Маленький вебфреймворк"),
      starter: `function createApi() {
  return {
    get(path, handler) {},
    post(path, handler) {},
    async handle({ method, path, body }) {
      return { status: 404, body: { error: "not found" } };
    },
  };
}

const users = new Map([["1", { name: "Ann" }]]);
const api = createApi();
api.get("/users/:id", async ({ params }) => {
  const user = users.get(params.id);
  if (!user) throw Object.assign(new Error("no such user"), { status: 404 });
  return user;
});
api.post("/users", ({ body }) => {
  if (!body?.name) throw Object.assign(new Error("name is required"), { status: 400 });
  const id = String(users.size + 1);
  users.set(id, body);
  return { status: 201, body: { id } };
});
api.get("/crash", () => {
  throw new Error("password=123 leaked");
});

for (const request of [
  { method: "GET", path: "/users/1" },
  { method: "GET", path: "/users/99" },
  { method: "POST", path: "/users", body: { name: "Bob" } },
  { method: "POST", path: "/users", body: {} },
  { method: "POST", path: "/users/1" },
  { method: "GET", path: "/crash" },
  { method: "GET", path: "/nowhere" },
]) {
  const { status, body } = await api.handle(request);
  console.log(request.method, request.path, "->", status, body);
}
`,
      solution: `function createApi() {
  const routes = [];
  const split = (path) => path.split("/").filter(Boolean);

  function match(pattern, parts) {
    if (pattern.length !== parts.length) return null;
    const params = {};
    for (let i = 0; i < pattern.length; i++) {
      if (pattern[i].startsWith(":")) params[pattern[i].slice(1)] = parts[i];
      else if (pattern[i] !== parts[i]) return null;
    }
    return params;
  }

  const add = (method) => (path, handler) => {
    routes.push({ method, pattern: split(path), handler });
  };

  return {
    get: add("GET"),
    post: add("POST"),
    async handle({ method, path, body }) {
      const parts = split(path);
      const found = routes
        .map((route) => ({ ...route, params: match(route.pattern, parts) }))
        .filter((route) => route.params);
      if (found.length === 0) return { status: 404, body: { error: "not found" } };
      const route = found.find((r) => r.method === method);
      if (!route) return { status: 405, body: { error: "method not allowed" } };

      try {
        const result = await route.handler({ params: route.params, body });
        return typeof result?.status === "number" ? result : { status: 200, body: result };
      } catch (error) {
        if (typeof error.status === "number") return { status: error.status, body: { error: error.message } };
        return { status: 500, body: { error: "internal error" } };
      }
    },
  };
}

const users = new Map([["1", { name: "Ann" }]]);
const api = createApi();
api.get("/users/:id", async ({ params }) => {
  const user = users.get(params.id);
  if (!user) throw Object.assign(new Error("no such user"), { status: 404 });
  return user;
});
api.post("/users", ({ body }) => {
  if (!body?.name) throw Object.assign(new Error("name is required"), { status: 400 });
  const id = String(users.size + 1);
  users.set(id, body);
  return { status: 201, body: { id } };
});
api.get("/crash", () => {
  throw new Error("password=123 leaked");
});

for (const request of [
  { method: "GET", path: "/users/1" },
  { method: "GET", path: "/users/99" },
  { method: "POST", path: "/users", body: { name: "Bob" } },
  { method: "POST", path: "/users", body: {} },
  { method: "POST", path: "/users/1" },
  { method: "GET", path: "/crash" },
  { method: "GET", path: "/nowhere" },
]) {
  const { status, body } = await api.handle(request);
  console.log(request.method, request.path, "->", status, body);
}
`,
      expectedOutput: "GET /users/1 -> 200 { name: 'Ann' }\nGET /users/99 -> 404 { error: 'no such user' }\nPOST /users -> 201 { id: '2' }\nPOST /users -> 400 { error: 'name is required' }\nPOST /users/1 -> 405 { error: 'method not allowed' }\nGET /crash -> 500 { error: 'internal error' }\nGET /nowhere -> 404 { error: 'not found' }\n",
    }),
    quiz("node-quiz", L("Quiz: Node.js", "Квіз: Node.js"), [
      q(
        "node-host",
        L("What exists in Node.js but not in a browser?", "Що є в Node.js, але немає у браузері?"),
        [
          L("`setTimeout`", "`setTimeout`"),
          L("`node:fs`", "`node:fs`"),
          L("`fetch`", "`fetch`"),
          L("`process.argv`", "`process.argv`"),
        ],
        ["b","d"],
      ),
      q(
        "block-loop",
        L("A request handler runs a 5-second loop. What happens to the other users?", "Обробник запиту 5 секунд крутить цикл. Що буде з рештою користувачів?"),
        [
          L("The server restarts", "Сервер перезапускається"),
          L("They are served by other threads", "Їх обслуговують інші потоки"),
          L("They all wait", "Усі чекають"),
          L("They get a 404", "Вони отримують 404"),
        ],
        "c",
      ),
      q(
        "env-bool",
        L("The environment has `DEBUG=false`. What is `Boolean(process.env.DEBUG)`?", "У середовищі `DEBUG=false`. Чому дорівнює `Boolean(process.env.DEBUG)`?"),
        [
          L("`false`", "`false`"),
          L("`undefined`", "`undefined`"),
          L("`true`", "`true`"),
          L("An error", "Помилка"),
        ],
        "c",
        L("`true`: it is a non-empty string", "`true`: це непорожній рядок"),
      ),
      q(
        "backpressure",
        L("What is backpressure?", "Що таке backpressure?"),
        [
          L("Repeating a failed request", "Повторення невдалого запиту"),
          L("Pausing a source that's too fast", "Стримування швидкого джерела"),
          L("The memory limit of a process", "Обмеження пам'яті процесу"),
          L("Compressing data", "Стискання даних"),
        ],
        "b",
        L("Pausing a fast source so that a slow receiver keeps up", "Призупинення швидкого джерела, щоб повільний приймач устигав"),
      ),
      q(
        "status-code",
        L("A user is logged in but isn't allowed to see somebody else's order. Which status fits?", "Користувач увійшов, але не має права бачити чуже замовлення. Який статус підходить?"),
        [
          L("400", "400"),
          L("401", "401"),
          L("403", "403"),
          L("500", "500"),
        ],
        "c",
      ),
      q(
        "secrets-env",
        L("Where should a database password be kept?", "Де має зберігатися пароль до бази?"),
        [
          L("In a comment", "У коментарі"),
          L("In a constant in the code", "У константі в коді"),
          L("In `package.json`", "У `package.json`"),
          L("In an environment variable", "У змінній середовища"),
        ],
        "d",
        L("In an environment variable, outside the repository", "У змінній середовища, поза репозиторієм"),
      ),
      q(
        "tick-order",
        L("In which order does Node run these callbacks?", "У якому порядку Node виконає ці колбеки?"),
        [
          L("In the order they are written", "У порядку запису"),
          L("A promise's `then` → `setTimeout` → `process.nextTick`", "`then` проміса → `setTimeout` → `process.nextTick`"),
          L("`process.nextTick` → a promise's `then` → `setTimeout`", "`process.nextTick` → `then` проміса → `setTimeout`"),
          L("`setTimeout` → a promise's `then` → `process.nextTick`", "`setTimeout` → `then` проміса → `process.nextTick`"),
        ],
        "c",
      ),
    ]),
  ],
};
