import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const objectsModule: ModuleDef = {
  slug: "objects",
  title: L("Objects", "Об'єкти"),
  slides: [
    lecture("object-basics", L("Objects from the inside", "Об'єкти зсередини")),
    lecture("references-copying", L("References and copying", "Посилання та копіювання")),
    lecture("destructuring", L("Destructuring and spread", "Деструктуризація і spread")),
    lecture("symbols-primitives", L("Symbols and object-to-primitive conversion", "Символи та перетворення об'єктів на примітиви")),
    jsPractice({
      slug: "deep-get",
      title: L("Practice: Safe deep access", "Практика: Безпечний глибокий доступ"),
      starter: `function get(obj, path, fallback) {}

function setIn(obj, path, value) {
  return obj;
}

const data = { user: { name: "Ann", tags: ["x", "y"], age: 0 }, ui: { theme: "dark" } };
console.log(get(data, "user.tags.1"), get(data, "user.age", 99));
console.log(get(data, "user.address.city", "unknown"), get(null, "a.b", "nothing"));

const next = setIn(data, "user.name", "Bob");
console.log(data.user.name, next.user.name);
console.log(next.ui === data.ui, next.user === data.user);
console.log(setIn({}, "a.b.c", 1));
`,
      solution: `function get(obj, path, fallback) {
  let current = obj;
  for (const key of path.split(".")) {
    if (current == null) return fallback;
    current = current[key];
  }
  return current === undefined ? fallback : current;
}

function setIn(obj, path, value) {
  const [key, ...rest] = path.split(".");
  if (rest.length === 0) return { ...obj, [key]: value };
  return { ...obj, [key]: setIn(obj?.[key] ?? {}, rest.join("."), value) };
}

const data = { user: { name: "Ann", tags: ["x", "y"], age: 0 }, ui: { theme: "dark" } };
console.log(get(data, "user.tags.1"), get(data, "user.age", 99));
console.log(get(data, "user.address.city", "unknown"), get(null, "a.b", "nothing"));

const next = setIn(data, "user.name", "Bob");
console.log(data.user.name, next.user.name);
console.log(next.ui === data.ui, next.user === data.user);
console.log(setIn({}, "a.b.c", 1));
`,
      expectedOutput: "y 0\nunknown nothing\nAnn Bob\ntrue false\n{ a: { b: { c: 1 } } }\n",
    }),
    jsPractice({
      slug: "object-tools",
      title: L("Practice: pick, omit and invert", "Практика: pick, omit та invert"),
      starter: `const pick = (obj, keys) => obj;
const omit = (obj, keys) => obj;
const invert = (obj) => obj;
const diff = (a, b) => [];

const user = { id: 1, name: "Ann", password: "secret" };
console.log(pick(user, ["id", "name", "ghost"]));
console.log(omit(user, ["password"]));
console.log(invert({ a: "x", b: "y" }));
console.log(diff({ a: 1, b: 2, n: NaN }, { a: 1, b: 3, c: 4, n: NaN }));
`,
      solution: `const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => Object.hasOwn(obj, k)).map((k) => [k, obj[k]]));
const omit = (obj, keys) => Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));
const invert = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]));
const diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !Object.is(a[k], b[k])).sort();

const user = { id: 1, name: "Ann", password: "secret" };
console.log(pick(user, ["id", "name", "ghost"]));
console.log(omit(user, ["password"]));
console.log(invert({ a: "x", b: "y" }));
console.log(diff({ a: 1, b: 2, n: NaN }, { a: 1, b: 3, c: 4, n: NaN }));
`,
      expectedOutput: "{ id: 1, name: 'Ann' }\n{ id: 1, name: 'Ann' }\n{ x: 'a', y: 'b' }\n[ 'b', 'c' ]\n",
    }),
    quiz("objects-quiz", L("Quiz: Objects", "Квіз: Об'єкти"), [
      q(
        "ref-assign",
        L("What does this print?\n\n```js\nconst a = { n: 1 };\nconst b = { ...a };\nconst c = a;\nc.n = 2;\nconsole.log(a.n, b.n);\n```", "Що це надрукує?\n\n```js\nconst a = { n: 1 };\nconst b = { ...a };\nconst c = a;\nc.n = 2;\nconsole.log(a.n, b.n);\n```"),
        [
          L("`1 1`", "`1 1`"),
          L("`1 2`", "`1 2`"),
          L("`2 1`", "`2 1`"),
          L("`2 2`", "`2 2`"),
        ],
        "c",
      ),
      q(
        "param-reassign",
        L("What does this print?\n\n```js\nfunction change(o) {\n  o.x = 1;\n  o = { x: 2 };\n}\nconst obj = {};\nchange(obj);\nconsole.log(obj.x);\n```", "Що це надрукує?\n\n```js\nfunction change(o) {\n  o.x = 1;\n  o = { x: 2 };\n}\nconst obj = {};\nchange(obj);\nconsole.log(obj.x);\n```"),
        [
          L("`2`", "`2`"),
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
          L("A TypeError", "TypeError"),
        ],
        "b",
      ),
      q(
        "key-order",
        L("In what order are the keys of `{ z: 1, 10: 1, 2: 1, a: 1 }` visited?", "У якому порядку обходяться ключі `{ z: 1, 10: 1, 2: 1, a: 1 }`?"),
        [
          L("`z, 10, 2, a`", "`z, 10, 2, a`"),
          L("`10, 2, a, z`", "`10, 2, a, z`"),
          L("`2, 10, z, a`", "`2, 10, z, a`"),
          L("`2, 10, a, z`", "`2, 10, a, z`"),
        ],
        "c",
      ),
      q(
        "json-clone",
        L("What does `JSON.parse(JSON.stringify(obj))` damage?", "Що псує `JSON.parse(JSON.stringify(obj))`?"),
        [
          L("`Date` values become strings", "Значення `Date` стають рядками"),
          L("Numbers become strings", "Числа стають рядками"),
          L("A `Map` becomes `{}`", "`Map` стає `{}`"),
          L("`undefined` properties disappear", "Властивості з `undefined` зникають"),
        ],
        ["a","c","d"],
      ),
      q(
        "rest-object",
        L("What does this print?\n\n```js\nconst { a, ...rest } = { a: 1, b: 2, c: 3 };\nconsole.log(rest);\n```", "Що це надрукує?\n\n```js\nconst { a, ...rest } = { a: 1, b: 2, c: 3 };\nconsole.log(rest);\n```"),
        [
          L("`[ 2, 3 ]`", "`[ 2, 3 ]`"),
          L("`{ b: 2, c: 3 }`", "`{ b: 2, c: 3 }`"),
          L("`{ a: 1, b: 2, c: 3 }`", "`{ a: 1, b: 2, c: 3 }`"),
          L("`2 3`", "`2 3`"),
        ],
        "b",
      ),
      q(
        "freeze",
        L("What is true about `Object.freeze(obj)`?", "Що правда про `Object.freeze(obj)`?"),
        [
          L("It freezes all nested objects too", "Воно заморожує й усі вкладені об'єкти"),
          L("It makes the variable constant", "Воно робить змінну константою"),
          L("It returns a frozen copy", "Воно повертає заморожену копію"),
          L("It is shallow", "Воно поверхневе"),
        ],
        "d",
        L("It is shallow: nested objects can still be changed", "Воно поверхневе: вкладені об'єкти й далі можна змінювати"),
      ),
      q(
        "obj-key",
        L("What does this print?\n\n```js\nconst a = {}, k1 = { id: 1 }, k2 = { id: 2 };\na[k1] = \"first\";\na[k2] = \"second\";\nconsole.log(a[k1]);\n```", "Що це надрукує?\n\n```js\nconst a = {}, k1 = { id: 1 }, k2 = { id: 2 };\na[k1] = \"first\";\na[k2] = \"second\";\nconsole.log(a[k1]);\n```"),
        [
          L("`second`", "`second`"),
          L("A TypeError", "TypeError"),
          L("`first`", "`first`"),
          L("`undefined`", "`undefined`"),
        ],
        "a",
      ),
      q(
        "to-primitive",
        L("Which hint does `${obj}` in a template literal pass to `Symbol.toPrimitive`?", "Яку підказку передає `${obj}` у шаблонному рядку до `Symbol.toPrimitive`?"),
        [
          L("`\"default\"`", "`\"default\"`"),
          L("`\"string\"`", "`\"string\"`"),
          L("`\"object\"`", "`\"object\"`"),
          L("`\"number\"`", "`\"number\"`"),
        ],
        "b",
      ),
    ]),
  ],
};
