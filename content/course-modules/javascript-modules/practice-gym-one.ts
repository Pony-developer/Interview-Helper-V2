import type { ModuleDef } from "../types";
import { jsPractice, L, lecture } from "./shared";

export const practiceGymOneModule: ModuleDef = {
  slug: "practice-gym-one",
  title: L("Practice gym: warm-up", "Тренажер: розминка"),
  slides: [
    lecture("gym-rules", L("How to train", "Як тренуватися")),
    jsPractice({
      slug: "run-length",
      title: L("Practice: Squeeze a string", "Практика: Стисніть рядок"),
      starter: `function encode(text) {
  return text;
}

function decode(text) {
  return text;
}

for (const s of ["aaabcc", "abc", "", "zzzzzzzzzzzz", "ммиир"]) {
  const packed = encode(s);
  console.log(JSON.stringify(packed), decode(packed) === s);
}
console.log(decode("x3y10"));
`,
      solution: `function encode(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    let n = 1;
    while (text[i + n] === text[i]) n++;
    out += text[i] + (n > 1 ? n : "");
    i += n;
  }
  return out;
}

function decode(text) {
  return text.replace(/(\\D)(\\d+)/g, (_, ch, n) => ch.repeat(Number(n)));
}

for (const s of ["aaabcc", "abc", "", "zzzzzzzzzzzz", "ммиир"]) {
  const packed = encode(s);
  console.log(JSON.stringify(packed), decode(packed) === s);
}
console.log(decode("x3y10"));
`,
      expectedOutput: "\"a3bc2\" true\n\"abc\" true\n\"\" true\n\"z12\" true\n\"м2и2р\" true\nxxxyyyyyyyyyy\n",
    }),
    jsPractice({
      slug: "roman-numbers",
      title: L("Practice: Roman numbers", "Практика: Римські числа"),
      starter: `function toRoman(n) {
  return "";
}

function fromRoman(text) {
  return 0;
}

console.log([1, 4, 9, 14, 40, 99, 444, 2026, 3999].map(toRoman).join(" "));
console.log(["III", "XLII", "MCMXCIV"].map(fromRoman).join(" "));
let ok = true;
for (let i = 1; i < 4000; i++) if (fromRoman(toRoman(i)) !== i) ok = false;
console.log(ok);
`,
      solution: `const SIGNS = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

function toRoman(n) {
  let out = "";
  for (const [value, sign] of SIGNS) {
    while (n >= value) {
      out += sign;
      n -= value;
    }
  }
  return out;
}

function fromRoman(text) {
  const value = Object.fromEntries(SIGNS.map(([v, s]) => [s, v]));
  let sum = 0;
  for (let i = 0; i < text.length; i++) {
    const current = value[text[i]];
    const next = value[text[i + 1]] ?? 0;
    sum += current < next ? -current : current;
  }
  return sum;
}

console.log([1, 4, 9, 14, 40, 99, 444, 2026, 3999].map(toRoman).join(" "));
console.log(["III", "XLII", "MCMXCIV"].map(fromRoman).join(" "));
let ok = true;
for (let i = 1; i < 4000; i++) if (fromRoman(toRoman(i)) !== i) ok = false;
console.log(ok);
`,
      expectedOutput: "I IV IX XIV XL XCIX CDXLIV MMXXVI MMMCMXCIX\n3 42 1994\ntrue\n",
    }),
    jsPractice({
      slug: "caesar",
      title: L("Practice: The Caesar cipher", "Практика: Шифр Цезаря"),
      starter: `const ALPHABETS = ["abcdefghijklmnopqrstuvwxyz", "абвгґдеєжзиіїйклмнопрстуфхцчшщьюя"];

function caesar(text, shift) {
  return text;
}

console.log(caesar("Hello, World!", 3));
console.log(caesar(caesar("Hello, World!", 3), -3));
console.log(caesar("Привіт, Їжаче!", 1));
console.log(caesar("xyz", 29), caesar("Я", 34), caesar("a", -27));
`,
      solution: `const ALPHABETS = ["abcdefghijklmnopqrstuvwxyz", "абвгґдеєжзиіїйклмнопрстуфхцчшщьюя"];

function caesar(text, shift) {
  return [...text]
    .map((ch) => {
      const lower = ch.toLowerCase();
      const alphabet = ALPHABETS.find((a) => a.includes(lower));
      if (!alphabet) return ch;
      const size = alphabet.length;
      const moved = alphabet[(((alphabet.indexOf(lower) + shift) % size) + size) % size];
      return ch === lower ? moved : moved.toUpperCase();
    })
    .join("");
}

console.log(caesar("Hello, World!", 3));
console.log(caesar(caesar("Hello, World!", 3), -3));
console.log(caesar("Привіт, Їжаче!", 1));
console.log(caesar("xyz", 29), caesar("Я", 34), caesar("a", -27));
`,
      expectedOutput: "Khoor, Zruog!\nHello, World!\nРсігїу, Йзбшє!\nabc А z\n",
    }),
    jsPractice({
      slug: "key-case",
      title: L("Practice: Rename the keys", "Практика: Перейменуйте ключі"),
      starter: `const toCamel = (text) => text;
const toSnake = (text) => text;

function mapKeys(value, fn) {
  return value;
}

console.log(toCamel("first_name"), toCamel("a_b_c"), toCamel("id"));
console.log(toSnake("firstName"), toSnake("userID2"), toSnake("id"));
const answer = { user_id: 7, full_name: { first_name: "Ann" }, order_list: [{ total_sum: 5 }, null, "as_is"], created_at: new Date(0) };
console.log(mapKeys(answer, toCamel));
console.log(JSON.stringify(mapKeys(mapKeys(answer, toCamel), toSnake)) === JSON.stringify(answer));
`,
      solution: `const toCamel = (text) => text.replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());
const toSnake = (text) => text.replace(/[A-Z]+/g, (caps) => "_" + caps.toLowerCase());

function mapKeys(value, fn) {
  if (Array.isArray(value)) return value.map((item) => mapKeys(item, fn));
  if (value === null || typeof value !== "object" || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).map(([key, v]) => [fn(key), mapKeys(v, fn)]));
}

console.log(toCamel("first_name"), toCamel("a_b_c"), toCamel("id"));
console.log(toSnake("firstName"), toSnake("userID2"), toSnake("id"));
const answer = { user_id: 7, full_name: { first_name: "Ann" }, order_list: [{ total_sum: 5 }, null, "as_is"], created_at: new Date(0) };
console.log(mapKeys(answer, toCamel));
console.log(JSON.stringify(mapKeys(mapKeys(answer, toCamel), toSnake)) === JSON.stringify(answer));
`,
      expectedOutput: "firstName aBC id\nfirst_name user_id2 id\n{\n  userId: 7,\n  fullName: { firstName: 'Ann' },\n  orderList: [ { totalSum: 5 }, null, 'as_is' ],\n  createdAt: 1970-01-01T00:00:00.000Z\n}\ntrue\n",
    }),
    jsPractice({
      slug: "spiral",
      title: L("Practice: A spiral matrix", "Практика: Спіральна матриця"),
      starter: `function spiral(n) {
  return [];
}

function unroll(matrix) {
  return [];
}

for (const row of spiral(4)) console.log(row.map((x) => String(x).padStart(2)).join(" "));
console.log(spiral(1), spiral(2));
console.log(unroll([[1, 2, 3], [4, 5, 6]]).join(" "));
console.log(unroll([[1], [2], [3]]).join(" "), "|", unroll(spiral(5)).at(-1));
`,
      solution: `function walk(height, width, visit) {
  let top = 0, left = 0, bottom = height - 1, right = width - 1;
  while (top <= bottom && left <= right) {
    for (let x = left; x <= right; x++) visit(top, x);
    top++;
    for (let y = top; y <= bottom; y++) visit(y, right);
    right--;
    if (top <= bottom) for (let x = right; x >= left; x--) visit(bottom, x);
    bottom--;
    if (left <= right) for (let y = bottom; y >= top; y--) visit(y, left);
    left++;
  }
}

function spiral(n) {
  const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  let k = 0;
  walk(n, n, (y, x) => (matrix[y][x] = ++k));
  return matrix;
}

function unroll(matrix) {
  const out = [];
  walk(matrix.length, matrix[0].length, (y, x) => out.push(matrix[y][x]));
  return out;
}

for (const row of spiral(4)) console.log(row.map((x) => String(x).padStart(2)).join(" "));
console.log(spiral(1), spiral(2));
console.log(unroll([[1, 2, 3], [4, 5, 6]]).join(" "));
console.log(unroll([[1], [2], [3]]).join(" "), "|", unroll(spiral(5)).at(-1));
`,
      expectedOutput: " 1  2  3  4\n12 13 14  5\n11 16 15  6\n10  9  8  7\n[ [ 1 ] ] [ [ 1, 2 ], [ 4, 3 ] ]\n1 2 3 6 5 4\n1 2 3 | 25\n",
    }),
    jsPractice({
      slug: "month-calendar",
      title: L("Practice: A month calendar", "Практика: Календар на місяць"),
      starter: `function calendar(year, month) {
  return "Mo Tu We Th Fr Sa Su";
}

console.log(calendar(2026, 5));
console.log(calendar(2027, 2));
`,
      solution: `function calendar(year, month) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7;

  const cells = [
    ...new Array(offset).fill("  "),
    ...Array.from({ length: days }, (_, i) => String(i + 1).padStart(2)),
  ];
  const lines = ["Mo Tu We Th Fr Sa Su"];
  for (let i = 0; i < cells.length; i += 7) lines.push(cells.slice(i, i + 7).join(" "));
  return lines.join("\\n");
}

console.log(calendar(2026, 5));
console.log(calendar(2027, 2));
`,
      expectedOutput: "Mo Tu We Th Fr Sa Su\n             1  2  3\n 4  5  6  7  8  9 10\n11 12 13 14 15 16 17\n18 19 20 21 22 23 24\n25 26 27 28 29 30 31\nMo Tu We Th Fr Sa Su\n 1  2  3  4  5  6  7\n 8  9 10 11 12 13 14\n15 16 17 18 19 20 21\n22 23 24 25 26 27 28\n",
    }),
    jsPractice({
      slug: "tic-tac-toe",
      title: L("Practice: Tic-tac-toe", "Практика: Хрестики-нулики"),
      starter: `function judge(board) {
  return "draw";
}

for (const board of [".........", "X...O....", "XXXOO....", "XOXOOXXXO", "OOOXX.X..", "XX.......", "XXXOOO...", "O........", "XXXOO.O..", "XOXOXOXOX"]) {
  console.log(board, judge(board));
}
`,
      solution: `const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

function judge(board) {
  const count = (p) => [...board].filter((c) => c === p).length;
  const wins = (p) => LINES.some((line) => line.every((i) => board[i] === p));
  const lead = count("X") - count("O");
  const x = wins("X");
  const o = wins("O");

  if (lead !== 0 && lead !== 1) return "invalid";
  if ((x && lead !== 1) || (o && lead !== 0)) return "invalid";
  if (x) return "X wins";
  if (o) return "O wins";
  if (!board.includes(".")) return "draw";
  return lead === 0 ? "next: X" : "next: O";
}

for (const board of [".........", "X...O....", "XXXOO....", "XOXOOXXXO", "OOOXX.X..", "XX.......", "XXXOOO...", "O........", "XXXOO.O..", "XOXOXOXOX"]) {
  console.log(board, judge(board));
}
`,
      expectedOutput: "......... next: X\nX...O.... next: X\nXXXOO.... X wins\nXOXOOXXXO draw\nOOOXX.X.. O wins\nXX....... invalid\nXXXOOO... invalid\nO........ invalid\nXXXOO.O.. invalid\nXOXOXOXOX X wins\n",
    }),
    jsPractice({
      slug: "shop-discounts",
      title: L("Practice: Discounts in a shop", "Практика: Знижки в магазині"),
      starter: `function checkout(items, promos) {
  return { total: 0, saved: 0 };
}

const items = [
  { name: "tea", price: 40, qty: 7 },
  { name: "cake", price: 99.99, qty: 1 },
];
console.log(checkout(items, []));
console.log(checkout(items, [{ type: "threeForTwo", name: "tea" }]));
console.log(checkout(items, [{ type: "threeForTwo", name: "tea" }, { type: "percent", value: 10, from: 300 }]));
console.log(checkout(items, [{ type: "percent", value: 10, from: 300 }, { type: "magic" }, { type: "fixed", value: 50 }]));
console.log(checkout(items, [{ type: "fixed", value: 1000 }]));
`,
      solution: `const round = (n) => Math.round(n * 100) / 100;

const rules = {
  threeForTwo(total, { name }, items) {
    const item = items.find((i) => i.name === name);
    return item ? total - Math.floor(item.qty / 3) * item.price : total;
  },
  percent: (total, { value, from }) => (total >= from ? total * (1 - value / 100) : total),
  fixed: (total, { value }) => Math.max(0, total - value),
};

function checkout(items, promos) {
  const full = items.reduce((sum, { price, qty }) => sum + price * qty, 0);
  const total = promos.reduce((sum, promo) => rules[promo.type]?.(sum, promo, items) ?? sum, full);
  return { total: round(total), saved: round(full - total) };
}

const items = [
  { name: "tea", price: 40, qty: 7 },
  { name: "cake", price: 99.99, qty: 1 },
];
console.log(checkout(items, []));
console.log(checkout(items, [{ type: "threeForTwo", name: "tea" }]));
console.log(checkout(items, [{ type: "threeForTwo", name: "tea" }, { type: "percent", value: 10, from: 300 }]));
console.log(checkout(items, [{ type: "percent", value: 10, from: 300 }, { type: "magic" }, { type: "fixed", value: 50 }]));
console.log(checkout(items, [{ type: "fixed", value: 1000 }]));
`,
      expectedOutput: "{ total: 379.99, saved: 0 }\n{ total: 299.99, saved: 80 }\n{ total: 299.99, saved: 80 }\n{ total: 291.99, saved: 88 }\n{ total: 0, saved: 379.99 }\n",
    }),
  ],
};
