import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const arraysModule: ModuleDef = {
  slug: "arrays",
  title: L("Arrays", "Масиви"),
  slides: [
    lecture("array-basics", L("Array fundamentals", "Основи масивів")),
    lecture("array-iteration", L("map, filter, reduce and friends", "map, filter, reduce та інші")),
    lecture("sorting-copying", L("Sorting, and methods that mutate", "Сортування та методи, що змінюють масив")),
    jsPractice({
      slug: "order-report",
      title: L("Practice: Order report", "Практика: Звіт про замовлення"),
      starter: `const orders = [
  { id: 1, customer: "Olha", sum: 300, paid: true },
  { id: 2, customer: "Bohdan", sum: 150, paid: true },
  { id: 3, customer: "Olha", sum: 700, paid: false },
  { id: 4, customer: "Ann", sum: 90, paid: true },
  { id: 5, customer: "Bohdan", sum: 60, paid: true },
];

console.log("customers");
console.log("sum");
console.log("id");
console.log({});
`,
      solution: `const orders = [
  { id: 1, customer: "Olha", sum: 300, paid: true },
  { id: 2, customer: "Bohdan", sum: 150, paid: true },
  { id: 3, customer: "Olha", sum: 700, paid: false },
  { id: 4, customer: "Ann", sum: 90, paid: true },
  { id: 5, customer: "Bohdan", sum: 60, paid: true },
];

const paid = orders.filter((o) => o.paid);
console.log([...new Set(paid.map((o) => o.customer))].sort().join(", "));
console.log(paid.reduce((sum, o) => sum + o.sum, 0));
console.log(orders.reduce((best, o) => (o.sum > best.sum ? o : best)).id);
console.log(
  orders.reduce((acc, o) => {
    acc[o.customer] = (acc[o.customer] ?? 0) + 1;
    return acc;
  }, {}),
);
`,
      expectedOutput: "Ann, Bohdan, Olha\n600\n3\n{ Olha: 2, Bohdan: 2, Ann: 1 }\n",
    }),
    jsPractice({
      slug: "own-array-methods",
      title: L("Practice: Write your own map, filter and reduce", "Практика: Власні map, filter і reduce"),
      starter: `function map(arr, fn) {}

function filter(arr, fn) {}

function reduce(arr, fn, initial) {}

console.log(map([1, 2, 3], (x, i) => x * i));
console.log(filter([5, 6, 7, 8], (x, i) => i % 2 === 0));
console.log(reduce([1, 2, 3], (a, x) => a + x, 10));
console.log(reduce(["a", "b", "c"], (a, x) => a + x));
console.log(reduce([1, 2], (a, x) => \`\${a}-\${x}\`, undefined));
try {
  reduce([], () => {});
} catch (e) {
  console.log(e.name, e.message);
}
`,
      solution: `function map(arr, fn) {
  const out = [];
  for (let i = 0; i < arr.length; i++) out.push(fn(arr[i], i));
  return out;
}

function filter(arr, fn) {
  const out = [];
  for (let i = 0; i < arr.length; i++) if (fn(arr[i], i)) out.push(arr[i]);
  return out;
}

function reduce(arr, fn, ...rest) {
  let start = 0;
  let acc;
  if (rest.length > 0) {
    acc = rest[0];
  } else {
    if (arr.length === 0) throw new TypeError("Empty array");
    acc = arr[0];
    start = 1;
  }
  for (let i = start; i < arr.length; i++) acc = fn(acc, arr[i], i);
  return acc;
}

console.log(map([1, 2, 3], (x, i) => x * i));
console.log(filter([5, 6, 7, 8], (x, i) => i % 2 === 0));
console.log(reduce([1, 2, 3], (a, x) => a + x, 10));
console.log(reduce(["a", "b", "c"], (a, x) => a + x));
console.log(reduce([1, 2], (a, x) => \`\${a}-\${x}\`, undefined));
try {
  reduce([], () => {});
} catch (e) {
  console.log(e.name, e.message);
}
`,
      expectedOutput: "[ 0, 2, 6 ]\n[ 5, 7 ]\n16\nabc\nundefined-1-2\nTypeError Empty array\n",
    }),
    jsPractice({
      slug: "chunk-and-zip",
      title: L("Practice: chunk, zip and matrix", "Практика: chunk, zip і матриця"),
      starter: `const chunk = (arr, size) => [];
const zip = (a, b) => [];
const transpose = (matrix) => matrix;

console.log(chunk([1, 2, 3, 4, 5], 2));
console.log(zip(["a", "b", "c"], [1, 2]));
console.log(transpose([[1, 2, 3], [4, 5, 6]]));
console.log(chunk([], 3), zip([], [1]));
`,
      solution: `const chunk = (arr, size) => {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};
const zip = (a, b) => Array.from({ length: Math.min(a.length, b.length) }, (_, i) => [a[i], b[i]]);
const transpose = (matrix) => matrix[0].map((_, col) => matrix.map((row) => row[col]));

console.log(chunk([1, 2, 3, 4, 5], 2));
console.log(zip(["a", "b", "c"], [1, 2]));
console.log(transpose([[1, 2, 3], [4, 5, 6]]));
console.log(chunk([], 3), zip([], [1]));
`,
      expectedOutput: "[ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]\n[ [ 'a', 1 ], [ 'b', 2 ] ]\n[ [ 1, 4 ], [ 2, 5 ], [ 3, 6 ] ]\n[] []\n",
    }),
    quiz("arrays-quiz", L("Quiz: Arrays", "Квіз: Масиви"), [
      q(
        "sort-default",
        L("What does `[1, 10, 2].sort()` return?", "Що поверне `[1, 10, 2].sort()`?"),
        [
          L("`[1, 10, 2]`", "`[1, 10, 2]`"),
          L("`[10, 2, 1]`", "`[10, 2, 1]`"),
          L("`[1, 2, 10]`", "`[1, 2, 10]`"),
          L("A TypeError", "TypeError"),
        ],
        "a",
      ),
      q(
        "mutating",
        L("Which methods change the original array?", "Які методи змінюють вихідний масив?"),
        [
          L("`reverse`", "`reverse`"),
          L("`concat`", "`concat`"),
          L("`splice`", "`splice`"),
          L("`slice`", "`slice`"),
          L("`sort`", "`sort`"),
        ],
        ["a","c","e"],
      ),
      q(
        "map-noreturn",
        L("What does this print?\n\n```js\nconsole.log([1, 2].map((x) => { x * 2; }));\n```", "Що це надрукує?\n\n```js\nconsole.log([1, 2].map((x) => { x * 2; }));\n```"),
        [
          L("`[ 2, 4 ]`", "`[ 2, 4 ]`"),
          L("Two `undefined`", "Два `undefined`"),
          L("`[]`", "`[]`"),
          L("`[ 1, 2 ]`", "`[ 1, 2 ]`"),
        ],
        "b",
        L("`[ undefined, undefined ]`", "`[ undefined, undefined ]`"),
      ),
      q(
        "every-empty",
        L("What is `[].every((x) => x > 100)`?", "Чому дорівнює `[].every((x) => x > 100)`?"),
        [
          L("An error", "Помилка"),
          L("`false`", "`false`"),
          L("`true`", "`true`"),
          L("`undefined`", "`undefined`"),
        ],
        "c",
      ),
      q(
        "fill-shared",
        L("What does this print?\n\n```js\nconst grid = Array(2).fill([]);\ngrid[0].push(1);\nconsole.log(grid);\n```", "Що це надрукує?\n\n```js\nconst grid = Array(2).fill([]);\ngrid[0].push(1);\nconsole.log(grid);\n```"),
        [
          L("`[ [], [] ]`", "`[ [], [] ]`"),
          L("`[ [ 1 ], [] ]`", "`[ [ 1 ], [] ]`"),
          L("`[ 1, [] ]`", "`[ 1, [] ]`"),
          L("`[ [ 1 ], [ 1 ] ]`", "`[ [ 1 ], [ 1 ] ]`"),
        ],
        "d",
      ),
      q(
        "length-trick",
        L("What does this print?\n\n```js\nconst a = [1, 2, 3];\na.length = 1;\nconsole.log(a[2]);\n```", "Що це надрукує?\n\n```js\nconst a = [1, 2, 3];\na.length = 1;\nconsole.log(a[2]);\n```"),
        [
          L("`1`", "`1`"),
          L("`undefined`", "`undefined`"),
          L("A TypeError", "TypeError"),
          L("`3`", "`3`"),
        ],
        "b",
      ),
      q(
        "includes-nan",
        L("`[NaN].indexOf(NaN)` and `[NaN].includes(NaN)` return:", "`[NaN].indexOf(NaN)` і `[NaN].includes(NaN)` повернуть:"),
        [
          L("`0` and `true`", "`0` і `true`"),
          L("`-1` and `true`", "`-1` і `true`"),
          L("`0` and `false`", "`0` і `false`"),
          L("`-1` and `false`", "`-1` і `false`"),
        ],
        "b",
      ),
      q(
        "reduce-init",
        L("What happens in `[].reduce((a, b) => a + b)`?", "Що станеться в `[].reduce((a, b) => a + b)`?"),
        [
          L("It returns `NaN`", "Поверне `NaN`"),
          L("It returns `0`", "Поверне `0`"),
          L("A TypeError", "TypeError"),
          L("It returns `undefined`", "Поверне `undefined`"),
        ],
        "c",
        L("A TypeError: an empty array with no initial value", "TypeError: порожній масив без початкового значення"),
      ),
    ]),
  ],
};
