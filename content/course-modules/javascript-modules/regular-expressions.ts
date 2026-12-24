import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const regularExpressionsModule: ModuleDef = {
  slug: "regular-expressions",
  title: L("Regular expressions", "Регулярні вирази"),
  slides: [
    lecture("regex-basics", L("Patterns from scratch", "Шаблони з нуля")),
    lecture("regex-groups", L("Groups, lookaround and methods", "Групи, перевірки довкола та методи")),
    lecture("regex-engine", L("How the engine searches: backtracking, y and m", "Як шукає рушій: перебір, y та m")),
    jsPractice({
      slug: "regex-extract",
      title: L("Practice: Extract data from text", "Практика: Витягніть дані з тексту"),
      starter: `const getTags = (text) => [];
const maskCards = (text) => text;
const parseQuery = (url) => ({});

console.log(getTags("Learning #JavaScript and #регулярні_вирази, #es6!"));
console.log(getTags("no tags"));
console.log(maskCards("Pay 1234 5678 9012 3456 or 1111-2222-3333-4444, call 12345"));
console.log(parseQuery("https://x.ua/?q=hello%20world&page=2#top"));
console.log(parseQuery("https://x.ua/"));
`,
      solution: `const getTags = (text) => [...text.matchAll(/#([\\p{L}\\p{N}_]+)/gu)].map((m) => m[1]);
const maskCards = (text) => text.replace(/\\b(?:\\d{4}[ -]?){3}(\\d{4})\\b/g, "**** $1");
const parseQuery = (url) =>
  Object.fromEntries([...url.matchAll(/[?&]([^=&#]+)=([^&#]*)/g)].map((m) => [m[1], decodeURIComponent(m[2])]));

console.log(getTags("Learning #JavaScript and #регулярні_вирази, #es6!"));
console.log(getTags("no tags"));
console.log(maskCards("Pay 1234 5678 9012 3456 or 1111-2222-3333-4444, call 12345"));
console.log(parseQuery("https://x.ua/?q=hello%20world&page=2#top"));
console.log(parseQuery("https://x.ua/"));
`,
      expectedOutput: "[ 'JavaScript', 'регулярні_вирази', 'es6' ]\n[]\nPay **** 3456 or **** 4444, call 12345\n{ q: 'hello world', page: '2' }\n{}\n",
    }),
    jsPractice({
      slug: "regex-template",
      title: L("Practice: A template engine", "Практика: Шаблонізатор"),
      starter: `function render(template, data) {
  return template;
}

const data = { user: { name: "Ann" }, n: 0, title: "js course" };
console.log(render("Hi, {{ user.name }}! You have {{n}} messages{{ user.age }}.", data));
console.log(render("{{ title | upper }} / {{title|nope}}", data));
console.log(render(String.raw\`Write \\{{ title }} to get {{ title }}\`, data));
console.log(render("{{ a.b.c }}|{{ user.name | lower }}", data));
`,
      solution: `function render(template, data) {
  const filters = {
    upper: (s) => s.toUpperCase(),
    lower: (s) => s.toLowerCase(),
    trim: (s) => s.trim(),
  };
  return template.replace(/(\\\\?)\\{\\{\\s*([\\w.]+)\\s*(?:\\|\\s*(\\w+)\\s*)?\\}\\}/g, (match, slash, path, filter) => {
    if (slash) return match.slice(1);
    const value = path.split(".").reduce((obj, key) => obj?.[key], data);
    const text = String(value ?? "");
    return filter && Object.hasOwn(filters, filter) ? filters[filter](text) : text;
  });
}

const data = { user: { name: "Ann" }, n: 0, title: "js course" };
console.log(render("Hi, {{ user.name }}! You have {{n}} messages{{ user.age }}.", data));
console.log(render("{{ title | upper }} / {{title|nope}}", data));
console.log(render(String.raw\`Write \\{{ title }} to get {{ title }}\`, data));
console.log(render("{{ a.b.c }}|{{ user.name | lower }}", data));
`,
      expectedOutput: "Hi, Ann! You have 0 messages.\nJS COURSE / js course\nWrite {{ title }} to get js course\n|ann\n",
    }),
    quiz("regex-quiz", L("Quiz: Regular expressions", "Квіз: Регулярні вирази"), [
      q(
        "anchors",
        L("Which strings pass `/^\\d{3}$/`?", "Які рядки пройдуть `/^\\d{3}$/`?"),
        [
          L("Those starting with three digits", "Ті, що починаються з трьох цифр"),
          L("Those with at least three digits", "Ті, що мають щонайменше три цифри"),
          L("Any containing three digits in a row", "Будь-які, що містять три цифри поспіль"),
          L("Only those made of exactly three digits", "Лише ті, що складаються рівно з трьох цифр"),
        ],
        "d",
      ),
      q(
        "greedy",
        L("What does this print?\n\n```js\nconsole.log(\"'a' and 'b'\".match(/'.*'/)[0]);\n```", "Що це надрукує?\n\n```js\nconsole.log(\"'a' and 'b'\".match(/'.*'/)[0]);\n```"),
        [
          L("`'a' and 'b'`", "`'a' and 'b'`"),
          L("`null`", "`null`"),
          L("`'a'`", "`'a'`"),
          L("`a`", "`a`"),
        ],
        "a",
      ),
      q(
        "global-test",
        L("What does this print?\n\n```js\nconst re = /a/g;\nconsole.log(re.test(\"a\"), re.test(\"a\"));\n```", "Що це надрукує?\n\n```js\nconst re = /a/g;\nconsole.log(re.test(\"a\"), re.test(\"a\"));\n```"),
        [
          L("`false true`", "`false true`"),
          L("`true true`", "`true true`"),
          L("`false false`", "`false false`"),
          L("`true false`", "`true false`"),
        ],
        "d",
      ),
      q(
        "lookahead",
        L("What does `\"10px 20em\".match(/\\d+(?=em)/)[0]` give?", "Що дасть `\"10px 20em\".match(/\\d+(?=em)/)[0]`?"),
        [
          L("`em`", "`em`"),
          L("`10`", "`10`"),
          L("`20`", "`20`"),
          L("`20em`", "`20em`"),
        ],
        "c",
      ),
      q(
        "ukr",
        L("Which pattern matches a whole word in Ukrainian?", "Який шаблон знаходить слово українською?"),
        [
          L("`/[а-я]+/`", "`/[а-я]+/`"),
          L("`/[a-z]+/i`", "`/[a-z]+/i`"),
          L("`/\\w+/`", "`/\\w+/`"),
          L("`/\\p{L}+/u`", "`/\\p{L}+/u`"),
        ],
        "d",
      ),
      q(
        "redos",
        L("What is ReDoS?", "Що таке ReDoS?"),
        [
          L("Replacing text with a regex on a server", "Заміна тексту виразом на сервері"),
          L("An attack with text slow for a regex", "Атака повільним для виразу текстом"),
          L("An error in the syntax of a regex", "Помилка в синтаксисі виразу"),
          L("A way to speed up regexes", "Спосіб прискорити вирази"),
        ],
        "b",
        L("An attack with text that makes a bad regex backtrack for a very long time", "Атака текстом, на якому невдалий вираз дуже довго перебирає варіанти"),
      ),
      q(
        "matchall",
        L("How do you get all matches together with their groups?", "Як отримати всі збіги разом із групами?"),
        [
          L("`str.match(/(\\w)(\\d)/g)`", "`str.match(/(\\w)(\\d)/g)`"),
          L("`[...str.matchAll(/(\\w)(\\d)/g)]`", "`[...str.matchAll(/(\\w)(\\d)/g)]`"),
          L("`str.search(/(\\w)(\\d)/g)`", "`str.search(/(\\w)(\\d)/g)`"),
          L("`/(\\w)(\\d)/.test(str)`", "`/(\\w)(\\d)/.test(str)`"),
        ],
        "b",
      ),
    ]),
    quiz("regex-engine-quiz", L("Quiz: How the engine searches", "Квіз: Як шукає рушій"), [
      q(
        "redos",
        L("Which patterns are at risk of catastrophic backtracking on a long string that almost matches?", "Яким шаблонам загрожує катастрофічний перебір на довгому рядку, що майже підходить?"),
        [
          L("`/^(a+)+$/`", "`/^(a+)+$/`"),
          L("`/^a+$/`", "`/^a+$/`"),
          L("`/^(\\w+\\s?)*$/`", "`/^(\\w+\\s?)*$/`"),
          L("`/^\\w+(\\s\\w+)*$/`", "`/^\\w+(\\s\\w+)*$/`"),
        ],
        ["a","c"],
        L("In both the same characters can be split into groups in a huge number of ways", "В обох ті самі символи можна розбити на групи величезною кількістю способів"),
      ),
      q(
        "greedy-back",
        L("What does this print?\n\n```js\nconsole.log('\"a\" and \"b\"'.match(/\".+\"/)[0]);\n```", "Що це надрукує?\n\n```js\nconsole.log('\"a\" and \"b\"'.match(/\".+\"/)[0]);\n```"),
        [
          L("`\"a\"`", "`\"a\"`"),
          L("`\"b\"`", "`\"b\"`"),
          L("`a`", "`a`"),
          L("`\"a\" and \"b\"`", "`\"a\" and \"b\"`"),
        ],
        "d",
        L("`.+` takes everything and then steps back to the last quote", "`.+` забирає все, а потім відступає до останньої лапки"),
      ),
      q(
        "sticky",
        L("How does the flag `y` differ from `g`?", "Чим прапорець `y` відрізняється від `g`?"),
        [
          L("It ignores letter case", "Не зважає на регістр"),
          L("The match must start exactly at `lastIndex`", "Збіг має починатися точно з `lastIndex`"),
          L("It finds matches from the end of the string", "Шукає збіги з кінця рядка"),
          L("It makes `^` match every line", "Застосовує `^` до кожного рядка"),
        ],
        "b",
      ),
    ]),
  ],
};
