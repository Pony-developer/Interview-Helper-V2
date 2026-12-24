import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

/** A question about what a snippet prints; the code is the same in both languages. */
const prints = (code: string) =>
  L(`What does this print?\n\n\`\`\`js\n${code}\n\`\`\``, `Що це надрукує?\n\n\`\`\`js\n${code}\n\`\`\``);
const same = (text: string) => L(text, text);

const LESS_THAN_CHECK = `
const values = [0, 1, 10, -1, NaN, "", "0", "9", "10", "b", "B", true, false, null, undefined, [], [2], ["10"], [1, 2], {}, new Date(5)];
let mistakes = 0;
let checked = 0;
for (const a of values) {
  for (const b of values) {
    checked++;
    if (lessThan(a, b) !== (a < b) || lessOrEqual(a, b) !== (a <= b)) mistakes++;
  }
}
console.log(checked, "pairs,", mistakes, "mistakes");
console.log(compare(1, 2), compare(2, 1), compare(undefined, 1));
console.log(lessThan("10", "9"), lessThan("10", 9), lessOrEqual(null, 0), lessOrEqual(undefined, undefined));
`;

const OWN_PLUS_CHECK = `
const price = { [Symbol.toPrimitive]: (hint) => (hint === "string" ? "5 UAH" : 5) };
const two = { toString: () => "2" };
const three = { valueOf: () => 3, toString: () => "three" };
const values = [0, 1, NaN, "", "7", true, null, undefined, [], [1, 2], {}, () => 1, new Date(0), price, two, three];
let mistakes = 0;
let checked = 0;
for (const a of values) {
  for (const b of values) {
    checked++;
    if (!Object.is(plus(a, b), a + b)) mistakes++;
  }
}
console.log(checked, "pairs,", mistakes, "mistakes");
console.log(plus(price, 1), plus(two, 1), plus(three, 1));
console.log(toPrimitive(price, "string"), toPrimitive(three, "string"), toPrimitive(three, "number"));
try {
  plus(Object.create(null), 1);
} catch (e) {
  console.log(e.name);
}
`;

const MONEY_CHECK = `
const tea = new Money(12.5, "UAH");
const cake = new Money(50, "UAH");
const book = new Money(12.5, "USD");

console.log(\`\${tea}\`, String(cake));
console.log(tea < cake, cake - tea, Math.max(tea, cake));
console.log([cake, tea].sort((a, b) => a - b).join(", "));
console.log(tea == new Money(12.5, "UAH"), tea.equals(new Money(12.5, "UAH")), tea.equals(book));
console.log(String(tea.add(cake)));
try {
  tea.add(book);
} catch (e) {
  console.log(e.name, e.message);
}
console.log("no currency check:", tea + book);
`;

const FIX_COERCION_CHECK = `
const query = { min: "9", max: "100", page: "1", inStock: "false", discount: "" };
const products = [
  { name: "pen", price: "10", stock: 0 },
  { name: "bag", price: "95", stock: 3 },
  { name: "laptop", price: "1000", stock: null },
  { name: "cup", price: "9", stock: 5 },
];
console.log(products.filter((p) => inRange(p, query)).map((p) => p.name));
console.log(nextPage(query), onlyInStock(query), onlyInStock({ inStock: "true" }));
console.log(products.filter(isSoldOut).map((p) => p.name));
console.log(sortedPrices(products));
console.log(discountOf(query), discountOf({ discount: "0" }), discountOf({ discount: " 15 " }), discountOf({ discount: "a lot" }));
`;

export const typeCoercionModule: ModuleDef = {
  slug: "type-coercion",
  title: L("Type coercion: all the rules", "Приведення типів: усі правила"),
  slides: [
    lecture("conversion-tables", L("Three conversions: string, number, boolean", "Три перетворення: рядок, число, булеве")),
    lecture("operator-coercion", L("What each operator wants", "Чого хоче кожен оператор")),
    lecture("loose-equality", L("How == converts types", "Як == приводить типи")),
    lecture("relational-comparison", L("How < and > convert types", "Як < і > приводять типи")),
    quiz("comparison-quiz", L("Quiz: ==, < and >", "Квіз: ==, < і >"), [
      q(
        "bool-yes",
        prints(`const answer = "yes";\nconsole.log(Boolean(answer), answer == true);`),
        [same("`true true`"), same("`true false`"), same("`false false`"), same("`false true`")],
        "b",
        L("`Boolean` looks at the list of falsy values, while `==` turns `true` into `1` and `\"yes\"` into `NaN`", "`Boolean` дивиться у список хибних значень, а `==` робить із `true` одиницю, а з `\"yes\"` — `NaN`"),
      ),
      q(
        "null-zero",
        prints(`console.log(null > 0, null == 0, null >= 0);`),
        [same("`false false false`"), same("`false true true`"), same("`true false true`"), same("`false false true`")],
        "d",
        L("Comparisons turn `null` into `0`, but `==` lets `null` equal only `null` and `undefined`", "Порівняння роблять із `null` нуль, а в `==` він дорівнює лише `null` та `undefined`"),
      ),
      q(
        "undef-self",
        prints(`console.log(undefined == undefined, undefined >= undefined);`),
        [same("`true false`"), same("`true true`"), same("`false false`"), L("A TypeError", "TypeError")],
        "a",
        L("`==` sees the same type; `>=` turns both into `NaN`, and any comparison with `NaN` is false", "`==` бачить однаковий тип, а `>=` робить з обох `NaN`, порівняння з яким завжди хибне"),
      ),
      q(
        "two-twelve",
        prints(`console.log("2" > "12", "2" > 12);`),
        [same("`true true`"), same("`false false`"), same("`true false`"), same("`false true`")],
        "c",
        L("Two strings are compared by characters; with a number on one side both become numbers", "Два рядки порівнюються посимвольно, а з числом з одного боку обидва стають числами"),
      ),
      q(
        "bool-string",
        L("What does `==` do first in `true == \"1\"`?", "Що `==` робить першим у `true == \"1\"`?"),
        [
          L("Turns `true` into the number `1`", "Перетворює `true` на число `1`"),
          L("Turns `\"1\"` into the boolean `true`", "Перетворює `\"1\"` на булеве `true`"),
          L("Turns `true` into the string `\"true\"`", "Перетворює `true` на рядок `\"true\"`"),
          L("Compares the types and returns `false`", "Порівнює типи й повертає `false`"),
        ],
        "a",
        L("A boolean always becomes a number; then the pair `1 == \"1\"` is handled as number and string", "Булеве завжди стає числом, а далі пара `1 == \"1\"` обробляється як число і рядок"),
      ),
      q(
        "transitive",
        prints(`console.log("" == 0, 0 == "0", "" == "0");`),
        [same("`true true true`"), same("`false true false`"), same("`true true false`"), same("`true false false`")],
        "c",
        L("The last pair is two strings, so nothing is converted", "Остання пара — два рядки, тож нічого не перетворюється"),
      ),
      q(
        "chain-less",
        prints(`console.log(1 < 2 < 3, 3 > 2 > 1);`),
        [same("`true true`"), same("`true false`"), same("`false false`"), L("A SyntaxError", "SyntaxError")],
        "b",
        L("`3 > 2` is `true`, and `true > 1` is `1 > 1`", "`3 > 2` — це `true`, а `true > 1` — це `1 > 1`"),
      ),
      q(
        "dates",
        prints(`const a = new Date(0);\nconst b = new Date(0);\nconsole.log(a <= b, a >= b, a == b);`),
        [same("`true true true`"), same("`false false false`"), same("`false false true`"), same("`true true false`")],
        "d",
        L("`<=` and `>=` compare the numbers of milliseconds, `==` compares references", "`<=` і `>=` порівнюють мілісекунди, а `==` — посилання"),
      ),
      q(
        "nan-negation",
        L("`age` is `NaN`. Which conditions are true?", "`age` дорівнює `NaN`. Які умови істинні?"),
        [same("`age < 18`"), same("`age >= 18`"), same("`!(age < 18)`"), same("`age !== age`"), same("`age == NaN`")],
        ["c", "d"],
        L("Every comparison with `NaN` is false, so its negation is true", "Кожне порівняння з `NaN` хибне, тож його заперечення істинне"),
      ),
      q(
        "null-check",
        L("When is `value == null` true?", "Коли `value == null` істинне?"),
        [
          L("For `null`, `undefined`, `0` and `\"\"`", "Для `null`, `undefined`, `0` і `\"\"`"),
          L("For every falsy value", "Для кожного хибного значення"),
          L("Only for `null`", "Лише для `null`"),
          L("For `null` and `undefined`", "Для `null` і `undefined`"),
        ],
        "d",
      ),
    ]),
    jsPractice({
      slug: "less-than",
      title: L("Practice: Write your own <", "Практика: Власний <"),
      starter: `function compare(a, b) {
  return Number(a) < Number(b);
}

function lessThan(a, b) {
  return compare(a, b);
}

function lessOrEqual(a, b) {
  return !compare(b, a);
}
${LESS_THAN_CHECK}`,
      solution: `const isObject = (v) => (typeof v === "object" && v !== null) || typeof v === "function";

function toPrimitive(value) {
  if (!isObject(value)) return value;
  const result = value.valueOf();
  return isObject(result) ? value.toString() : result;
}

function compare(a, b) {
  const x = toPrimitive(a);
  const y = toPrimitive(b);
  if (typeof x === "string" && typeof y === "string") return x < y;
  const m = Number(x);
  const n = Number(y);
  if (Number.isNaN(m) || Number.isNaN(n)) return undefined;
  return m < n;
}

function lessThan(a, b) {
  return compare(a, b) === true;
}

function lessOrEqual(a, b) {
  return compare(b, a) === false;
}
${LESS_THAN_CHECK}`,
      expectedOutput: "441 pairs, 0 mistakes\ntrue false undefined\ntrue false true false\n",
    }),
    lecture("object-to-primitive", L("Objects in expressions", "Об'єкти у виразах")),
    jsPractice({
      slug: "own-plus",
      title: L("Practice: Write your own +", "Практика: Власний +"),
      starter: `function toPrimitive(value, hint) {
  return String(value);
}

function plus(a, b) {
  const x = toPrimitive(a, "default");
  const y = toPrimitive(b, "default");
  return x + y;
}
${OWN_PLUS_CHECK}`,
      solution: `const isObject = (v) => (typeof v === "object" && v !== null) || typeof v === "function";

function toPrimitive(value, hint) {
  if (!isObject(value)) return value;
  if (typeof value[Symbol.toPrimitive] === "function") {
    const result = value[Symbol.toPrimitive](hint);
    if (isObject(result)) throw new TypeError("Cannot convert object to primitive value");
    return result;
  }
  const order = hint === "string" ? ["toString", "valueOf"] : ["valueOf", "toString"];
  for (const name of order) {
    if (typeof value[name] !== "function") continue;
    const result = value[name]();
    if (!isObject(result)) return result;
  }
  throw new TypeError("Cannot convert object to primitive value");
}

function plus(a, b) {
  const x = toPrimitive(a, "default");
  const y = toPrimitive(b, "default");
  if (typeof x === "string" || typeof y === "string") return String(x) + String(y);
  return Number(x) + Number(y);
}
${OWN_PLUS_CHECK}`,
      expectedOutput: "256 pairs, 0 mistakes\n6 21 4\n5 UAH three 3\nTypeError\n",
    }),
    jsPractice({
      slug: "money-value",
      title: L("Practice: Money that can be compared", "Практика: Гроші, які можна порівнювати"),
      starter: `class Money {
  constructor(amount, currency) {
    this.amount = amount;
    this.currency = currency;
  }

  equals(other) {
    return this == other;
  }

  add(other) {
    return this + other;
  }
}
${MONEY_CHECK}`,
      solution: `class Money {
  constructor(amount, currency) {
    this.amount = amount;
    this.currency = currency;
  }

  [Symbol.toPrimitive](hint) {
    return hint === "string" ? \`\${this.amount.toFixed(2)} \${this.currency}\` : this.amount;
  }

  equals(other) {
    return this.amount === other.amount && this.currency === other.currency;
  }

  add(other) {
    if (this.currency !== other.currency) throw new TypeError(\`\${this.currency} + \${other.currency}\`);
    return new Money(this.amount + other.amount, this.currency);
  }
}
${MONEY_CHECK}`,
      expectedOutput: "12.50 UAH 50.00 UAH\ntrue 37.5 50\n12.50 UAH, 50.00 UAH\nfalse true false\n62.50 UAH\nTypeError UAH + USD\nno currency check: 25\n",
    }),
    lecture("equality-algorithms", L("Four kinds of equality", "Чотири види рівності")),
    jsPractice({
      slug: "fix-coercion",
      title: L("Practice: Repair a filter broken by coercion", "Практика: Полагодити фільтр, зламаний приведенням типів"),
      starter: `function inRange(product, query) {
  return product.price >= query.min && product.price <= query.max;
}

function nextPage(query) {
  return query.page + 1;
}

function onlyInStock(query) {
  return Boolean(query.inStock);
}

function isSoldOut(product) {
  return product.stock <= 0;
}

function sortedPrices(list) {
  return list.map((p) => p.price).sort();
}

function discountOf(query) {
  return query.discount >= 0 ? Number(query.discount) : null;
}
${FIX_COERCION_CHECK}`,
      solution: `function inRange(product, query) {
  const price = Number(product.price);
  return price >= Number(query.min) && price <= Number(query.max);
}

function nextPage(query) {
  return Number(query.page) + 1;
}

function onlyInStock(query) {
  return query.inStock === "true";
}

function isSoldOut(product) {
  return product.stock === 0;
}

function sortedPrices(list) {
  return list.map((p) => Number(p.price)).sort((a, b) => a - b);
}

function discountOf(query) {
  const text = query.discount.trim();
  const value = Number(text);
  return text === "" || Number.isNaN(value) ? null : value;
}
${FIX_COERCION_CHECK}`,
      expectedOutput: "[ 'pen', 'bag', 'cup' ]\n2 false true\n[ 'pen' ]\n[ 9, 10, 95, 1000 ]\nnull 0 15 null\n",
    }),
    quiz("coercion-rules-quiz", L("Quiz: Operators and objects", "Квіз: Оператори та об'єкти"), [
      q(
        "undefined-null-sum",
        prints(`console.log(1 + null, 1 + undefined, "1" + null);`),
        [same("`1 NaN 1null`"), same("`1 1 1null`"), same("`NaN NaN 1`"), same("`1null NaN 1null`")],
        "a",
        L("`null` becomes `0`, `undefined` becomes `NaN`, and with a string plus joins", "`null` стає `0`, `undefined` — `NaN`, а з рядком плюс з'єднує"),
      ),
      q(
        "parse-map",
        prints(`console.log(["1", "2", "3"].map(parseInt));`),
        [same("`[ 1, 2, 3 ]`"), same("`[ '1', '2', '3' ]`"), same("`[ 1, NaN, NaN ]`"), same("`[ NaN, 2, 3 ]`")],
        "c",
        L("`map` passes the index as the second argument, and `parseInt` takes it as the radix", "`map` передає індекс другим аргументом, а `parseInt` вважає його основою системи числення"),
      ),
      q(
        "increment",
        prints(`let a = "5";\nlet b = "5";\na++;\nb += 1;\nconsole.log(a, b);`),
        [same("`6 6`"), same("`6 51`"), same("`51 51`"), same("`NaN 51`")],
        "b",
        L("`++` is always numeric, `+=` is an ordinary plus", "`++` завжди числовий, а `+=` — звичайний плюс"),
      ),
      q(
        "number-strings",
        L("Which calls give `NaN`?", "Які виклики дають `NaN`?"),
        [same("`Number(\"\")`"), same("`Number(\"12px\")`"), same("`Number(undefined)`"), same("`Number(\"1e3\")`"), same("`Number(null)`")],
        ["b", "c"],
        L("An empty string and `null` give `0`, and `\"1e3\"` is a valid notation for `1000`", "Порожній рядок і `null` дають `0`, а `\"1e3\"` — чинний запис `1000`"),
      ),
      q(
        "two-steps",
        prints(`const two = { toString: () => "2" };\nconsole.log(two * 2, two + 2);`),
        [same("`4 4`"), same("`NaN 22`"), same("`22 22`"), same("`4 22`")],
        "d",
        L("The object becomes the string `\"2\"`; then `*` wants numbers, while `+` sees a string", "Об'єкт стає рядком `\"2\"`, далі `*` хоче чисел, а `+` бачить рядок"),
      ),
      q(
        "default-hint",
        L("Which operator gives an object the hint `\"default\"`?", "Який оператор дає об'єктові підказку `\"default\"`?"),
        [L("Binary `+`", "Бінарний `+`"), L("Unary `+`", "Унарний `+`"), L("Less than `<`", "Менше `<`"), L("Multiplication `*`", "Множення `*`")],
        "a",
        L("Plus can both add and join, so it states no preference. `==` with a primitive does the same", "Плюс уміє і додавати, і з'єднувати, тож не має вподобань. Так само `==` з примітивом"),
      ),
      q(
        "date-plus",
        L("What are the types of `date - 1000` and `date + 1000`?", "Які типи мають `date - 1000` і `date + 1000`?"),
        [L("A number and a number", "Число і число"), L("A date and a date", "Дата і дата"), L("A number and a string", "Число і рядок"), L("A string and a string", "Рядок і рядок")],
        "c",
        L("For the hint `\"default\"` a date chooses a string", "Для підказки `\"default\"` дата обирає рядок"),
      ),
      q(
        "switch-type",
        prints(`switch ("1") {\n  case 1: console.log("number"); break;\n  case true: console.log("boolean"); break;\n  default: console.log("none");\n}`),
        [same("`number`"), same("`boolean`"), same("`none`"), L("A TypeError", "TypeError")],
        "c",
        L("`switch` compares with `===`, so nothing is converted", "`switch` порівнює через `===`, тож нічого не перетворюється"),
      ),
      q(
        "includes-nan",
        prints(`const list = [NaN];\nconsole.log(list.includes(NaN), list.indexOf(NaN));`),
        [same("`true 0`"), same("`true -1`"), same("`false -1`"), same("`false 0`")],
        "b",
        L("`includes` treats `NaN` as equal to itself, `indexOf` uses `===`", "`includes` вважає `NaN` рівним собі, а `indexOf` вживає `===`"),
      ),
      q(
        "empty-array",
        L("What is true about `[]`?", "Що правда про `[]`?"),
        [
          L("`if ([])` runs its body", "`if ([])` виконує своє тіло"),
          same("`[] == false`"),
          same("`[] === []`"),
          same("`[] + 1 === 1`"),
        ],
        ["a", "b"],
        L("Every object is truthy, but `==` turns the array into `\"\"` and then `0`. And `[] + 1` is the string `\"1\"`", "Кожен об'єкт істинний, але `==` робить з масиву `\"\"`, а потім `0`. А `[] + 1` — це рядок `\"1\"`"),
      ),
    ]),
  ],
};
