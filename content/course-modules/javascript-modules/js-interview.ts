import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const jsInterviewModule: ModuleDef = {
  slug: "js-interview",
  title: L("Interview preparation", "Підготовка до співбесіди"),
  slides: [
    lecture("interview-language", L("Questions about the language", "Питання про мову")),
    lecture("interview-async-browser", L("Questions about async code and the browser", "Питання про асинхронність і браузер")),
    jsPractice({
      slug: "deep-clone",
      title: L("Practice: A deep copy", "Практика: Глибока копія"),
      starter: `function deepClone(value) {
  return { ...value };
}

class User {
  constructor(name) {
    this.name = name;
  }
  hi() {
    return "hi, " + this.name;
  }
}
const source = {
  list: [1, { deep: true }],
  date: new Date(0),
  map: new Map([["k", { v: 1 }]]),
  set: new Set([1, 2]),
  user: new User("Ann"),
  fn: () => "fn",
  nothing: null,
};
source.self = source;

const copy = deepClone(source);
copy.list[1].deep = false;
copy.map.get("k").v = 2;
copy.date.setFullYear(2000);
copy.user.name = "Bob";
console.log(source.list[1].deep, source.map.get("k").v, source.date.getUTCFullYear(), source.user.name);
console.log(copy.self === copy, copy.user.hi(), copy.set.has(2), copy.fn(), copy.nothing);
console.log(Array.isArray(copy.list), copy.user instanceof User);
`,
      solution: `function deepClone(value, seen = new Map()) {
  if (typeof value !== "object" || value === null) return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value);

  if (value instanceof Map) {
    const copy = new Map();
    seen.set(value, copy);
    for (const [k, v] of value) copy.set(deepClone(k, seen), deepClone(v, seen));
    return copy;
  }
  if (value instanceof Set) {
    const copy = new Set();
    seen.set(value, copy);
    for (const v of value) copy.add(deepClone(v, seen));
    return copy;
  }

  const copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Reflect.ownKeys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}

class User {
  constructor(name) {
    this.name = name;
  }
  hi() {
    return "hi, " + this.name;
  }
}
const source = {
  list: [1, { deep: true }],
  date: new Date(0),
  map: new Map([["k", { v: 1 }]]),
  set: new Set([1, 2]),
  user: new User("Ann"),
  fn: () => "fn",
  nothing: null,
};
source.self = source;

const copy = deepClone(source);
copy.list[1].deep = false;
copy.map.get("k").v = 2;
copy.date.setFullYear(2000);
copy.user.name = "Bob";
console.log(source.list[1].deep, source.map.get("k").v, source.date.getUTCFullYear(), source.user.name);
console.log(copy.self === copy, copy.user.hi(), copy.set.has(2), copy.fn(), copy.nothing);
console.log(Array.isArray(copy.list), copy.user instanceof User);
`,
      expectedOutput: "true 1 1970 Ann\ntrue hi, Bob true fn null\ntrue true\n",
    }),
    jsPractice({
      slug: "flat-tree",
      title: L("Practice: flat and a tree from a list", "Практика: flat і дерево зі списку"),
      starter: `function flat(array, depth = 1) {
  return array;
}

function buildTree(rows) {
  return [];
}

console.log(flat([1, [2, [3, [4]]]]));
console.log(flat([1, [2, [3, [4]]]], Infinity), flat([[1], []], 0));
const rows = [
  { id: 3, parent: 1, name: "phones" },
  { id: 1, parent: null, name: "tech" },
  { id: 4, parent: 3, name: "cases" },
  { id: 2, parent: null, name: "books" },
];
const show = (nodes, pad = "") => nodes.forEach((n) => {
  console.log(pad + n.name);
  show(n.children, pad + "  ");
});
show(buildTree(rows));
`,
      solution: `function flat(array, depth = 1) {
  const out = [];
  for (const item of array) {
    if (Array.isArray(item) && depth > 0) out.push(...flat(item, depth - 1));
    else out.push(item);
  }
  return out;
}

function buildTree(rows) {
  const nodes = new Map(rows.map(({ id, name }) => [id, { id, name, children: [] }]));
  const roots = [];
  for (const { id, parent } of rows) {
    const list = parent === null ? roots : nodes.get(parent).children;
    list.push(nodes.get(id));
  }
  return roots;
}

console.log(flat([1, [2, [3, [4]]]]));
console.log(flat([1, [2, [3, [4]]]], Infinity), flat([[1], []], 0));
const rows = [
  { id: 3, parent: 1, name: "phones" },
  { id: 1, parent: null, name: "tech" },
  { id: 4, parent: 3, name: "cases" },
  { id: 2, parent: null, name: "books" },
];
const show = (nodes, pad = "") => nodes.forEach((n) => {
  console.log(pad + n.name);
  show(n.children, pad + "  ");
});
show(buildTree(rows));
`,
      expectedOutput: "[ 1, 2, [ 3, [ 4 ] ] ]\n[ 1, 2, 3, 4 ] [ [ 1 ], [] ]\ntech\n  phones\n    cases\nbooks\n",
    }),
    jsPractice({
      slug: "own-stringify",
      title: L("Practice: Write your own JSON.stringify", "Практика: Власний JSON.stringify"),
      starter: `function stringify(value) {
  return String(value);
}

const shared = { s: 1 };
const samples = [
  'a "quoted" text',
  [1, undefined, () => 1, NaN, null],
  { a: undefined, f() {}, d: new Date(0), b: { c: [true] }, x: shared, y: shared },
  { toJSON: () => ({ custom: 1 }) },
  undefined,
  -0,
];
for (const s of samples) console.log(stringify(s) === JSON.stringify(s), stringify(s));
const loop = {};
loop.me = { loop };
try {
  stringify(loop);
} catch (e) {
  console.log(e.name, e.message);
}
`,
      solution: `function stringify(value, path = new Set()) {
  if (value !== null && typeof value === "object" && typeof value.toJSON === "function") {
    return stringify(value.toJSON(), path);
  }
  if (value === null) return "null";
  switch (typeof value) {
    case "string":
      return JSON.stringify(value);
    case "boolean":
      return String(value);
    case "number":
      return Number.isFinite(value) ? String(value) : "null";
    case "object":
      break;
    default:
      return undefined;
  }

  if (path.has(value)) throw new TypeError("circular");
  path.add(value);
  let result;
  if (Array.isArray(value)) {
    result = \`[\${value.map((v) => stringify(v, path) ?? "null").join(",")}]\`;
  } else {
    const parts = [];
    for (const [key, v] of Object.entries(value)) {
      const text = stringify(v, path);
      if (text !== undefined) parts.push(\`\${JSON.stringify(key)}:\${text}\`);
    }
    result = \`{\${parts.join(",")}}\`;
  }
  path.delete(value);
  return result;
}

const shared = { s: 1 };
const samples = [
  'a "quoted" text',
  [1, undefined, () => 1, NaN, null],
  { a: undefined, f() {}, d: new Date(0), b: { c: [true] }, x: shared, y: shared },
  { toJSON: () => ({ custom: 1 }) },
  undefined,
  -0,
];
for (const s of samples) console.log(stringify(s) === JSON.stringify(s), stringify(s));
const loop = {};
loop.me = { loop };
try {
  stringify(loop);
} catch (e) {
  console.log(e.name, e.message);
}
`,
      expectedOutput: "true \"a \\\"quoted\\\" text\"\ntrue [1,null,null,null,null]\ntrue {\"d\":\"1970-01-01T00:00:00.000Z\",\"b\":{\"c\":[true]},\"x\":{\"s\":1},\"y\":{\"s\":1}}\ntrue {\"custom\":1}\ntrue undefined\ntrue 0\nTypeError circular\n",
    }),
    quiz("mock-junior", L("Quiz: Mock interview: Junior", "Квіз: Пробна співбесіда: Junior"), [
      q(
        "coerce",
        L("What does this print?\n\n```js\nconsole.log(\"10\" - 5, \"10\" + 5, +\"10\" + 5);\n```", "Що це надрукує?\n\n```js\nconsole.log(\"10\" - 5, \"10\" + 5, +\"10\" + 5);\n```"),
        [
          L("`5 15 15`", "`5 15 15`"),
          L("`5 105 15`", "`5 105 15`"),
          L("`NaN 105 15`", "`NaN 105 15`"),
          L("`105 105 15`", "`105 105 15`"),
        ],
        "b",
      ),
      q(
        "let-block",
        L("What does this print?\n\n```js\nvar a = 1;\nlet b = 1;\nif (true) {\n  var a = 2;\n  let b = 2;\n}\nconsole.log(a, b);\n```", "Що це надрукує?\n\n```js\nvar a = 1;\nlet b = 1;\nif (true) {\n  var a = 2;\n  let b = 2;\n}\nconsole.log(a, b);\n```"),
        [
          L("`1 2`", "`1 2`"),
          L("`1 1`", "`1 1`"),
          L("`2 2`", "`2 2`"),
          L("`2 1`", "`2 1`"),
        ],
        "d",
      ),
      q(
        "array-type",
        L("How do you check that a value is an array?", "Як перевірити, що значення — масив?"),
        [
          L("`Array.isArray(x)`", "`Array.isArray(x)`"),
          L("`typeof x === \"array\"`", "`typeof x === \"array\"`"),
          L("`x === []`", "`x === []`"),
          L("`x.length >= 0`", "`x.length >= 0`"),
        ],
        "a",
      ),
      q(
        "filter-map",
        L("What does this print?\n\n```js\nconsole.log([1, 2, 3, 4].filter((n) => n % 2).map((n) => n * 2));\n```", "Що це надрукує?\n\n```js\nconsole.log([1, 2, 3, 4].filter((n) => n % 2).map((n) => n * 2));\n```"),
        [
          L("`[ 1, 3 ]`", "`[ 1, 3 ]`"),
          L("`[ 2, 6 ]`", "`[ 2, 6 ]`"),
          L("`[ 4, 8 ]`", "`[ 4, 8 ]`"),
          L("`[ 2, 4, 6, 8 ]`", "`[ 2, 4, 6, 8 ]`"),
        ],
        "b",
      ),
      q(
        "obj-equal",
        L("What is `{ a: 1 } === { a: 1 }`?", "Чому дорівнює `{ a: 1 } === { a: 1 }`?"),
        [
          L("`undefined`", "`undefined`"),
          L("A TypeError", "TypeError"),
          L("`false`", "`false`"),
          L("`true`", "`true`"),
        ],
        "c",
      ),
      q(
        "undefined-fn",
        L("What does this print?\n\n```js\nconst f = (x) => { x * 2 };\nconsole.log(f(4));\n```", "Що це надрукує?\n\n```js\nconst f = (x) => { x * 2 };\nconsole.log(f(4));\n```"),
        [
          L("`8`", "`8`"),
          L("A SyntaxError", "SyntaxError"),
          L("`4`", "`4`"),
          L("`undefined`", "`undefined`"),
        ],
        "d",
      ),
      q(
        "timeout-order",
        L("What does this print?\n\n```js\nconsole.log(1);\nsetTimeout(() => console.log(2));\nconsole.log(3);\n```", "Що це надрукує?\n\n```js\nconsole.log(1);\nsetTimeout(() => console.log(2));\nconsole.log(3);\n```"),
        [
          L("`3 1 2`", "`3 1 2`"),
          L("`1 3 2`", "`1 3 2`"),
          L("`1 2 3`", "`1 2 3`"),
          L("`2 1 3`", "`2 1 3`"),
        ],
        "b",
      ),
      q(
        "chain",
        L("What does this print?\n\n```js\nconst user = {};\nconsole.log(user.address?.city ?? \"no city\");\n```", "Що це надрукує?\n\n```js\nconst user = {};\nconsole.log(user.address?.city ?? \"no city\");\n```"),
        [
          L("`undefined`", "`undefined`"),
          L("`null`", "`null`"),
          L("A TypeError", "TypeError"),
          L("`no city`", "`no city`"),
        ],
        "d",
      ),
      q(
        "spread-merge",
        L("What does this print?\n\n```js\nconsole.log({ ...{ a: 1, b: 2 }, b: 3 });\n```", "Що це надрукує?\n\n```js\nconsole.log({ ...{ a: 1, b: 2 }, b: 3 });\n```"),
        [
          L("An error: duplicate key", "Помилка: ключ повторюється"),
          L("`{ b: 3 }`", "`{ b: 3 }`"),
          L("`{ a: 1, b: 3 }`", "`{ a: 1, b: 3 }`"),
          L("`{ a: 1, b: 2 }`", "`{ a: 1, b: 2 }`"),
        ],
        "c",
      ),
      q(
        "event-target",
        L("Which method cancels following a link on a click?", "Який метод скасовує перехід за посиланням після кліку?"),
        [
          L("`event.stop()`", "`event.stop()`"),
          L("`event.cancel()`", "`event.cancel()`"),
          L("`event.preventDefault()`", "`event.preventDefault()`"),
          L("`event.stopPropagation()`", "`event.stopPropagation()`"),
        ],
        "c",
      ),
    ]),
    quiz("mock-middle", L("Quiz: Mock interview: Middle", "Квіз: Пробна співбесіда: Middle"), [
      q(
        "async-mix",
        L("In which order are the letters printed?\n\n```js\nasync function f() {\n  console.log(\"a\");\n  await g();\n  console.log(\"b\");\n}\nasync function g() { console.log(\"c\"); }\nconsole.log(\"d\");\nsetTimeout(() => console.log(\"e\"), 0);\nf();\nnew Promise((r) => { console.log(\"f\"); r(); }).then(() => console.log(\"g\"));\nconsole.log(\"h\");\n```", "У якому порядку надрукуються літери?\n\n```js\nasync function f() {\n  console.log(\"a\");\n  await g();\n  console.log(\"b\");\n}\nasync function g() { console.log(\"c\"); }\nconsole.log(\"d\");\nsetTimeout(() => console.log(\"e\"), 0);\nf();\nnew Promise((r) => { console.log(\"f\"); r(); }).then(() => console.log(\"g\"));\nconsole.log(\"h\");\n```"),
        [
          L("`d a f h c b g e`", "`d a f h c b g e`"),
          L("`d a c b f h g e`", "`d a c b f h g e`"),
          L("`d a c f h b g e`", "`d a c f h b g e`"),
          L("`a c d f h b g e`", "`a c d f h b g e`"),
        ],
        "c",
      ),
      q(
        "this-timeout",
        L("What does this print in strict mode?\n\n```js\nconst o = {\n  n: 1,\n  a() { setTimeout(() => console.log(this.n)); },\n  b() { setTimeout(function () { console.log(this?.n); }); },\n};\no.a();\no.b();\n```", "Що це надрукує у строгому режимі?\n\n```js\nconst o = {\n  n: 1,\n  a() { setTimeout(() => console.log(this.n)); },\n  b() { setTimeout(function () { console.log(this?.n); }); },\n};\no.a();\no.b();\n```"),
        [
          L("Not `1`, then `1`", "Не `1`, потім `1`"),
          L("`1`, then not `1`", "`1`, потім не `1`"),
          L("A TypeError twice", "Двічі TypeError"),
          L("`1`, then `1`", "`1`, потім `1`"),
        ],
        "b",
      ),
      q(
        "closure-arr",
        L("What does this print?\n\n```js\nconst fns = [];\nfor (let i = 0; i < 3; i++) fns.push(() => i++);\nconsole.log(fns[0](), fns[0](), fns[1]());\n```", "Що це надрукує?\n\n```js\nconst fns = [];\nfor (let i = 0; i < 3; i++) fns.push(() => i++);\nconsole.log(fns[0](), fns[0](), fns[1]());\n```"),
        [
          L("`0 1 2`", "`0 1 2`"),
          L("`0 1 1`", "`0 1 1`"),
          L("`0 0 1`", "`0 0 1`"),
          L("`3 4 5`", "`3 4 5`"),
        ],
        "b",
      ),
      q(
        "proto-chain",
        L("What does this print?\n\n```js\nclass A { static x = 1; }\nclass B extends A {}\nB.x++;\nconsole.log(A.x, B.x);\n```", "Що це надрукує?\n\n```js\nclass A { static x = 1; }\nclass B extends A {}\nB.x++;\nconsole.log(A.x, B.x);\n```"),
        [
          L("`1 1`", "`1 1`"),
          L("`2 2`", "`2 2`"),
          L("`1 2`", "`1 2`"),
          L("`NaN NaN`", "`NaN NaN`"),
        ],
        "c",
      ),
      q(
        "catch-then",
        L("What does this print?\n\n```js\nPromise.resolve()\n  .then(() => { throw \"x\"; })\n  .catch((e) => console.log(e))\n  .then((v) => console.log(v));\n```", "Що це надрукує?\n\n```js\nPromise.resolve()\n  .then(() => { throw \"x\"; })\n  .catch((e) => console.log(e))\n  .then((v) => console.log(v));\n```"),
        [
          L("`x`", "`x`"),
          L("`x`, then `undefined`", "`x`, потім `undefined`"),
          L("`undefined`", "`undefined`"),
          L("`x`, then `x`", "`x`, потім `x`"),
        ],
        "b",
      ),
      q(
        "seq-fix",
        L("The requests are independent. How can this be made faster?\n\n```js\nfor (const id of ids) result.push(await load(id));\n```", "Запити незалежні. Як це прискорити?\n\n```js\nfor (const id of ids) result.push(await load(id));\n```"),
        [
          L("Remove `await`", "Прибрати `await`"),
          L("`ids.forEach(async (id) => result.push(await load(id)))`", "`ids.forEach(async (id) => result.push(await load(id)))`"),
          L("Replace `for...of` with `for...in`", "Замінити `for...of` на `for...in`"),
          L("`await Promise.all(ids.map(load))`", "`await Promise.all(ids.map(load))`"),
        ],
        "d",
      ),
      q(
        "generator-sum",
        L("What does this print?\n\n```js\nfunction* g() { const a = yield 1; const b = yield a + 1; return a + b; }\nconst it = g();\nit.next();\nit.next(10);\nconsole.log(it.next(5));\n```", "Що це надрукує?\n\n```js\nfunction* g() { const a = yield 1; const b = yield a + 1; return a + b; }\nconst it = g();\nit.next();\nit.next(10);\nconsole.log(it.next(5));\n```"),
        [
          L("`{ value: 11, done: false }`", "`{ value: 11, done: false }`"),
          L("`{ value: 15, done: true }`", "`{ value: 15, done: true }`"),
          L("`{ value: undefined, done: true }`", "`{ value: undefined, done: true }`"),
          L("`{ value: 5, done: true }`", "`{ value: 5, done: true }`"),
        ],
        "b",
      ),
      q(
        "weak",
        L("You want to store extra data for DOM elements so that it disappears together with them. What do you use?", "Треба зберігати дані для елементів DOM так, щоб вони зникали разом із ними. Що взяти?"),
        [
          L("`Map`", "`Map`"),
          L("`WeakMap`", "`WeakMap`"),
          L("`Set`", "`Set`"),
          L("An array of pairs", "Масив пар"),
        ],
        "b",
      ),
      q(
        "destruct-default",
        L("What does this print?\n\n```js\nconst { a = 1, b: { c = 2 } = {} } = { a: null };\nconsole.log(a, c);\n```", "Що це надрукує?\n\n```js\nconst { a = 1, b: { c = 2 } = {} } = { a: null };\nconsole.log(a, c);\n```"),
        [
          L("`null undefined`", "`null undefined`"),
          L("A TypeError", "TypeError"),
          L("`null 2`", "`null 2`"),
          L("`1 2`", "`1 2`"),
        ],
        "c",
      ),
      q(
        "delegation-dyn",
        L("A click listener on `.item` elements doesn't work for items added later. Why?", "Обробник кліку на елементах `.item` не працює для доданих згодом. Чому?"),
        [
          L("New elements don't fire events", "Нові елементи не породжують подій"),
          L("Only old elements have it", "Його мають лише тодішні елементи"),
          L("`addEventListener` works once", "`addEventListener` спрацьовує один раз"),
          L("`defer` is needed", "Потрібен `defer`"),
        ],
        "b",
        L("The listener was set on the elements that existed then; use delegation", "Обробник поставлено на тодішні елементи; потрібне делегування"),
      ),
    ]),
    quiz("mock-senior", L("Quiz: Mock interview: Senior", "Квіз: Пробна співбесіда: Senior"), [
      q(
        "micro-order",
        L("In which order are the numbers printed?\n\n```js\nPromise.resolve().then(() => {\n  console.log(1);\n  Promise.resolve().then(() => console.log(2));\n}).then(() => console.log(3));\nPromise.resolve().then(() => console.log(4));\n```", "У якому порядку надрукуються числа?\n\n```js\nPromise.resolve().then(() => {\n  console.log(1);\n  Promise.resolve().then(() => console.log(2));\n}).then(() => console.log(3));\nPromise.resolve().then(() => console.log(4));\n```"),
        [
          L("`1 4 2 3`", "`1 4 2 3`"),
          L("`1 2 3 4`", "`1 2 3 4`"),
          L("`1 4 3 2`", "`1 4 3 2`"),
          L("`1 2 4 3`", "`1 2 4 3`"),
        ],
        "a",
      ),
      q(
        "render-block",
        L("A list of 50 000 rows freezes the page while it is being processed. What helps?", "Список із 50 000 рядків заморожує сторінку під час обробки. Що допоможе?"),
        [
          L("Do it in parts or in a Web Worker", "Ділити роботу або взяти Web Worker"),
          L("Wrap it in `async` with no `await`", "Загорнути в `async` без `await`"),
          L("Replace `for` with `forEach`", "Замінити `for` на `forEach`"),
          L("Wrap it in `Promise.resolve().then(...)`", "Загорнути в `Promise.resolve().then(...)`"),
        ],
        "a",
        L("Split the work into tasks with pauses or move it into a Web Worker, and render only visible rows", "Поділити роботу на завдання з паузами або винести у Web Worker, а показувати лише видимі рядки"),
      ),
      q(
        "race",
        L("Two `async` functions read a shared variable, wait, and write. One thread. Can data be lost?", "Дві `async`-функції читають спільну змінну, чекають і записують. Потік один. Чи можуть дані загубитися?"),
        [
          L("No: there is only one thread", "Ні: потік лише один"),
          L("Yes", "Так"),
          L("Only in a Web Worker", "Лише у Web Worker"),
          L("Only without strict mode", "Лише без строгого режиму"),
        ],
        "b",
        L("Yes: other code runs between the read and the write, during `await`", "Так: між читанням і записом, під час `await`, виконується інший код"),
      ),
      q(
        "proxy-react",
        L("What lets Vue 3 notice a change of a property that didn't exist before?", "Завдяки чому Vue 3 помічає зміну властивості, якої раніше не було?"),
        [
          L("`MutationObserver`", "`MutationObserver`"),
          L("`Object.defineProperty` on every field", "`Object.defineProperty` на кожному полі"),
          L("Comparing objects every 100 ms", "Порівняння об'єктів кожні 100 мс"),
          L("`Proxy` intercepts any write", "`Proxy` перехоплює будь-який запис"),
        ],
        "d",
      ),
      q(
        "circular",
        L("`a.js` and `b.js` import each other, and one reads the other's `const` at the top level. What happens?", "`a.js` і `b.js` імпортують один одного, і один читає `const` іншого на верхньому рівні. Що станеться?"),
        [
          L("The bundler always fixes it", "Збирач завжди це виправить"),
          L("Possibly a ReferenceError", "Можлива ReferenceError"),
          L("Endless loading", "Нескінченне завантаження"),
          L("`null`", "`null`"),
        ],
        "b",
        L("Possibly a ReferenceError: the variable is still in the TDZ", "Можлива ReferenceError: змінна ще в TDZ"),
      ),
      q(
        "leak-closure",
        L("Memory grows every time a dialog is opened and closed. Where do you look first?", "Пам'ять зростає з кожним відкриттям і закриттям діалогу. Де шукати насамперед?"),
        [
          L("Use of `const`", "Використання `const`"),
          L("The number of CSS classes", "Кількість CSS-класів"),
          L("Listeners and timers left", "Забуті обробники"),
          L("The size of pictures", "Розмір картинок"),
        ],
        "c",
        L("Listeners and timers that aren't removed on closing", "Обробники й таймери, які не знято під час закриття"),
      ),
      q(
        "treeshake-fail",
        L("What prevents tree shaking?", "Що заважає tree shaking?"),
        [
          L("CommonJS modules", "Модулі CommonJS"),
          L("Side effects at a module's top level", "Побічні ефекти на верхньому рівні модуля"),
          L("Named exports", "Іменовані експорти"),
          L("`const` instead of `let`", "`const` замість `let`"),
        ],
        ["a","b"],
      ),
      q(
        "abort-effect",
        L("A component loads data by `id`; `id` changes quickly. How do you make sure that the last one is shown?", "Компонент завантажує дані за `id`, який швидко змінюється. Як гарантувати показ останнього?"),
        [
          L("Abort the old request", "Скасувати старий запит"),
          L("Increase the timeout", "Збільшити тайм-аут"),
          L("Add `debounce` only", "Лише додати `debounce`"),
          L("Use `Promise.race`", "Узяти `Promise.race`"),
        ],
        "a",
        L("Abort or ignore the previous request when `id` changes", "Скасувати або ігнорувати попередній запит, коли `id` змінюється"),
      ),
      q(
        "species",
        L("Why did the order `[3, 20, 100].sort()` become `[100, 20, 3]`?", "Чому `[3, 20, 100].sort()` дає `[100, 20, 3]`?"),
        [
          L("The sort is unstable", "Сортування нестабільне"),
          L("`sort` sorts in descending order", "`sort` сортує за спаданням"),
          L("The array has holes", "У масиві є дірки"),
          L("Elements are compared as strings", "Порівнюються рядки"),
        ],
        "d",
        L("Without a comparator elements are compared as strings", "Без функції порівняння елементи порівнюються як рядки"),
      ),
      q(
        "backoff",
        L("Why is random jitter added to the pause between retries?", "Навіщо до паузи між повторними спробами додають випадкове зміщення (jitter)?"),
        [
          L("So that the browser doesn't cache the answer", "Щоб браузер не кешував відповідь"),
          L("To make the code harder to guess", "Щоб код було важче вгадати"),
          L("So that clients don't all retry together", "Щоб клієнти не йшли одночасно"),
          L("For security of passwords", "Для безпеки паролів"),
        ],
        "c",
        L("So that thousands of clients don't hit the recovering server at the same moment", "Щоб тисячі клієнтів не вдарили по серверу, що відновлюється, одночасно"),
      ),
    ]),
  ],
};
