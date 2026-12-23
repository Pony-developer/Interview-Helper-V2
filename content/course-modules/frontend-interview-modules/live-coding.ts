import { check as cssCheck, cssPractice } from "../css-modules/shared";
import { check as htmlCheck, htmlPractice } from "../html-modules/shared";
import { jsPractice, L, lecture, q, quiz } from "../javascript-modules/shared";
import { tsPractice } from "../typescript-modules/shared";
import type { ModuleDef } from "../types";

/**
 * The live coding round: small tasks that fit into 15–25 minutes, the way they are asked at frontend interviews.
 * Expected outputs of the JavaScript and TypeScript practices are written by
 *   npx tsx scripts/verify-js-practice.ts --write
 */
export const liveCodingModule: ModuleDef = {
  slug: "live-coding",
  title: L("The live coding round", "Раунд live coding"),
  slides: [
    lecture("live-coding-round", L("How to pass a live coding round", "Як пройти раунд live coding")),
    jsPractice({
      slug: "live-classnames",
      title: L("Practice: classNames", "Практика: classNames"),
      starter: `function classNames(...args) {
  // your code
}

console.log(classNames("btn", "btn-primary"));
console.log(classNames("btn", { active: true, disabled: false }));
console.log(classNames("a", null, undefined, false, "", 0, "b"));
console.log(classNames(["card", ["card-lg", { shadow: 1 }]], "mt-4"));
console.log(classNames("col", 2));
console.log(JSON.stringify(classNames(null, { hidden: false }, [])));
`,
      solution: `function classNames(...args) {
  const out = [];
  for (const arg of args) {
    if (!arg) continue;
    if (Array.isArray(arg)) {
      const inner = classNames(...arg);
      if (inner) out.push(inner);
    } else if (typeof arg === "object") {
      for (const [name, on] of Object.entries(arg)) if (on) out.push(name);
    } else {
      out.push(arg);
    }
  }
  return out.join(" ");
}

console.log(classNames("btn", "btn-primary"));
console.log(classNames("btn", { active: true, disabled: false }));
console.log(classNames("a", null, undefined, false, "", 0, "b"));
console.log(classNames(["card", ["card-lg", { shadow: 1 }]], "mt-4"));
console.log(classNames("col", 2));
console.log(JSON.stringify(classNames(null, { hidden: false }, [])));
`,
      expectedOutput: "btn btn-primary\nbtn active\na b\ncard card-lg shadow mt-4\ncol 2\n\"\"\n",
    }),
    jsPractice({
      slug: "live-pagination",
      title: L("Practice: Page numbers with gaps", "Практика: Номери сторінок із пропусками"),
      starter: `function pageItems(current, total, siblings = 1) {
  // your code: an array of page numbers and "…"
}

const show = (...args) => console.log(pageItems(...args).join(" "));
show(1, 1);
show(3, 5);
show(1, 10);
show(5, 10);
show(4, 10);
show(10, 10);
show(10, 20, 2);
`,
      solution: `function pageItems(current, total, siblings = 1) {
  const pages = [];
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - current) <= siblings) pages.push(p);
  }
  const items = [];
  for (const page of pages) {
    const previous = items.at(-1);
    if (previous !== undefined) {
      if (page - previous === 2) items.push(previous + 1);
      else if (page - previous > 2) items.push("…");
    }
    items.push(page);
  }
  return items;
}

const show = (...args) => console.log(pageItems(...args).join(" "));
show(1, 1);
show(3, 5);
show(1, 10);
show(5, 10);
show(4, 10);
show(10, 10);
show(10, 20, 2);
`,
      expectedOutput: "1\n1 2 3 4 5\n1 2 … 10\n1 … 4 5 6 … 10\n1 2 3 4 5 … 10\n1 … 9 10\n1 … 8 9 10 11 12 … 20\n",
    }),
    jsPractice({
      slug: "live-set-in",
      title: L("Practice: Immutable update by path", "Практика: Незмінне оновлення за шляхом"),
      starter: `function setIn(source, path, value) {
  // your code
}

const state = {
  user: { name: "Ann", address: { city: "Kyiv" } },
  todos: [{ id: 1, done: false }, { id: 2, done: false }],
};

const moved = setIn(state, ["user", "address", "city"], "Lviv");
console.log(moved.user.address.city, state.user.address.city);
console.log(moved.todos === state.todos, moved.user === state.user);

const done = setIn(state, ["todos", 1, "done"], true);
console.log(Array.isArray(done.todos), JSON.stringify(done.todos));
console.log(done.todos[0] === state.todos[0], done.todos[1] === state.todos[1]);

console.log(JSON.stringify(setIn({}, ["filters", "tags", 0], "new")));
console.log(setIn(state, ["user", "name"], "Ann") === state);
`,
      solution: `function setIn(source, path, value) {
  if (path.length === 0) return value;
  const [key, ...rest] = path;
  const next = setIn(source?.[key], rest, value);
  if (source != null && Object.is(source[key], next)) return source;
  const copy = Array.isArray(source) || (source == null && typeof key === "number") ? [...(source ?? [])] : { ...source };
  copy[key] = next;
  return copy;
}

const state = {
  user: { name: "Ann", address: { city: "Kyiv" } },
  todos: [{ id: 1, done: false }, { id: 2, done: false }],
};

const moved = setIn(state, ["user", "address", "city"], "Lviv");
console.log(moved.user.address.city, state.user.address.city);
console.log(moved.todos === state.todos, moved.user === state.user);

const done = setIn(state, ["todos", 1, "done"], true);
console.log(Array.isArray(done.todos), JSON.stringify(done.todos));
console.log(done.todos[0] === state.todos[0], done.todos[1] === state.todos[1]);

console.log(JSON.stringify(setIn({}, ["filters", "tags", 0], "new")));
console.log(setIn(state, ["user", "name"], "Ann") === state);
`,
      expectedOutput: "Lviv Kyiv\ntrue false\ntrue [{\"id\":1,\"done\":false},{\"id\":2,\"done\":true}]\ntrue false\n{\"filters\":{\"tags\":[\"new\"]}}\ntrue\n",
    }),
    jsPractice({
      slug: "live-highlight",
      title: L("Practice: Highlight the search text", "Практика: Підсвітити шуканий текст"),
      starter: `function highlight(text, query) {
  // your code: [{ text, match }, …]
}

const show = (text, query) =>
  console.log(highlight(text, query).map((p) => (p.match ? \`[\${p.text}]\` : p.text)).join("|"));

show("React and react-dom", "react");
show("Price: 5.00 (or 5000)", "5.00");
show("C++ or C#?", "c++");
show("banana", "ana");
show("Nothing here", "vue");
show("Empty query", "  ");
`,
      solution: `function highlight(text, query) {
  const needle = query.trim();
  if (!needle) return [{ text, match: false }];
  const escaped = needle.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");
  return text
    .split(new RegExp(\`(\${escaped})\`, "gi"))
    .map((part, i) => ({ text: part, match: i % 2 === 1 }))
    .filter((part) => part.text !== "");
}

const show = (text, query) =>
  console.log(highlight(text, query).map((p) => (p.match ? \`[\${p.text}]\` : p.text)).join("|"));

show("React and react-dom", "react");
show("Price: 5.00 (or 5000)", "5.00");
show("C++ or C#?", "c++");
show("banana", "ana");
show("Nothing here", "vue");
show("Empty query", "  ");
`,
      expectedOutput: "[React]| and |[react]|-dom\nPrice: |[5.00]| (or 5000)\n[C++]| or C#?\nb|[ana]|na\nNothing here\nEmpty query\n",
    }),
    jsPractice({
      slug: "live-dedupe-requests",
      title: L("Practice: One request instead of three", "Практика: Один запит замість трьох"),
      starter: `function dedupe(fetcher) {
  // your code
  return fetcher;
}

let calls = 0;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const loadUser = dedupe(async (id) => {
  calls++;
  await wait(10);
  if (id === "bad") throw new Error("Not found");
  return { id };
});

const [a, b, c] = await Promise.all([loadUser("1"), loadUser("1"), loadUser("2")]);
console.log("calls:", calls, "same:", a === b, "other:", c.id);

await loadUser("1");
console.log("calls after it settled:", calls);

const failed = await Promise.allSettled([loadUser("bad"), loadUser("bad")]);
console.log(failed.map((r) => r.reason?.message).join(", "), "calls:", calls);

await loadUser("bad").catch(() => {});
console.log("a failure is not remembered:", calls);
`,
      solution: `function dedupe(fetcher) {
  const inFlight = new Map();
  return (key) => {
    const running = inFlight.get(key);
    if (running) return running;
    const request = Promise.resolve(fetcher(key)).finally(() => inFlight.delete(key));
    inFlight.set(key, request);
    return request;
  };
}

let calls = 0;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const loadUser = dedupe(async (id) => {
  calls++;
  await wait(10);
  if (id === "bad") throw new Error("Not found");
  return { id };
});

const [a, b, c] = await Promise.all([loadUser("1"), loadUser("1"), loadUser("2")]);
console.log("calls:", calls, "same:", a === b, "other:", c.id);

await loadUser("1");
console.log("calls after it settled:", calls);

const failed = await Promise.allSettled([loadUser("bad"), loadUser("bad")]);
console.log(failed.map((r) => r.reason?.message).join(", "), "calls:", calls);

await loadUser("bad").catch(() => {});
console.log("a failure is not remembered:", calls);
`,
      expectedOutput: "calls: 2 same: true other: 2\ncalls after it settled: 3\nNot found, Not found calls: 4\na failure is not remembered: 5\n",
    }),
    jsPractice({
      slug: "live-compare-versions",
      title: L("Practice: Compare versions", "Практика: Порівняти версії"),
      starter: `function compareVersions(a, b) {
  // your code: a negative number, 0 or a positive number
}

console.log(Math.sign(compareVersions("1.10.0", "1.9.3")));
console.log(Math.sign(compareVersions("2.0", "2.0.0")));
console.log(Math.sign(compareVersions("3.0.0-beta", "3.0.0")));
console.log(["1.2.10", "1.2.9", "1.2.9-rc", "0.9", "1.10"].sort(compareVersions).join(" < "));
`,
      solution: `function parse(version) {
  const [numbers, tag = ""] = version.split("-");
  return { numbers: numbers.split(".").map(Number), tag };
}

function compareVersions(a, b) {
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < Math.max(x.numbers.length, y.numbers.length); i++) {
    const diff = (x.numbers[i] ?? 0) - (y.numbers[i] ?? 0);
    if (diff !== 0) return diff;
  }
  if (x.tag === y.tag) return 0;
  if (!x.tag) return 1;
  if (!y.tag) return -1;
  return x.tag < y.tag ? -1 : 1;
}

console.log(Math.sign(compareVersions("1.10.0", "1.9.3")));
console.log(Math.sign(compareVersions("2.0", "2.0.0")));
console.log(Math.sign(compareVersions("3.0.0-beta", "3.0.0")));
console.log(["1.2.10", "1.2.9", "1.2.9-rc", "0.9", "1.10"].sort(compareVersions).join(" < "));
`,
      expectedOutput: "1\n0\n-1\n0.9 < 1.2.9-rc < 1.2.9 < 1.2.10 < 1.10\n",
    }),
    tsPractice({
      slug: "live-remote-data",
      title: L("Practice: A reducer for loading data", "Практика: Редюсер для завантаження даних"),
      starter: `type State<T> =
  | { status: "idle" }
  | { status: "loading"; requestId: number; previous?: T }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

type Action<T> =
  | { type: "start"; requestId: number }
  | { type: "resolve"; requestId: number; data: T }
  | { type: "reject"; requestId: number; message: string };

function reducer<T>(state: State<T>, action: Action<T>): State<T> {
  // your code
  return state;
}

const run = (...actions: Action<string[]>[]) =>
  console.log(JSON.stringify(actions.reduce<State<string[]>>(reducer, { status: "idle" })));

run({ type: "start", requestId: 1 });
run({ type: "start", requestId: 1 }, { type: "resolve", requestId: 1, data: ["a"] });
run({ type: "start", requestId: 1 }, { type: "reject", requestId: 1, message: "Offline" });
run({ type: "start", requestId: 1 }, { type: "start", requestId: 2 }, { type: "resolve", requestId: 1, data: ["old"] });
run({ type: "start", requestId: 1 }, { type: "resolve", requestId: 1, data: ["a"] }, { type: "start", requestId: 2 });
run({ type: "resolve", requestId: 1, data: ["late"] });
`,
      solution: `type State<T> =
  | { status: "idle" }
  | { status: "loading"; requestId: number; previous?: T }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

type Action<T> =
  | { type: "start"; requestId: number }
  | { type: "resolve"; requestId: number; data: T }
  | { type: "reject"; requestId: number; message: string };

function reducer<T>(state: State<T>, action: Action<T>): State<T> {
  if (action.type === "start") {
    const previous = state.status === "success" ? state.data : state.status === "loading" ? state.previous : undefined;
    return { status: "loading", requestId: action.requestId, ...(previous === undefined ? {} : { previous }) };
  }
  // An answer counts only while its own request is the current one.
  if (state.status !== "loading" || state.requestId !== action.requestId) return state;
  return action.type === "resolve" ? { status: "success", data: action.data } : { status: "error", message: action.message };
}

const run = (...actions: Action<string[]>[]) =>
  console.log(JSON.stringify(actions.reduce<State<string[]>>(reducer, { status: "idle" })));

run({ type: "start", requestId: 1 });
run({ type: "start", requestId: 1 }, { type: "resolve", requestId: 1, data: ["a"] });
run({ type: "start", requestId: 1 }, { type: "reject", requestId: 1, message: "Offline" });
run({ type: "start", requestId: 1 }, { type: "start", requestId: 2 }, { type: "resolve", requestId: 1, data: ["old"] });
run({ type: "start", requestId: 1 }, { type: "resolve", requestId: 1, data: ["a"] }, { type: "start", requestId: 2 });
run({ type: "resolve", requestId: 1, data: ["late"] });
`,
      expectedOutput: "{\"status\":\"loading\",\"requestId\":1}\n{\"status\":\"success\",\"data\":[\"a\"]}\n{\"status\":\"error\",\"message\":\"Offline\"}\n{\"status\":\"loading\",\"requestId\":2}\n{\"status\":\"loading\",\"requestId\":2,\"previous\":[\"a\"]}\n{\"status\":\"idle\"}\n",
    }),
    tsPractice({
      slug: "live-query-params",
      title: L("Practice: Filters in the URL", "Практика: Фільтри в URL"),
      starter: `type Filters = { search: string; page: number; inStock: boolean };

const defaults: Filters = { search: "", page: 1, inStock: false };

function parseFilters<T extends Record<string, string | number | boolean>>(query: string, defaults: T): T {
  // your code
  return defaults;
}

function toQuery<T extends Record<string, string | number | boolean>>(filters: T, defaults: T): string {
  // your code
  return "";
}

console.log(parseFilters("?search=desk%20lamp&page=3&inStock=true", defaults));
console.log(parseFilters("?page=abc&inStock=maybe&utm_source=mail", defaults));
console.log(parseFilters("", defaults));
console.log(JSON.stringify(toQuery({ search: "a&b", page: 2, inStock: false }, defaults)));
console.log(JSON.stringify(toQuery(defaults, defaults)));
const filters: Filters = { search: "50% off", page: 4, inStock: true };
console.log(JSON.stringify(parseFilters(toQuery(filters, defaults), defaults)) === JSON.stringify(filters));
`,
      solution: `type Filters = { search: string; page: number; inStock: boolean };

const defaults: Filters = { search: "", page: 1, inStock: false };

function parseFilters<T extends Record<string, string | number | boolean>>(query: string, defaults: T): T {
  const params = new URLSearchParams(query);
  const result: Record<string, string | number | boolean> = { ...defaults };
  for (const [key, fallback] of Object.entries(defaults)) {
    const raw = params.get(key);
    if (raw === null) continue;
    if (typeof fallback === "number") {
      const value = Number(raw);
      if (raw.trim() !== "" && Number.isFinite(value)) result[key] = value;
    } else if (typeof fallback === "boolean") {
      if (raw === "true" || raw === "false") result[key] = raw === "true";
    } else {
      result[key] = raw;
    }
  }
  return result as T;
}

function toQuery<T extends Record<string, string | number | boolean>>(filters: T, defaults: T): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value !== defaults[key]) params.set(key, String(value));
  const query = params.toString();
  return query ? \`?\${query}\` : "";
}

console.log(parseFilters("?search=desk%20lamp&page=3&inStock=true", defaults));
console.log(parseFilters("?page=abc&inStock=maybe&utm_source=mail", defaults));
console.log(parseFilters("", defaults));
console.log(JSON.stringify(toQuery({ search: "a&b", page: 2, inStock: false }, defaults)));
console.log(JSON.stringify(toQuery(defaults, defaults)));
const filters: Filters = { search: "50% off", page: 4, inStock: true };
console.log(JSON.stringify(parseFilters(toQuery(filters, defaults), defaults)) === JSON.stringify(filters));
`,
      expectedOutput: "{ search: 'desk lamp', page: 3, inStock: true }\n{ search: '', page: 1, inStock: false }\n{ search: '', page: 1, inStock: false }\n\"?search=a%26b&page=2\"\n\"\"\ntrue\n",
    }),
    cssPractice({
      slug: "live-media-card",
      title: L("Practice: A card that turns on phones", "Практика: Картка, що перебудовується на телефоні"),
      html: `<article class="card">
  <div class="photo"></div>
  <div class="body">
    <h2>Desk lamp</h2>
    <p>Warm light, three levels of brightness, a cable of two metres.</p>
    <a class="buy" href="#">Buy</a>
  </div>
</article>
`,
      starter: `* { box-sizing: border-box; }
body { margin: 0; }
h2, p { margin: 0 0 12px; }
.photo { background: goldenrod; }
.card { background: whitesmoke; }
`,
      solution: `* { box-sizing: border-box; }
body { margin: 0; }
h2, p { margin: 0 0 12px; }
.photo { background: goldenrod; height: 160px; }
.card { background: whitesmoke; display: flex; flex-direction: column; }
.body { padding: 16px; }

@media (min-width: 600px) {
  .card { flex-direction: row; }
  .photo { flex: 0 0 200px; height: auto; }
  .body { flex: 1; min-width: 0; }
}
`,
      checks: [
        cssCheck("phone", L("Narrow screen: the photo is on top, as wide as the card and 160px high", "Вузький екран: фото згори, завширшки як картка і 160px заввишки"), "@400 width(.photo) = width(.card)", "@400 height(.photo) = 160", "@400 top(.body) = bottom(.photo)"),
        cssCheck("wide", L("From 600px: a 200px photo on the left, the text takes the rest", "Від 600px: фото 200px ліворуч, текст займає решту"), "@600 width(.photo) = 200", "@600 left(.body) = right(.photo)", "@600 right(.body) = right(.card)"),
        cssCheck("stretch", L("On a wide screen the photo is as high as the card", "На широкому екрані фото заввишки як картка"), "@800 height(.photo) = height(.card)"),
        cssCheck("padding", L("16px of padding around the text", "Відступ 16px навколо тексту"), ".body { padding-top: 16px; padding-right: 16px; padding-bottom: 16px; padding-left: 16px }"),
      ],
    }),
    cssPractice({
      slug: "live-app-shell",
      title: L("Practice: The app shell", "Практика: Каркас застосунку"),
      html: `<div class="app">
  <header>Orders</header>
  <main><p>Only one order today.</p></main>
  <footer>© 2027</footer>
</div>
`,
      starter: `* { box-sizing: border-box; }
body { margin: 0; }
header, footer { padding: 16px; background: midnightblue; color: white; }
main { padding: 16px; }
`,
      solution: `* { box-sizing: border-box; }
body { margin: 0; }
header, footer { padding: 16px; background: midnightblue; color: white; }
main { padding: 16px; flex: 1; width: 100%; max-width: 640px; margin-inline: auto; }
.app { display: flex; flex-direction: column; min-height: 100vh; }
header { position: sticky; top: 0; }
`,
      checks: [
        cssCheck("footer", L("With little content the footer is at the bottom of the window", "Коли вмісту мало, футер унизу вікна"), "bottom(footer) = vh"),
        cssCheck("main", L("The content fills the space between the header and the footer", "Вміст заповнює простір між шапкою і футером"), "top(main) = bottom(header)", "bottom(main) = top(footer)"),
        cssCheck("center", L("The content is at most 640px wide and centred", "Вміст не ширший за 640px і стоїть по центру"), "width(main) = 640", "left(main) = 80", "@400 width(main) = 400"),
        cssCheck("sticky", L("The header sticks to the top when the page scrolls", "Шапка прилипає до верху під час прокручування"), "header { position: sticky; top: 0px }"),
      ],
    }),
    htmlPractice({
      slug: "live-login-form",
      title: L("Practice: A login form that everyone can use", "Практика: Форма входу для всіх"),
      starter: `<h1>Sign in</h1>
<div>
  Email <input>
  Password <input>
  <div class="button">Sign in</div>
</div>
`,
      solution: `<h1>Sign in</h1>
<form action="/login" method="post">
  <p>
    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="username" required>
  </p>
  <p>
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" aria-describedby="password-error" aria-invalid="true" required>
    <span id="password-error">Wrong password. Try again.</span>
  </p>
  <button type="submit">Sign in</button>
</form>
`,
      checks: [
        htmlCheck("form", L("A form that sends a POST request to /login", "Форма, що надсилає POST-запит на /login"), "form[action='/login'][method='post' i]"),
        htmlCheck("labels", L("Both fields have a label", "Обидва поля мають label"), "2 form input", "labels(form input)", "2 form label"),
        htmlCheck("email", L("The email field: type, name, required, autocomplete \"username\"", "Поле пошти: type, name, required, autocomplete «username»"), "input[type=email][name=email][required][autocomplete=username]"),
        htmlCheck("password", L("The password field: type, name, required, autocomplete \"current-password\"", "Поле пароля: type, name, required, autocomplete «current-password»"), "input[type=password][name=password][required][autocomplete=current-password]"),
        htmlCheck("error", L("The error text is connected with the password field, and the field is marked as invalid", "Текст помилки пов'язано з полем пароля, а поле позначено як хибне"), "input[type=password][aria-describedby][aria-invalid=true]", "refs(input[type=password], aria-describedby)", "form ~ /wrong password/i"),
        htmlCheck("button", L("A real submit button", "Справжня кнопка надсилання"), "form button => :not([type=button]):not([type=reset])", "name(form button) ~ /sign in/i", "! .button"),
      ],
    }),
    htmlPractice({
      slug: "live-confirm-dialog",
      title: L("Practice: A confirmation dialog", "Практика: Діалог підтвердження"),
      starter: `<div class="modal">
  <div class="title">Delete the order?</div>
  <div>This can't be undone.</div>
  <span>Cancel</span> <span>Delete</span> <span>×</span>
</div>
`,
      solution: `<dialog aria-labelledby="delete-title" aria-describedby="delete-text">
  <form method="dialog">
    <h2 id="delete-title">Delete the order?</h2>
    <p id="delete-text">This can't be undone.</p>
    <button value="cancel" autofocus>Cancel</button>
    <button value="delete">Delete</button>
    <button value="cancel" aria-label="Close">×</button>
  </form>
</dialog>
`,
      checks: [
        htmlCheck("dialog", L("A native dialog element, closed at first", "Нативний елемент dialog, спершу закритий"), "1 dialog", "! dialog[open]", "! .modal"),
        htmlCheck("name", L("Its name is its heading, its description is the text", "Його назва — заголовок, а опис — текст"), "dialog[aria-labelledby][aria-describedby]", "refs(dialog, aria-labelledby)", "refs(dialog, aria-describedby)", "name(dialog) ~ /delete the order/i", "dialog h2 ~ /delete the order/i"),
        htmlCheck("closes", L("The buttons close it without JavaScript", "Кнопки закривають його без JavaScript"), "dialog form[method=dialog]", "3 dialog form button"),
        htmlCheck("values", L("The code can tell \"cancel\" from \"delete\"", "Код може відрізнити «cancel» від «delete»"), "2 dialog button[value=cancel]", "1 dialog button[value=delete]"),
        htmlCheck("icon", L("The × button is called \"Close\"", "Кнопка × має назву «Close»"), "name(dialog button) ~ /^close$/i"),
        htmlCheck("focus", L("The focus starts on the safe button, Cancel", "Фокус спершу на безпечній кнопці Cancel"), "1 [autofocus]", "button[autofocus] ~ /cancel/i"),
      ],
    }),
    quiz("live-coding-quiz", L("Quiz: The live coding round", "Квіз: раунд live coding"), [
      q(
        "first-minutes",
        L("You got the task \"build an autocomplete\". What do you do in the first two minutes?", "Вам дали задачу «зробіть автодоповнення». Що ви робите в перші дві хвилини?"),
        [
          L("Ask about the data source, empty and error states, and what is out of scope", "Питаю про джерело даних, порожній стан, помилки й про те, що робити не треба"),
          L("Start typing at once: every minute of silence costs points with the interviewer", "Одразу пишу код: кожна хвилина тиші коштує балів в очах інтерв'юера"),
          L("Choose a library and explain why nobody writes such components by hand", "Обираю бібліотеку й пояснюю, чому такі компоненти ніхто не пише вручну"),
          L("Write all the styles first, so the result looks finished from the start", "Спершу пишу всі стилі, щоб результат одразу мав завершений вигляд"),
        ],
        "a",
      ),
      q(
        "stuck",
        L("You have been stuck for three minutes. What helps you most?", "Ви застрягли на три хвилини. Що допоможе найбільше?"),
        [
          L("Say nothing until you have the full answer", "Мовчати, доки не з'явиться повна відповідь"),
          L("Delete the code and begin again from an empty file", "Видалити код і почати з порожнього файлу"),
          L("Say what you tried and solve a smaller case first", "Сказати, що ви спробували, і спершу розв'язати менший випадок"),
          L("Ask the interviewer to give you another task", "Попросити в інтерв'юера іншу задачу"),
        ],
        "c",
      ),
      q(
        "race",
        L(
          "A search box sends a request on every keystroke. Answers for \"re\" sometimes replace answers for \"react\". What fixes this for sure?",
          "Поле пошуку надсилає запит на кожне натискання. Відповідь на «re» часом замінює відповідь на «react». Що гарантовано це виправляє?",
        ),
        [
          L("A longer debounce delay, for example 500 ms", "Довша затримка debounce, наприклад 500 мс"),
          L("Ignoring or aborting every request except the latest one", "Ігнорувати чи скасовувати всі запити, крім останнього"),
          L("Caching the answers by the text of the query", "Кешувати відповіді за текстом запиту"),
          L("Sorting the answers by their size before rendering", "Сортувати відповіді за розміром перед рендерингом"),
        ],
        "b",
      ),
      q(
        "in-flight-bug",
        L(
          "Two components call `load(1)` at the same time. How many requests are sent?\n\n```js\nconst cache = new Map();\nasync function load(id) {\n  if (cache.has(id)) return cache.get(id);\n  const data = await request(id);\n  cache.set(id, data);\n  return data;\n}\n```",
          "Два компоненти одночасно викликають `load(1)`. Скільки запитів буде надіслано?\n\n```js\nconst cache = new Map();\nasync function load(id) {\n  if (cache.has(id)) return cache.get(id);\n  const data = await request(id);\n  cache.set(id, data);\n  return data;\n}\n```",
        ),
        [
          L("One: the second call finds the value in the cache", "Один: другий виклик знаходить значення в кеші"),
          L("None until one of the components renders again", "Жодного, доки один із компонентів не перемалюється"),
          L("One: `await` blocks the second call until the first ends", "Один: `await` блокує другий виклик, доки не завершиться перший"),
          L("Two: the cache is filled only after the answer arrives", "Два: кеш заповнюється лише після отримання відповіді"),
        ],
        "d",
      ),
      q(
        "finish",
        L("The code works and five minutes are left. Which of these are good uses of the time?", "Код працює, лишилося п'ять хвилин. На що з цього варто витратити час?"),
        [
          L("Test an empty input and a very long one", "Перевірити порожнє й дуже довге введення"),
          L("Name the complexity and what you would improve", "Назвати складність і що ви б покращили"),
          L("Rewrite the solution with a different library", "Переписати розв'язок на іншій бібліотеці"),
          L("Rename unclear variables and remove dead code", "Перейменувати незрозумілі змінні й прибрати зайвий код"),
        ],
        ["a", "b", "d"],
      ),
    ]),
  ],
};
