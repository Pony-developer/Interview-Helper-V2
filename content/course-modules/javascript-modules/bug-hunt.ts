import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const bugHuntModule: ModuleDef = {
  slug: "bug-hunt",
  title: L("Bug hunt", "Полювання на баги"),
  slides: [
    lecture("bug-catalogue", L("A catalogue of common bugs", "Каталог поширених багів")),
    jsPractice({
      slug: "bug-cart",
      title: L("Practice: Bug hunt: a shopping cart", "Практика: Баг: кошик"),
      starter: `const cart = [
  { name: "lamp", price: "250", qty: 1 },
  { name: "pen", price: "9", qty: 10 },
  { name: "book", price: "100", qty: 2 },
];

function total(items) {
  let sum = 0;
  for (const item of items) sum += item.price * item.qty + "";
  return sum;
}

function cheapest(items, count) {
  return items
    .sort((a, b) => (a.price > b.price ? 1 : -1))
    .slice(0, count)
    .map((i) => i.name);
}

console.log(total(cart), typeof total(cart));
console.log(cheapest(cart, 2));
console.log(cart.map((i) => i.name));
`,
      solution: `const cart = [
  { name: "lamp", price: "250", qty: 1 },
  { name: "pen", price: "9", qty: 10 },
  { name: "book", price: "100", qty: 2 },
];

function total(items) {
  let sum = 0;
  for (const item of items) sum += Number(item.price) * item.qty;
  return sum;
}

function cheapest(items, count) {
  return [...items]
    .sort((a, b) => Number(a.price) - Number(b.price))
    .slice(0, count)
    .map((i) => i.name);
}

console.log(total(cart), typeof total(cart));
console.log(cheapest(cart, 2));
console.log(cart.map((i) => i.name));
`,
      expectedOutput: "540 number\n[ 'pen', 'book' ]\n[ 'lamp', 'pen', 'book' ]\n",
    }),
    jsPractice({
      slug: "bug-async",
      title: L("Practice: Bug hunt: a broken loader", "Практика: Баг: зламаний завантажувач"),
      starter: `const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let active = 0;
let peak = 0;

async function loadUser(id) {
  active++;
  peak = Math.max(peak, active);
  await wait(40 - id * 5);
  active--;
  if (id === 3) throw new Error("no such user");
  return { id };
}

async function loadAll(ids) {
  const users = [];
  let failed = 0;
  try {
    ids.forEach(async (id) => {
      const user = loadUser(id);
      users.push(user);
    });
  } catch {
    failed++;
  }
  return { users, failed };
}

const pending = loadAll([1, 2, 3, 4]);
pending.catch(() => {});
console.log(await pending);
await wait(100);
console.log("at the same time:", peak);
`,
      solution: `const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let active = 0;
let peak = 0;

async function loadUser(id) {
  active++;
  peak = Math.max(peak, active);
  await wait(40 - id * 5);
  active--;
  if (id === 3) throw new Error("no such user");
  return { id };
}

async function loadAll(ids) {
  const results = await Promise.allSettled(ids.map((id) => loadUser(id)));
  const users = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
  return { users, failed: results.length - users.length };
}

const pending = loadAll([1, 2, 3, 4]);
pending.catch(() => {});
console.log(await pending);
await wait(100);
console.log("at the same time:", peak);
`,
      expectedOutput: "{ users: [ { id: 1 }, { id: 2 }, { id: 4 } ], failed: 1 }\nat the same time: 4\n",
    }),
    jsPractice({
      slug: "bug-search",
      title: L("Practice: Bug hunt: a search box", "Практика: Баг: поле пошуку"),
      starter: `const products = ["C++ guide", "c++ tricks", "Lamp (new)", "lamp old", "LAMP"];

function search(query) {
  const re = new RegExp(query, "g");
  return products.filter((p) => re.test(p));
}

function position(name) {
  const index = products.indexOf(name);
  return index ? \`#\${index + 1}\` : "not found";
}

for (const q of ["lamp", " c++ ", "(new)", "zzz"]) {
  try {
    console.log(q, "->", search(q));
  } catch (e) {
    console.log(q, "-> crashed");
  }
}
console.log(position("C++ guide"), position("LAMP"), position("nothing"));
`,
      solution: `const products = ["C++ guide", "c++ tricks", "Lamp (new)", "lamp old", "LAMP"];

function search(query) {
  const needle = query.trim().toLowerCase();
  return products.filter((p) => p.toLowerCase().includes(needle));
}

function position(name) {
  const index = products.indexOf(name);
  return index !== -1 ? \`#\${index + 1}\` : "not found";
}

for (const q of ["lamp", " c++ ", "(new)", "zzz"]) {
  try {
    console.log(q, "->", search(q));
  } catch (e) {
    console.log(q, "-> crashed");
  }
}
console.log(position("C++ guide"), position("LAMP"), position("nothing"));
`,
      expectedOutput: "lamp -> [ 'Lamp (new)', 'lamp old', 'LAMP' ]\n c++  -> [ 'C++ guide', 'c++ tricks' ]\n(new) -> [ 'Lamp (new)' ]\nzzz -> []\n#1 #5 not found\n",
    }),
    jsPractice({
      slug: "bug-class",
      title: L("Practice: Bug hunt: a stopwatch", "Практика: Баг: секундомір"),
      starter: `const sharedLaps = [];

class Stopwatch {
  ticks = 0;
  laps = sharedLaps;

  start() {
    this.timer = setInterval(this.tick, 10);
  }

  tick() {
    if (this) this.ticks++;
  }

  lap() {
    this.laps.push(this.laps.length + 1);
  }

  stop() {
    clearInterval(this.timer);
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const a = new Stopwatch();
const b = new Stopwatch();
a.start();
a.start();
await wait(65);
a.stop();
const frozen = a.ticks;
await wait(50);
console.log("ticking:", frozen > 0 && frozen < 9, "stopped:", a.ticks === frozen);
a.lap();
a.lap();
b.lap();
console.log(a.laps, b.laps);
a.stop();
setTimeout(() => {
  clearInterval(a.timer);
}, 0);
`,
      solution: `class Stopwatch {
  ticks = 0;
  laps = [];

  start() {
    this.stop();
    this.timer = setInterval(() => this.tick(), 10);
  }

  tick() {
    this.ticks++;
  }

  lap() {
    this.laps.push(this.laps.length + 1);
  }

  stop() {
    clearInterval(this.timer);
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const a = new Stopwatch();
const b = new Stopwatch();
a.start();
a.start();
await wait(65);
a.stop();
const frozen = a.ticks;
await wait(50);
console.log("ticking:", frozen > 0 && frozen < 9, "stopped:", a.ticks === frozen);
a.lap();
a.lap();
b.lap();
console.log(a.laps, b.laps);
a.stop();
setTimeout(() => {
  clearInterval(a.timer);
}, 0);
`,
      expectedOutput: "ticking: true stopped: true\n[ 1, 2 ] [ 1 ]\n",
    }),
    jsPractice({
      slug: "bug-dates",
      title: L("Practice: Bug hunt: a booking", "Практика: Баг: бронювання"),
      starter: `const makeDate = (year, month, day) => new Date(Date.UTC(year, month, day));

function checkout(arrival, nights) {
  arrival.setUTCDate(arrival.getUTCDate() + nights);
  return arrival;
}

function nightsBetween(from, to) {
  return to.getUTCDate() - from.getUTCDate();
}

const show = (d) => d.toISOString().slice(0, 10);

function sortDates(list) {
  return [...list].sort();
}

const arrival = makeDate(2026, 1, 30);
const leave = checkout(arrival, 5);
console.log(show(arrival), "->", show(leave));
console.log(nightsBetween(arrival, leave), nightsBetween(makeDate(2025, 12, 31), makeDate(2026, 1, 1)));
console.log(sortDates([makeDate(2026, 10, 2), makeDate(2026, 9, 15), makeDate(2025, 12, 1)]).map(show));
`,
      solution: `const makeDate = (year, month, day) => new Date(Date.UTC(year, month - 1, day));

function checkout(arrival, nights) {
  const date = new Date(arrival);
  date.setUTCDate(date.getUTCDate() + nights);
  return date;
}

function nightsBetween(from, to) {
  return Math.round((to - from) / (24 * 60 * 60 * 1000));
}

const show = (d) => d.toISOString().slice(0, 10);

function sortDates(list) {
  return [...list].sort((a, b) => a - b);
}

const arrival = makeDate(2026, 1, 30);
const leave = checkout(arrival, 5);
console.log(show(arrival), "->", show(leave));
console.log(nightsBetween(arrival, leave), nightsBetween(makeDate(2025, 12, 31), makeDate(2026, 1, 1)));
console.log(sortDates([makeDate(2026, 10, 2), makeDate(2026, 9, 15), makeDate(2025, 12, 1)]).map(show));
`,
      expectedOutput: "2026-01-30 -> 2026-02-04\n5 1\n[ '2025-12-01', '2026-09-15', '2026-10-02' ]\n",
    }),
    jsPractice({
      slug: "bug-cache",
      title: L("Practice: Bug hunt: a cache", "Практика: Баг: кеш"),
      starter: `function cached(fn) {
  const store = {};
  return (arg) => {
    if (store[arg]) return store[arg];
    return (store[arg] = fn(arg));
  };
}

let calls = 0;
const zero = cached(() => {
  calls++;
  return 0;
});
zero("a");
zero("a");
console.log("calls:", calls);

const kind = cached((x) => \`\${typeof x}\`);
console.log(kind("constructor"), kind(1), kind("1"));
const size = cached((o) => Object.keys(o).length);
console.log(size({ a: 1 }), size({ a: 1, b: 2 }));
`,
      solution: `function cached(fn) {
  const store = new Map();
  return (arg) => {
    if (!store.has(arg)) store.set(arg, fn(arg));
    return store.get(arg);
  };
}

let calls = 0;
const zero = cached(() => {
  calls++;
  return 0;
});
zero("a");
zero("a");
console.log("calls:", calls);

const kind = cached((x) => \`\${typeof x}\`);
console.log(kind("constructor"), kind(1), kind("1"));
const size = cached((o) => Object.keys(o).length);
console.log(size({ a: 1 }), size({ a: 1, b: 2 }));
`,
      expectedOutput: "calls: 1\nstring number string\n1 2\n",
    }),
    quiz("spot-the-bug", L("Quiz: Spot the bug", "Квіз: Знайдіть баг"), [
      q(
        "await-json",
        L("The page shows `undefined` instead of the name. What is wrong?\n\n```js\nconst res = await fetch(\"/api/user\");\nconst user = res.json();\nshow(user.name);\n```", "Сторінка показує `undefined` замість імені. Що не так?\n\n```js\nconst res = await fetch(\"/api/user\");\nconst user = res.json();\nshow(user.name);\n```"),
        [
          L("`user` should be declared with `let`", "`user` треба оголосити через `let`"),
          L("`await` is missing before `res.json()`", "Бракує `await` перед `res.json()`"),
          L("`fetch` needs `method: \"GET\"`", "`fetch` потрібен `method: \"GET\"`"),
          L("The response must be read with `text()`", "Відповідь треба читати через `text()`"),
        ],
        "b",
      ),
      q(
        "assign-if",
        L("This always prints \"admin\". Why?\n\n```js\nlet role = \"user\";\nif (role = \"admin\") console.log(\"admin\");\n```", "Це завжди друкує «admin». Чому?\n\n```js\nlet role = \"user\";\nif (role = \"admin\") console.log(\"admin\");\n```"),
        [
          L("Strings can't be compared", "Рядки не можна порівнювати"),
          L("`=` assigns instead of comparing", "`=` присвоює, а не порівнює"),
          L("`let` is visible only in the block", "`let` видно лише в блоці"),
          L("The braces are missing", "Бракує дужок"),
        ],
        "b",
      ),
      q(
        "includes-arr",
        L("Why does this print `false`?\n\n```js\nconsole.log([[1, 2], [3, 4]].includes([1, 2]));\n```", "Чому це друкує `false`?\n\n```js\nconsole.log([[1, 2], [3, 4]].includes([1, 2]));\n```"),
        [
          L("Nested arrays aren't allowed", "Вкладені масиви не дозволені"),
          L("Arrays are compared by reference", "Масиви порівнюють за посиланням"),
          L("`includes` works only with strings", "`includes` працює лише з рядками"),
          L("`indexOf` is needed", "Потрібен `indexOf`"),
        ],
        "b",
        L("Arrays are compared by reference, and these are different arrays", "Масиви порівнюються за посиланням, а це різні масиви"),
      ),
      q(
        "listener-leak",
        L("Each click on \"Open\" makes the dialog save one more time. Why?\n\n```js\nopen.onclick = () => {\n  dialog.showModal();\n  ok.addEventListener(\"click\", () => save());\n};\n```", "Кожен клік на «Open» додає діалогу ще одне збереження. Чому?\n\n```js\nopen.onclick = () => {\n  dialog.showModal();\n  ok.addEventListener(\"click\", () => save());\n};\n```"),
        [
          L("Events bubble twice", "Події спливають двічі"),
          L("`save` calls itself", "`save` викликає сама себе"),
          L("`showModal` copies the dialog", "`showModal` копіює діалог"),
          L("A new listener is added at each opening", "За кожного відкриття додається новий обробник"),
        ],
        "d",
      ),
      q(
        "remove-loop",
        L("The array should become empty of even numbers but it doesn't. Why?\n\n```js\nconst a = [2, 4, 5];\nfor (let i = 0; i < a.length; i++) if (a[i] % 2 === 0) a.splice(i, 1);\nconsole.log(a);\n```", "Із масиву мають зникнути парні числа, але це не так. Чому?\n\n```js\nconst a = [2, 4, 5];\nfor (let i = 0; i < a.length; i++) if (a[i] % 2 === 0) a.splice(i, 1);\nconsole.log(a);\n```"),
        [
          L("After a removal one item is skipped", "Наступний елемент пропущено"),
          L("`const` forbids changes", "`const` забороняє зміни"),
          L("`%` doesn't work with 2", "`%` не працює з 2"),
          L("`splice` doesn't change the array", "`splice` не змінює масив"),
        ],
        "a",
        L("After a removal the next element moves to the current index and is skipped", "Після видалення наступний елемент переходить на поточний індекс і пропускається"),
      ),
      q(
        "state-mutate",
        L("React doesn't redraw the list. Why?\n\n```js\nitems.push(newItem);\nsetItems(items);\n```", "React не перемальовує список. Чому?\n\n```js\nitems.push(newItem);\nsetItems(items);\n```"),
        [
          L("`items` must be a `Map`", "`items` має бути `Map`"),
          L("`push` is asynchronous", "`push` асинхронний"),
          L("The array is the same object", "Масив — той самий об'єкт"),
          L("`setItems` needs an index", "`setItems` потрібен індекс"),
        ],
        "c",
        L("The array is the same object, so React sees no change", "Масив — той самий об'єкт, тож React не бачить змін"),
      ),
      q(
        "catch-hide",
        L("Data isn't saved, and there are no errors in the console. Where do you look first?", "Дані не зберігаються, а в консолі немає помилок. Куди глянути насамперед?"),
        [
          L("At the CSS", "На CSS"),
          L("At the names of variables", "На імена змінних"),
          L("At an empty `catch`", "На порожній `catch`"),
          L("At the engine's version", "На версію рушія"),
        ],
        "c",
        L("At an empty `catch` that swallows the error", "На порожній `catch`, що ковтає помилку"),
      ),
      q(
        "num-sort",
        L("Prices are shown as 100, 25, 9. What was forgotten?\n\n```js\nprices.sort();\n```", "Ціни показано як 100, 25, 9. Що забули?\n\n```js\nprices.sort();\n```"),
        [
          L("A comparator", "Функцію порівняння"),
          L("`await`", "`await`"),
          L("`reverse()`", "`reverse()`"),
          L("Assigning the result", "Присвоїти результат"),
        ],
        "a",
        L("A comparator: numbers were sorted as strings", "Функцію порівняння: числа відсортовано як рядки"),
      ),
    ]),
  ],
};
