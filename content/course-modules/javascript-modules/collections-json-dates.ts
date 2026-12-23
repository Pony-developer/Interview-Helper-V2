import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const collectionsJsonDatesModule: ModuleDef = {
  slug: "collections-json-dates",
  title: L("Map, Set, JSON and dates", "Map, Set, JSON і дати"),
  slides: [
    lecture("map-set", L("Map, Set and their weak versions", "Map, Set та їхні слабкі версії")),
    lecture("json", L("JSON", "JSON")),
    lecture("dates", L("Dates and time", "Дати й час")),
    jsPractice({
      slug: "group-inventory",
      title: L("Practice: Group an inventory", "Практика: Згрупуйте склад"),
      starter: `function groupBy(items, fn) {
  return new Map();
}

function common(a, b) {
  return [];
}

const goods = [
  { name: "tea", type: "drink" },
  { name: "bun", type: "food" },
  { name: "cocoa", type: "drink" },
];
for (const [type, list] of groupBy(goods, (g) => g.type)) {
  console.log(type, list.map((g) => g.name).join("+"));
}
console.log(groupBy([1, 2, 3, 4], (n) => n % 2 === 0));
console.log(common([1, 2, 2, 3, NaN], [2, 3, 4, NaN]));
`,
      solution: `function groupBy(items, fn) {
  const groups = new Map();
  for (const item of items) {
    const key = fn(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
}

function common(a, b) {
  const inB = new Set(b);
  return [...new Set(a)].filter((x) => inB.has(x));
}

const goods = [
  { name: "tea", type: "drink" },
  { name: "bun", type: "food" },
  { name: "cocoa", type: "drink" },
];
for (const [type, list] of groupBy(goods, (g) => g.type)) {
  console.log(type, list.map((g) => g.name).join("+"));
}
console.log(groupBy([1, 2, 3, 4], (n) => n % 2 === 0));
console.log(common([1, 2, 2, 3, NaN], [2, 3, 4, NaN]));
`,
      expectedOutput: "drink tea+cocoa\nfood bun\nMap(2) { false => [ 1, 3 ], true => [ 2, 4 ] }\n[ 2, 3, NaN ]\n",
    }),
    jsPractice({
      slug: "json-config",
      title: L("Practice: Load a config safely", "Практика: Безпечне завантаження конфігурації"),
      starter: `function loadConfig(text) {
  return { ok: true, config: JSON.parse(text) };
}

function dump(config) {
  return JSON.stringify(config);
}

console.log(loadConfig("{oops"));
console.log(loadConfig("[1]"), loadConfig("null"));
console.log(loadConfig('{"port": "80"}'));
const res = loadConfig('{"startedAt": "2026-05-01T10:00:00.000Z"}');
console.log(res.ok, res.config.port, res.config.startedAt instanceof Date);
console.log(dump({ port: 1, apiSecret: "x", db: { SECRET_KEY: "y", host: "h" } }));
`,
      solution: `function loadConfig(text) {
  let config;
  try {
    config = JSON.parse(text, (key, value) => (key === "startedAt" ? new Date(value) : value));
  } catch {
    return { ok: false, error: "bad json" };
  }
  if (typeof config !== "object" || config === null || Array.isArray(config)) {
    return { ok: false, error: "not an object" };
  }
  const { port = 3000 } = config;
  if (!Number.isInteger(port) || port < 1 || port > 65535) return { ok: false, error: "bad port" };
  return { ok: true, config: { ...config, port } };
}

function dump(config) {
  return JSON.stringify(config, (key, value) => (key.toLowerCase().includes("secret") ? undefined : value));
}

console.log(loadConfig("{oops"));
console.log(loadConfig("[1]"), loadConfig("null"));
console.log(loadConfig('{"port": "80"}'));
const res = loadConfig('{"startedAt": "2026-05-01T10:00:00.000Z"}');
console.log(res.ok, res.config.port, res.config.startedAt instanceof Date);
console.log(dump({ port: 1, apiSecret: "x", db: { SECRET_KEY: "y", host: "h" } }));
`,
      expectedOutput: "{ ok: false, error: 'bad json' }\n{ ok: false, error: 'not an object' } { ok: false, error: 'not an object' }\n{ ok: false, error: 'bad port' }\ntrue 3000 true\n{\"port\":1,\"db\":{\"host\":\"h\"}}\n",
    }),
    quiz("collections-quiz", L("Quiz: Map, Set, JSON and dates", "Квіз: Map, Set, JSON і дати"), [
      q(
        "map-vs-object",
        L("When is a `Map` a better choice than an object?", "Коли `Map` кращий за об'єкт?"),
        [
          L("Entries are added and removed often", "Записи часто додаються та видаляються"),
          L("The keys come from users", "Ключі надходять від користувачів"),
          L("The keys are objects", "Ключі — об'єкти"),
          L("You need to send it as JSON directly", "Його треба одразу надіслати як JSON"),
        ],
        ["a","b","c"],
      ),
      q(
        "set-objects",
        L("What is `new Set([{}, {}, NaN, NaN]).size`?", "Чому дорівнює `new Set([{}, {}, NaN, NaN]).size`?"),
        [
          L("`4`", "`4`"),
          L("`1`", "`1`"),
          L("`3`", "`3`"),
          L("`2`", "`2`"),
        ],
        "c",
      ),
      q(
        "weakmap",
        L("Why doesn't `WeakMap` have a `size` property?", "Чому в `WeakMap` немає властивості `size`?"),
        [
          L("It is always empty", "Він завжди порожній"),
          L("Entries may vanish any time", "Записи можуть зникнути будь-коли"),
          L("It can hold only one entry", "Він може містити лише один запис"),
          L("It is called `length` there", "Там вона зветься `length`"),
        ],
        "b",
        L("Entries may be garbage-collected at any moment, so the number would be unpredictable", "Записи можуть бути зібрані будь-якої миті, тож число було б непередбачуваним"),
      ),
      q(
        "json-undefined",
        L("What is `JSON.stringify({ a: undefined, b: [undefined] })`?", "Чому дорівнює `JSON.stringify({ a: undefined, b: [undefined] })`?"),
        [
          L("`{\"a\":null,\"b\":[null]}`", "`{\"a\":null,\"b\":[null]}`"),
          L("`{\"b\":[null]}`", "`{\"b\":[null]}`"),
          L("`{\"a\":undefined,\"b\":[undefined]}`", "`{\"a\":undefined,\"b\":[undefined]}`"),
          L("`{\"b\":[]}`", "`{\"b\":[]}`"),
        ],
        "b",
      ),
      q(
        "json-nan",
        L("What happens to `NaN` in `JSON.stringify([NaN])`?", "Що станеться з `NaN` у `JSON.stringify([NaN])`?"),
        [
          L("It becomes `null`", "Він стане `null`"),
          L("It is removed", "Він зникне"),
          L("It stays `NaN`", "Він лишиться `NaN`"),
          L("A TypeError", "TypeError"),
        ],
        "a",
      ),
      q(
        "month-zero",
        L("Which date does `new Date(2026, 1, 1)` create?", "Яку дату створить `new Date(2026, 1, 1)`?"),
        [
          L("1 February 2026, UTC", "1 лютого 2026, UTC"),
          L("1 January 2026, local time", "1 січня 2026, місцевий час"),
          L("1 February 2026, local time", "1 лютого 2026, місцевий час"),
          L("2 January 2026, UTC", "2 січня 2026, UTC"),
        ],
        "c",
      ),
      q(
        "last-day",
        L("What does `new Date(2028, 2, 0).getDate()` return (2028 is a leap year)?", "Що поверне `new Date(2028, 2, 0).getDate()` (2028 — високосний)?"),
        [
          L("`0`", "`0`"),
          L("`29`", "`29`"),
          L("`31`", "`31`"),
          L("`NaN`", "`NaN`"),
        ],
        "b",
      ),
      q(
        "tojson",
        L("How does `JSON.stringify` turn a `Date` into a string?", "Як `JSON.stringify` перетворює `Date` на рядок?"),
        [
          L("It calls `valueOf`", "Викликає `valueOf`"),
          L("It calls `toString`", "Викликає `toString`"),
          L("It calls the object's `toJSON` method", "Викликає метод `toJSON` об'єкта"),
          L("It has a special rule just for dates", "Має окреме правило лише для дат"),
        ],
        "c",
      ),
    ]),
  ],
};
