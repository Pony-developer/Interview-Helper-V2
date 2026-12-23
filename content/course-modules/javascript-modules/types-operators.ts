import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const typesOperatorsModule: ModuleDef = {
  slug: "types-operators",
  title: L("Types, operators and coercion", "Типи, оператори та приведення"),
  slides: [
    lecture("data-types", L("The eight data types", "Вісім типів даних")),
    lecture("numbers", L("Numbers, BigInt and Math", "Числа, BigInt і Math")),
    lecture("coercion", L("Type conversion and coercion", "Перетворення і приведення типів")),
    lecture("operators", L("Logical and other operators", "Логічні та інші оператори")),
    jsPractice({
      slug: "type-of",
      title: L("Practice: A better typeof", "Практика: Кращий typeof"),
      starter: `function typeName(value) {
  return typeof value;
}

for (const v of [null, [1], NaN, 5, "a", undefined, {}, () => 1, 10n, "NaN"]) {
  console.log(typeName(v));
}
`,
      solution: `function typeName(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (Number.isNaN(value)) return "nan";
  return typeof value;
}

for (const v of [null, [1], NaN, 5, "a", undefined, {}, () => 1, 10n, "NaN"]) {
  console.log(typeName(v));
}
`,
      expectedOutput: "null\narray\nnan\nnumber\nstring\nundefined\nobject\nfunction\nbigint\nstring\n",
    }),
    jsPractice({
      slug: "parse-price",
      title: L("Practice: Parse form input", "Практика: Розбір даних форми"),
      starter: `function parsePrice(input) {
  return Number(input);
}

function withDefault(price, fallback) {
  return price || fallback;
}

for (const s of ["100", " 12,50 ", "3.14159", "", "   ", "abc", "-5", "0", null, undefined]) {
  console.log(JSON.stringify(s), "->", parsePrice(s));
}
console.log(withDefault(parsePrice("0"), 99), withDefault(parsePrice("x"), 99));
`,
      solution: `function parsePrice(input) {
  if (input == null) return null;
  const text = input.trim().replace(",", ".");
  if (text === "") return null;
  const n = Number(text);
  if (Number.isNaN(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

function withDefault(price, fallback) {
  return price ?? fallback;
}

for (const s of ["100", " 12,50 ", "3.14159", "", "   ", "abc", "-5", "0", null, undefined]) {
  console.log(JSON.stringify(s), "->", parsePrice(s));
}
console.log(withDefault(parsePrice("0"), 99), withDefault(parsePrice("x"), 99));
`,
      expectedOutput: "\"100\" -> 100\n\" 12,50 \" -> 12.5\n\"3.14159\" -> 3.14\n\"\" -> null\n\"   \" -> null\n\"abc\" -> null\n\"-5\" -> null\n\"0\" -> 0\nnull -> null\nundefined -> null\n0 99\n",
    }),
    quiz("types-quiz", L("Quiz: Types and coercion", "Квіз: Типи та приведення"), [
      q(
        "typeof-fn",
        L("What is `typeof function () {}`?", "Чому дорівнює `typeof function () {}`?"),
        [
          L("`\"undefined\"`", "`\"undefined\"`"),
          L("`\"callable\"`", "`\"callable\"`"),
          L("`\"object\"`", "`\"object\"`"),
          L("`\"function\"`", "`\"function\"`"),
        ],
        "d",
      ),
      q(
        "plus-chain",
        L("What does this print?\n\n```js\nconsole.log(1 + 2 + \"3\" + 4 + 5);\n```", "Що це надрукує?\n\n```js\nconsole.log(1 + 2 + \"3\" + 4 + 5);\n```"),
        [
          L("`\"3345\"`", "`\"3345\"`"),
          L("`\"339\"`", "`\"339\"`"),
          L("`\"12345\"`", "`\"12345\"`"),
          L("`15`", "`15`"),
        ],
        "a",
      ),
      q(
        "falsy",
        L("Which values are falsy?", "Які значення хибні (falsy)?"),
        [
          L("`\"0\"`", "`\"0\"`"),
          L("`NaN`", "`NaN`"),
          L("`\"\"`", "`\"\"`"),
          L("`0n`", "`0n`"),
          L("`[]`", "`[]`"),
        ],
        ["b","c","d"],
      ),
      q(
        "nan",
        L("How do you reliably check that `x` is `NaN`?", "Як надійно перевірити, що `x` — це `NaN`?"),
        [
          L("`isNaN(x)`, because it never converts the argument", "`isNaN(x)`, бо вона ніколи не перетворює аргумент"),
          L("`Number.isNaN(x)`", "`Number.isNaN(x)`"),
          L("`typeof x === \"NaN\"`", "`typeof x === \"NaN\"`"),
          L("`x === NaN`", "`x === NaN`"),
        ],
        "b",
      ),
      q(
        "nullish",
        L("What does this print?\n\n```js\nconst opts = { retries: 0, label: null };\nconsole.log(opts.retries ?? 3, opts.label ?? \"none\");\n```", "Що це надрукує?\n\n```js\nconst opts = { retries: 0, label: null };\nconsole.log(opts.retries ?? 3, opts.label ?? \"none\");\n```"),
        [
          L("`0 null`", "`0 null`"),
          L("`0 none`", "`0 none`"),
          L("`3 none`", "`3 none`"),
          L("`3 null`", "`3 null`"),
        ],
        "b",
      ),
      q(
        "loose",
        L("Which comparisons are `true`?", "Які порівняння дають `true`?"),
        [
          L("`NaN == NaN`", "`NaN == NaN`"),
          L("`null == undefined`", "`null == undefined`"),
          L("`\"\" == 0`", "`\"\" == 0`"),
          L("`null == 0`", "`null == 0`"),
        ],
        ["b","c"],
      ),
      q(
        "string-compare",
        L("What is `\"10\" < \"9\"` and why?", "Чому дорівнює `\"10\" < \"9\"` і чому?"),
        [
          L("`true`: both are strings", "`true`: обидва — рядки"),
          L("`false`: the longer string is always greater", "`false`: довший рядок завжди більший"),
          L("`false`: both are converted to numbers", "`false`: обидва перетворюються на числа"),
          L("A TypeError", "TypeError"),
        ],
        "a",
        L("`true`: both are strings, so characters are compared and `\"1\"` comes before `\"9\"`", "`true`: обидва — рядки, тож порівнюються символи, а `\"1\"` іде перед `\"9\"`"),
      ),
      q(
        "bigint",
        L("What happens on `10n + 5`?", "Що станеться на `10n + 5`?"),
        [
          L("`15n`", "`15n`"),
          L("A TypeError", "TypeError"),
          L("`15`", "`15`"),
          L("`\"10n5\"`", "`\"10n5\"`"),
        ],
        "b",
        L("A TypeError: BigInt and Number can't be mixed", "TypeError: BigInt і Number змішувати не можна"),
      ),
      q(
        "and-value",
        L("What does `\"a\" && 0 && \"b\"` evaluate to?", "Який результат виразу `\"a\" && 0 && \"b\"`?"),
        [
          L("`\"a\"`", "`\"a\"`"),
          L("`false`", "`false`"),
          L("`0`", "`0`"),
          L("`\"b\"`", "`\"b\"`"),
        ],
        "c",
      ),
    ]),
  ],
};
