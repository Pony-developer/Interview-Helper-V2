import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const mockInterviewsTwoModule: ModuleDef = {
  slug: "mock-interviews-two",
  title: L("Mock interviews: round two", "Пробні співбесіди: другий раунд"),
  slides: [
    lecture("live-coding", L("How to pass a live coding round", "Як пройти live coding")),
    jsPractice({
      slug: "deep-equal",
      title: L("Practice: Deep equality", "Практика: Глибока рівність"),
      starter: `function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const loopA = { name: "a" };
loopA.self = loopA;
const loopB = { name: "a" };
loopB.self = loopB;
const pairs = [
  [{ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }],
  [{ a: 1, b: 2 }, { b: 2, a: 1 }],
  [{ a: undefined }, {}],
  [[1, 2], { 0: 1, 1: 2, length: 2 }],
  [NaN, NaN],
  [0, -0],
  [new Date(0), new Date(0)],
  [new Map([["k", { v: 1 }]]), new Map([["k", { v: 1 }]])],
  [new Set([1, 2]), new Set([2, 1])],
  [new Set([1, 2]), new Set([1, 3])],
  [loopA, loopB],
  [null, {}],
];
console.log(pairs.map(([a, b]) => (deepEqual(a, b) ? "=" : "≠")).join(" "));
`,
      solution: `function deepEqual(a, b, seen = new Map()) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (seen.get(a) === b) return true;
  seen.set(a, b);

  if (a instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof Set) return a.size === b.size && [...a].every((x) => b.has(x));
  if (a instanceof Map) {
    if (a.size !== b.size) return false;
    for (const [key, value] of a) {
      if (!b.has(key) || !deepEqual(value, b.get(key), seen)) return false;
    }
    return true;
  }
  const keysA = Reflect.ownKeys(a);
  const keysB = Reflect.ownKeys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key], seen));
}

const loopA = { name: "a" };
loopA.self = loopA;
const loopB = { name: "a" };
loopB.self = loopB;
const pairs = [
  [{ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }],
  [{ a: 1, b: 2 }, { b: 2, a: 1 }],
  [{ a: undefined }, {}],
  [[1, 2], { 0: 1, 1: 2, length: 2 }],
  [NaN, NaN],
  [0, -0],
  [new Date(0), new Date(0)],
  [new Map([["k", { v: 1 }]]), new Map([["k", { v: 1 }]])],
  [new Set([1, 2]), new Set([2, 1])],
  [new Set([1, 2]), new Set([1, 3])],
  [loopA, loopB],
  [null, {}],
];
console.log(pairs.map(([a, b]) => (deepEqual(a, b) ? "=" : "≠")).join(" "));
`,
      expectedOutput: "= = ≠ ≠ = ≠ = = = ≠ = ≠\n",
    }),
    jsPractice({
      slug: "flatten-object",
      title: L("Practice: Flatten and unflatten an object", "Практика: Розгорнути й згорнути об'єкт"),
      starter: `function flatten(obj) {
  return obj;
}

function unflatten(flat) {
  return flat;
}

const settings = { ui: { theme: "dark", sizes: [12, 14] }, lang: "uk", extra: {}, tags: [], deep: { a: { b: { c: null } } } };
const flat = flatten(settings);
console.log(flat);
console.log(unflatten(flat));
console.log(JSON.stringify(unflatten(flat)) === JSON.stringify(settings));
console.log(unflatten({ "list.0.name": "a", "list.1.name": "b" }));
`,
      solution: `const isContainer = (v) => typeof v === "object" && v !== null && !(v instanceof Date);

function flatten(obj, prefix = "", out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? \`\${prefix}.\${key}\` : key;
    if (isContainer(value) && Object.keys(value).length > 0) flatten(value, path, out);
    else out[path] = value;
  }
  return out;
}

function unflatten(flat) {
  const root = {};
  for (const [path, value] of Object.entries(flat)) {
    const keys = path.split(".");
    let node = root;
    keys.forEach((key, i) => {
      if (i === keys.length - 1) {
        node[key] = value;
        return;
      }
      node[key] ??= /^\\d+$/.test(keys[i + 1]) ? [] : {};
      node = node[key];
    });
  }
  return root;
}

const settings = { ui: { theme: "dark", sizes: [12, 14] }, lang: "uk", extra: {}, tags: [], deep: { a: { b: { c: null } } } };
const flat = flatten(settings);
console.log(flat);
console.log(unflatten(flat));
console.log(JSON.stringify(unflatten(flat)) === JSON.stringify(settings));
console.log(unflatten({ "list.0.name": "a", "list.1.name": "b" }));
`,
      expectedOutput: "{\n  'ui.theme': 'dark',\n  'ui.sizes.0': 12,\n  'ui.sizes.1': 14,\n  lang: 'uk',\n  extra: {},\n  tags: [],\n  'deep.a.b.c': null\n}\n{\n  ui: { theme: 'dark', sizes: [ 12, 14 ] },\n  lang: 'uk',\n  extra: {},\n  tags: [],\n  deep: { a: { b: { c: null } } }\n}\ntrue\n{ list: [ { name: 'a' }, { name: 'b' } ] }\n",
    }),
    jsPractice({
      slug: "big-numbers",
      title: L("Practice: Add and multiply huge numbers", "Практика: Додайте й помножте величезні числа"),
      starter: `const add = (a, b) => String(Number(a) + Number(b));
const multiply = (a, b) => String(Number(a) * Number(b));

const big = "9007199254740993";
console.log(add(big, "1"), add("999", "1"), add("0", "0"));
console.log(multiply("12", "34"), multiply("123456789", "987654321"), multiply("0", big), multiply("0007", "3"));
const ok = add("123456789123456789123456789", "987654321987654321987654321") === String(123456789123456789123456789n + 987654321987654321987654321n);
console.log(ok, multiply(big, big) === String(BigInt(big) ** 2n));
`,
      solution: `const strip = (s) => s.replace(/^0+(?=\\d)/, "");

function add(a, b) {
  let out = "";
  let carry = 0;
  for (let i = a.length - 1, j = b.length - 1; i >= 0 || j >= 0 || carry; i--, j--) {
    const sum = Number(a[i] ?? 0) + Number(b[j] ?? 0) + carry;
    out = (sum % 10) + out;
    carry = Math.floor(sum / 10);
  }
  return strip(out || "0");
}

function multiply(a, b) {
  const result = new Array(a.length + b.length).fill(0);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const product = Number(a[i]) * Number(b[j]) + result[i + j + 1];
      result[i + j + 1] = product % 10;
      result[i + j] += Math.floor(product / 10);
    }
  }
  return strip(result.join(""));
}

const big = "9007199254740993";
console.log(add(big, "1"), add("999", "1"), add("0", "0"));
console.log(multiply("12", "34"), multiply("123456789", "987654321"), multiply("0", big), multiply("0007", "3"));
const ok = add("123456789123456789123456789", "987654321987654321987654321") === String(123456789123456789123456789n + 987654321987654321987654321n);
console.log(ok, multiply(big, big) === String(BigInt(big) ** 2n));
`,
      expectedOutput: "9007199254740994 1000 0\n408 121932631112635269 0 21\ntrue true\n",
    }),
    quiz("mock-junior-two", L("Quiz: Mock interview: Junior, round two", "Квіз: Пробна співбесіда: Junior, другий раунд"), [
      q(
        "j1",
        L("What does this print?\n\n```js\nconst a = [1, 2, 3];\nconst b = a.map((x) => x * 2);\na.push(4);\nconsole.log(b.length);\n```", "Що це надрукує?\n\n```js\nconst a = [1, 2, 3];\nconst b = a.map((x) => x * 2);\na.push(4);\nconsole.log(b.length);\n```"),
        [
          L("`8`", "`8`"),
          L("`undefined`", "`undefined`"),
          L("`3`", "`3`"),
          L("`4`", "`4`"),
        ],
        "c",
      ),
      q(
        "j2",
        L("What does this print?\n\n```js\nlet name = \"Ann\";\nfunction greet() { return \"Hi, \" + name; }\nname = \"Bob\";\nconsole.log(greet());\n```", "Що це надрукує?\n\n```js\nlet name = \"Ann\";\nfunction greet() { return \"Hi, \" + name; }\nname = \"Bob\";\nconsole.log(greet());\n```"),
        [
          L("A ReferenceError", "ReferenceError"),
          L("`Hi, Ann`", "`Hi, Ann`"),
          L("`Hi, undefined`", "`Hi, undefined`"),
          L("`Hi, Bob`", "`Hi, Bob`"),
        ],
        "d",
      ),
      q(
        "j3",
        L("What does this print?\n\n```js\nconsole.log(typeof [] === typeof {}, Array.isArray({}));\n```", "Що це надрукує?\n\n```js\nconsole.log(typeof [] === typeof {}, Array.isArray({}));\n```"),
        [
          L("`true false`", "`true false`"),
          L("`false false`", "`false false`"),
          L("`true true`", "`true true`"),
          L("`false true`", "`false true`"),
        ],
        "a",
      ),
      q(
        "j4",
        L("What does this print?\n\n```js\nconsole.log(\"abc\".at(-1), \"abc\".slice(1), \"abc\".split(\"\"));\n```", "Що це надрукує?\n\n```js\nconsole.log(\"abc\".at(-1), \"abc\".slice(1), \"abc\".split(\"\"));\n```"),
        [
          L("`a ab abc`", "`a ab abc`"),
          L("`c b [ 'a', 'b', 'c' ]`", "`c b [ 'a', 'b', 'c' ]`"),
          L("`c bc [ 'a', 'b', 'c' ]`", "`c bc [ 'a', 'b', 'c' ]`"),
          L("`undefined bc [ 'abc' ]`", "`undefined bc [ 'abc' ]`"),
        ],
        "c",
      ),
      q(
        "j5",
        L("What does this print?\n\n```js\nconst user = { name: \"Ann\" };\nconst copy = user;\ncopy.name = \"Eva\";\nconsole.log(user.name);\n```", "Що це надрукує?\n\n```js\nconst user = { name: \"Ann\" };\nconst copy = user;\ncopy.name = \"Eva\";\nconsole.log(user.name);\n```"),
        [
          L("A TypeError", "TypeError"),
          L("`undefined`", "`undefined`"),
          L("`Eva`", "`Eva`"),
          L("`Ann`", "`Ann`"),
        ],
        "c",
      ),
      q(
        "j6",
        L("What does this print?\n\n```js\nconsole.log([3, 1, 2].sort().reverse().join(\"\"));\n```", "Що це надрукує?\n\n```js\nconsole.log([3, 1, 2].sort().reverse().join(\"\"));\n```"),
        [
          L("`312`", "`312`"),
          L("`213`", "`213`"),
          L("`123`", "`123`"),
          L("`321`", "`321`"),
        ],
        "d",
      ),
      q(
        "j7",
        L("What does this print?\n\n```js\nconst nums = [1, 2, 3, 4];\nconsole.log(nums.find((n) => n > 2), nums.findIndex((n) => n > 5));\n```", "Що це надрукує?\n\n```js\nconst nums = [1, 2, 3, 4];\nconsole.log(nums.find((n) => n > 2), nums.findIndex((n) => n > 5));\n```"),
        [
          L("`3 undefined`", "`3 undefined`"),
          L("`3 -1`", "`3 -1`"),
          L("`[ 3, 4 ] -1`", "`[ 3, 4 ] -1`"),
          L("`2 0`", "`2 0`"),
        ],
        "b",
      ),
      q(
        "j8",
        L("What does this print?\n\n```js\nlet count = 0;\nconst inc = () => count++;\ninc();\ninc();\nconsole.log(count, inc());\n```", "Що це надрукує?\n\n```js\nlet count = 0;\nconst inc = () => count++;\ninc();\ninc();\nconsole.log(count, inc());\n```"),
        [
          L("`2 2`", "`2 2`"),
          L("`2 3`", "`2 3`"),
          L("`0 2`", "`0 2`"),
          L("`3 3`", "`3 3`"),
        ],
        "a",
      ),
      q(
        "j9",
        L("What does this print?\n\n```js\nconsole.log(Boolean(\"false\"), Boolean(0), !!\"\");\n```", "Що це надрукує?\n\n```js\nconsole.log(Boolean(\"false\"), Boolean(0), !!\"\");\n```"),
        [
          L("`true false false`", "`true false false`"),
          L("`false true false`", "`false true false`"),
          L("`true false true`", "`true false true`"),
          L("`false false false`", "`false false false`"),
        ],
        "a",
      ),
      q(
        "j10",
        L("What does this print?\n\n```js\nconst { a = 1, b = 2 } = { a: undefined, b: null };\nconsole.log(a, b);\n```", "Що це надрукує?\n\n```js\nconst { a = 1, b = 2 } = { a: undefined, b: null };\nconsole.log(a, b);\n```"),
        [
          L("`1 null`", "`1 null`"),
          L("`undefined null`", "`undefined null`"),
          L("`1 2`", "`1 2`"),
          L("`undefined 2`", "`undefined 2`"),
        ],
        "a",
      ),
    ]),
    quiz("mock-middle-two", L("Quiz: Mock interview: Middle, round two", "Квіз: Пробна співбесіда: Middle, другий раунд"), [
      q(
        "m1",
        L("In which order?\n\n```js\nconst p = Promise.resolve();\np.then(() => console.log(\"a\"));\nsetTimeout(() => console.log(\"b\"));\np.then(() => console.log(\"c\"));\nconsole.log(\"d\");\n```", "У якому порядку?\n\n```js\nconst p = Promise.resolve();\np.then(() => console.log(\"a\"));\nsetTimeout(() => console.log(\"b\"));\np.then(() => console.log(\"c\"));\nconsole.log(\"d\");\n```"),
        [
          L("`d b a c`", "`d b a c`"),
          L("`d a c b`", "`d a c b`"),
          L("`d c a b`", "`d c a b`"),
          L("`a c d b`", "`a c d b`"),
        ],
        "b",
      ),
      q(
        "m2",
        L("What does this print?\n\n```js\nfunction Counter() {\n  this.n = 0;\n  setTimeout(() => console.log(++this.n), 0);\n}\nnew Counter();\n```", "Що це надрукує?\n\n```js\nfunction Counter() {\n  this.n = 0;\n  setTimeout(() => console.log(++this.n), 0);\n}\nnew Counter();\n```"),
        [
          L("`NaN`", "`NaN`"),
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
          L("A TypeError", "TypeError"),
        ],
        "b",
      ),
      q(
        "m3",
        L("What does this print?\n\n```js\nconst memo = new WeakMap();\nconst key = {};\nmemo.set(key, 1);\nconsole.log(memo.has(key), memo.has({}), typeof memo.size);\n```", "Що це надрукує?\n\n```js\nconst memo = new WeakMap();\nconst key = {};\nmemo.set(key, 1);\nconsole.log(memo.has(key), memo.has({}), typeof memo.size);\n```"),
        [
          L("`true true number`", "`true true number`"),
          L("`false false undefined`", "`false false undefined`"),
          L("`true false number`", "`true false number`"),
          L("`true false undefined`", "`true false undefined`"),
        ],
        "d",
      ),
      q(
        "m4",
        L("What does this print?\n\n```js\nclass A {\n  static count = 0;\n  constructor() { A.count++; }\n}\nclass B extends A {}\nnew A(); new B(); new B();\nconsole.log(A.count, B.count);\n```", "Що це надрукує?\n\n```js\nclass A {\n  static count = 0;\n  constructor() { A.count++; }\n}\nclass B extends A {}\nnew A(); new B(); new B();\nconsole.log(A.count, B.count);\n```"),
        [
          L("`3 3`", "`3 3`"),
          L("`1 3`", "`1 3`"),
          L("`3 2`", "`3 2`"),
          L("`1 2`", "`1 2`"),
        ],
        "a",
      ),
      q(
        "m5",
        L("What does this print?\n\n```js\nconst arr = [1, 2, 3];\nfor (const i in arr) console.log(typeof i);\n```", "Що це надрукує?\n\n```js\nconst arr = [1, 2, 3];\nfor (const i in arr) console.log(typeof i);\n```"),
        [
          L("`string` three times", "`string` тричі"),
          L("`number` three times", "`number` тричі"),
          L("Nothing", "Нічого"),
          L("`object` three times", "`object` тричі"),
        ],
        "a",
      ),
      q(
        "m6",
        L("What does this print?\n\n```js\nasync function f() { throw new Error(\"x\"); }\nconst r = f();\nconsole.log(r instanceof Promise);\nr.catch((e) => console.log(e.message));\n```", "Що це надрукує?\n\n```js\nasync function f() { throw new Error(\"x\"); }\nconst r = f();\nconsole.log(r instanceof Promise);\nr.catch((e) => console.log(e.message));\n```"),
        [
          L("An uncaught error", "Неперехоплена помилка"),
          L("`false`, then `x`", "`false`, потім `x`"),
          L("`true`, then `x`", "`true`, потім `x`"),
          L("`true` only", "Лише `true`"),
        ],
        "c",
      ),
      q(
        "m7",
        L("What does this print?\n\n```js\nconst o = { a: 1 };\nObject.defineProperty(o, \"b\", { value: 2 });\nconsole.log(Object.keys(o), JSON.stringify(o), o.b);\n```", "Що це надрукує?\n\n```js\nconst o = { a: 1 };\nObject.defineProperty(o, \"b\", { value: 2 });\nconsole.log(Object.keys(o), JSON.stringify(o), o.b);\n```"),
        [
          L("`[ 'a' ] {\"a\":1} undefined`", "`[ 'a' ] {\"a\":1} undefined`"),
          L("`[ 'a', 'b' ] {\"a\":1,\"b\":2} 2`", "`[ 'a', 'b' ] {\"a\":1,\"b\":2} 2`"),
          L("`[ 'a', 'b' ] {\"a\":1} 2`", "`[ 'a', 'b' ] {\"a\":1} 2`"),
          L("`[ 'a' ] {\"a\":1} 2`", "`[ 'a' ] {\"a\":1} 2`"),
        ],
        "d",
      ),
      q(
        "m8",
        L("What does this print?\n\n```js\nconst gen = (function* () { yield* [1, 2]; return 3; })();\nconsole.log([...gen], gen.next());\n```", "Що це надрукує?\n\n```js\nconst gen = (function* () { yield* [1, 2]; return 3; })();\nconsole.log([...gen], gen.next());\n```"),
        [
          L("`[ 1, 2 ] { value: 1, done: false }`", "`[ 1, 2 ] { value: 1, done: false }`"),
          L("`[ 1, 2 ] { value: undefined, done: true }`", "`[ 1, 2 ] { value: undefined, done: true }`"),
          L("`[ 1, 2 ] { value: 3, done: true }`", "`[ 1, 2 ] { value: 3, done: true }`"),
          L("`[ 1, 2, 3 ] { value: undefined, done: true }`", "`[ 1, 2, 3 ] { value: undefined, done: true }`"),
        ],
        "b",
      ),
      q(
        "m9",
        L("What does this print?\n\n```js\nconst text = \"a1b22c333\";\nconsole.log(text.match(/\\d+/g).map(Number), text.replace(/\\d/g, \"\"));\n```", "Що це надрукує?\n\n```js\nconst text = \"a1b22c333\";\nconsole.log(text.match(/\\d+/g).map(Number), text.replace(/\\d/g, \"\"));\n```"),
        [
          L("`[ 1, 2, 3 ] abc`", "`[ 1, 2, 3 ] abc`"),
          L("`null abc`", "`null abc`"),
          L("`[ 1, 22, 333 ] abc`", "`[ 1, 22, 333 ] abc`"),
          L("`[ '1', '22', '333' ] a1b22c333`", "`[ '1', '22', '333' ] a1b22c333`"),
        ],
        "c",
      ),
      q(
        "m10",
        L("What does this print?\n\n```js\nconst fns = { double: (x) => x * 2, inc: (x) => x + 1 };\nconst run = (...names) => (x) => names.reduce((acc, n) => fns[n](acc), x);\nconsole.log(run(\"inc\", \"double\")(3), run(\"double\", \"inc\")(3));\n```", "Що це надрукує?\n\n```js\nconst fns = { double: (x) => x * 2, inc: (x) => x + 1 };\nconst run = (...names) => (x) => names.reduce((acc, n) => fns[n](acc), x);\nconsole.log(run(\"inc\", \"double\")(3), run(\"double\", \"inc\")(3));\n```"),
        [
          L("`6 4`", "`6 4`"),
          L("`7 8`", "`7 8`"),
          L("`8 7`", "`8 7`"),
          L("`8 8`", "`8 8`"),
        ],
        "c",
      ),
    ]),
    quiz("mock-senior-two", L("Quiz: Mock interview: Senior, round two", "Квіз: Пробна співбесіда: Senior, другий раунд"), [
      q(
        "s1",
        L("A page with an infinite feed becomes slower the longer a user scrolls. What do you check first?", "Сторінка з нескінченною стрічкою гальмує дедалі більше, що довше прокручують. Що перевірити насамперед?"),
        [
          L("The number of `console.log` calls in production", "Кількість `console.log` у продакшні"),
          L("The number of DOM nodes and listeners", "Кількість вузлів DOM і обробників"),
          L("The version of TypeScript", "Версію TypeScript"),
          L("The size of the CSS file", "Розмір CSS-файлу"),
        ],
        "b",
        L("The number of DOM nodes and listeners: virtualise the list and remove listeners of rows that left", "Кількість вузлів DOM і обробників: віртуалізувати список і знімати обробники рядків, що зникли"),
      ),
      q(
        "s2",
        L("Two tabs of the same app edit the cart in `localStorage`. How do you keep them in sync?", "Дві вкладки одного застосунку змінюють кошик у `localStorage`. Як тримати їх узгодженими?"),
        [
          L("Reload both tabs every second", "Перезавантажувати обидві вкладки щосекунди"),
          L("Use `sessionStorage`", "Узяти `sessionStorage`"),
          L("It isn't possible", "Це неможливо"),
          L("Listen to the `storage` event", "Слухати подію `storage`"),
        ],
        "d",
        L("Listen to the `storage` event (or use `BroadcastChannel`) and re-read the cart", "Слухати подію `storage` (або взяти `BroadcastChannel`) і перечитувати кошик"),
      ),
      q(
        "s3",
        L("What does this print?\n\n```js\nconst results = [];\nconst tasks = [3, 1, 2].map((n) => () => new Promise((r) => setTimeout(() => { results.push(n); r(n); }, n * 5)));\nawait tasks.reduce((chain, task) => chain.then(task), Promise.resolve());\nconsole.log(results.join());\n```", "Що це надрукує?\n\n```js\nconst results = [];\nconst tasks = [3, 1, 2].map((n) => () => new Promise((r) => setTimeout(() => { results.push(n); r(n); }, n * 5)));\nawait tasks.reduce((chain, task) => chain.then(task), Promise.resolve());\nconsole.log(results.join());\n```"),
        [
          L("`1,2,3`", "`1,2,3`"),
          L("`3,2,1`", "`3,2,1`"),
          L("`3,1,2`", "`3,1,2`"),
          L("An empty line", "Порожній рядок"),
        ],
        "c",
      ),
      q(
        "s4",
        L("What does this print?\n\n```js\nconst obj = { x: 1 };\nconst proxy = new Proxy(obj, { get: (t, k) => (k in t ? t[k] : `no ${String(k)}`) });\nconsole.log(proxy.x, proxy.y, \"y\" in proxy);\n```", "Що це надрукує?\n\n```js\nconst obj = { x: 1 };\nconst proxy = new Proxy(obj, { get: (t, k) => (k in t ? t[k] : `no ${String(k)}`) });\nconsole.log(proxy.x, proxy.y, \"y\" in proxy);\n```"),
        [
          L("A TypeError", "TypeError"),
          L("`1 undefined false`", "`1 undefined false`"),
          L("`1 no y false`", "`1 no y false`"),
          L("`1 no y true`", "`1 no y true`"),
        ],
        "c",
      ),
      q(
        "s5",
        L("Which change most reduces the JavaScript a user downloads on the first visit?", "Яка зміна найбільше зменшить JavaScript, який користувач завантажує під час першого візиту?"),
        [
          L("Replace `let` with `var`", "Замінити `let` на `var`"),
          L("Remove comments", "Прибрати коментарі"),
          L("Split the code by routes", "Поділити код за маршрутами"),
          L("Rename variables to one letter by hand", "Вручну перейменувати змінні на одну літеру"),
        ],
        "c",
        L("Split the code by routes and load heavy parts with `import()`", "Поділити код за маршрутами й завантажувати важкі частини через `import()`"),
      ),
      q(
        "s6",
        L("A fast `onChange` sends requests, and a slow old answer overwrites a new one. Which fix is correct?", "Швидкий `onChange` надсилає запити, і повільна стара відповідь перекриває нову. Яке виправлення правильне?"),
        [
          L("Increase the timeout", "Збільшити тайм-аут"),
          L("Use `Promise.all`", "Узяти `Promise.all`"),
          L("Add `await` before `fetch`", "Додати `await` перед `fetch`"),
          L("Abort the previous request", "Скасовувати попередній запит"),
        ],
        "d",
        L("Abort the previous request or ignore answers that aren't for the latest input", "Скасовувати попередній запит або ігнорувати відповіді не на останній ввід"),
      ),
      q(
        "s7",
        L("What does this print?\n\n```js\nlet n = 0;\nconst obj = { valueOf() { return ++n; } };\nconsole.log(obj + obj, obj > 2);\n```", "Що це надрукує?\n\n```js\nlet n = 0;\nconst obj = { valueOf() { return ++n; } };\nconsole.log(obj + obj, obj > 2);\n```"),
        [
          L("`3 true`", "`3 true`"),
          L("`[object Object][object Object] false`", "`[object Object][object Object] false`"),
          L("`2 false`", "`2 false`"),
          L("`2 true`", "`2 true`"),
        ],
        "a",
      ),
      q(
        "s8",
        L("A library must support both `import` and `require`. What is the usual approach?", "Бібліотека має підтримувати й `import`, і `require`. Який звичний підхід?"),
        [
          L("Put everything into one global variable", "Покласти все в одну глобальну змінну"),
          L("Build both and list them in `exports`", "Зібрати обидва, описати в `exports`"),
          L("Write the code twice by hand", "Написати код двічі вручну"),
          L("Support only `require`", "Підтримувати лише `require`"),
        ],
        "b",
        L("Build both formats and describe them in the `exports` field of `package.json`", "Зібрати обидва формати й описати їх у полі `exports` у `package.json`"),
      ),
      q(
        "s9",
        L("What does this print?\n\n```js\nconst a = Promise.resolve(1);\nconst b = Promise.resolve(a);\nconst c = new Promise((r) => r(a));\nconsole.log(a === b, a === c);\n```", "Що це надрукує?\n\n```js\nconst a = Promise.resolve(1);\nconst b = Promise.resolve(a);\nconst c = new Promise((r) => r(a));\nconsole.log(a === b, a === c);\n```"),
        [
          L("`false false`", "`false false`"),
          L("`true false`", "`true false`"),
          L("`false true`", "`false true`"),
          L("`true true`", "`true true`"),
        ],
        "b",
      ),
      q(
        "s10",
        L("How do you find out what holds a leaked component in memory?", "Як дізнатися, що тримає в пам'яті компонент, який витікає?"),
        [
          L("Restart the browser", "Перезапустити браузер"),
          L("Compare two heap snapshots", "Порівняти два знімки купи"),
          L("Count `console.log` calls", "Порахувати виклики `console.log`"),
          L("Read the CSS", "Прочитати CSS"),
        ],
        "b",
        L("Compare two heap snapshots in DevTools and look at its Retainers", "Порівняти два знімки купи в DevTools і подивитися його Retainers"),
      ),
    ]),
  ],
};
