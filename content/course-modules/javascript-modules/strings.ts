import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const stringsModule: ModuleDef = {
  slug: "strings",
  title: L("Strings", "Рядки"),
  slides: [
    lecture("strings-basics", L("Working with strings", "Робота з рядками")),
    lecture("unicode", L("Unicode, emoji and Intl", "Юнікод, емодзі та Intl")),
    lecture("tagged-templates", L("Tagged templates", "Теговані шаблони")),
    jsPractice({
      slug: "palindrome",
      title: L("Practice: Palindromes", "Практика: Паліндроми"),
      starter: `function isPalindrome(text) {
  return false;
}

console.log(isPalindrome("level"));
console.log(isPalindrome("A man, a plan, a canal: Panama"));
console.log(isPalindrome("Я несу гусеня"));
console.log(isPalindrome("JavaScript"));
console.log(isPalindrome("12 / 21"));
`,
      solution: `function isPalindrome(text) {
  const clean = text.toLowerCase().replace(/[^\\p{L}\\p{N}]/gu, "");
  return clean === [...clean].reverse().join("");
}

console.log(isPalindrome("level"));
console.log(isPalindrome("A man, a plan, a canal: Panama"));
console.log(isPalindrome("Я несу гусеня"));
console.log(isPalindrome("JavaScript"));
console.log(isPalindrome("12 / 21"));
`,
      expectedOutput: "true\ntrue\ntrue\nfalse\ntrue\n",
    }),
    jsPractice({
      slug: "word-stats",
      title: L("Practice: Word statistics", "Практика: Статистика слів"),
      starter: `function wordStats(text) {
  return { words: 0, longest: "", top: "" };
}

console.log(wordStats("The cat saw the dog.  The dog ran, quickly."));
console.log(wordStats("one two"));
`,
      solution: `function wordStats(text) {
  const words = text.replace(/[.,]/g, "").split(/\\s+/).filter(Boolean);
  let longest = "";
  for (const w of words) if (w.length > longest.length) longest = w;

  const counts = new Map();
  for (const w of words) {
    const key = w.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let top = "";
  for (const [word, n] of counts) if (n > (counts.get(top) ?? 0)) top = word;
  return { words: words.length, longest, top };
}

console.log(wordStats("The cat saw the dog.  The dog ran, quickly."));
console.log(wordStats("one two"));
`,
      expectedOutput: "{ words: 9, longest: 'quickly', top: 'the' }\n{ words: 2, longest: 'one', top: 'one' }\n",
    }),
    jsPractice({
      slug: "html-tag",
      title: L("Practice: A safe html tag", "Практика: Безпечний тег html"),
      starter: `function html(strings, ...values) {
  return String.raw({ raw: strings }, ...values);
}

const user = { name: '<b>"Eve" & co</b>', tags: ["a>b", "c"], bio: null };
console.log(html\`<h1>\${user.name}</h1>\`);
console.log(html\`<p>\${user.tags}</p>\`);
console.log(html\`<i>\${user.bio}\${undefined}\${false}\${0}</i>\`);
`,
      solution: `function html(strings, ...values) {
  const escape = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const render = (v) => {
    if (v == null || v === false) return "";
    if (Array.isArray(v)) return v.map(render).join("");
    return escape(v);
  };
  return strings.reduce((out, part, i) => out + part + (i < values.length ? render(values[i]) : ""), "");
}

const user = { name: '<b>"Eve" & co</b>', tags: ["a>b", "c"], bio: null };
console.log(html\`<h1>\${user.name}</h1>\`);
console.log(html\`<p>\${user.tags}</p>\`);
console.log(html\`<i>\${user.bio}\${undefined}\${false}\${0}</i>\`);
`,
      expectedOutput: "<h1>&lt;b&gt;&quot;Eve&quot; &amp; co&lt;/b&gt;</h1>\n<p>a&gt;bc</p>\n<i>0</i>\n",
    }),
    quiz("strings-quiz", L("Quiz: Strings", "Квіз: Рядки"), [
      q(
        "immutable",
        L("What does this print?\n\n```js\nlet s = \"cat\";\ns.replace(\"c\", \"b\");\nconsole.log(s);\n```", "Що це надрукує?\n\n```js\nlet s = \"cat\";\ns.replace(\"c\", \"b\");\nconsole.log(s);\n```"),
        [
          L("`cat`", "`cat`"),
          L("`undefined`", "`undefined`"),
          L("`bat`", "`bat`"),
          L("A TypeError", "TypeError"),
        ],
        "a",
      ),
      q(
        "slice-neg",
        L("What is `\"JavaScript\".slice(-6, -3)`?", "Чому дорівнює `\"JavaScript\".slice(-6, -3)`?"),
        [
          L("`\"Scr\"`", "`\"Scr\"`"),
          L("`\"\"`", "`\"\"`"),
          L("`\"Script\"`", "`\"Script\"`"),
          L("`\"ipt\"`", "`\"ipt\"`"),
        ],
        "a",
      ),
      q(
        "emoji",
        L("Why is `\"😀\".length` equal to 2?", "Чому `\"😀\".length` дорівнює 2?"),
        [
          L("It counts bytes", "Він рахує байти"),
          L("It is a browser bug", "Це баг браузера"),
          L("It counts UTF-16 units", "Рахуються одиниці UTF-16"),
          L("Emoji include an invisible space", "Емодзі містять невидимий пробіл"),
        ],
        "c",
        L("`length` counts UTF-16 units, and this character needs two", "`length` рахує одиниці UTF-16, а цьому символу їх потрібно дві"),
      ),
      q(
        "reverse",
        L("Which expression reverses a string without breaking simple emoji?", "Який вираз перевертає рядок, не ламаючи простих емодзі?"),
        [
          L("`[...s].reverse().join(\"\")`", "`[...s].reverse().join(\"\")`"),
          L("`s.slice(-1, 0)`", "`s.slice(-1, 0)`"),
          L("`s.reverse()`", "`s.reverse()`"),
          L("`s.split(\"\").reverse().join(\"\")`", "`s.split(\"\").reverse().join(\"\")`"),
        ],
        "a",
      ),
      q(
        "tag-args",
        L("How many elements does `strings` have in ``tag`a${1}b${2}` ``?", "Скільки елементів має `strings` у ``tag`a${1}b${2}` ``?"),
        [
          L("Two", "Два"),
          L("Four", "Чотири"),
          L("Three", "Три"),
          L("One", "Один"),
        ],
        "c",
        L("Three: `\"a\"`, `\"b\"` and `\"\"`", "Три: `\"a\"`, `\"b\"` і `\"\"`"),
      ),
      q(
        "pad",
        L("How do you turn the number `7` into `\"007\"`?", "Як перетворити число `7` на `\"007\"`?"),
        [
          L("`(7).toFixed(3)`", "`(7).toFixed(3)`"),
          L("`(7).padStart(3)`", "`(7).padStart(3)`"),
          L("`String(7).padStart(3, \"0\")`", "`String(7).padStart(3, \"0\")`"),
          L("`\"7\".repeat(3)`", "`\"7\".repeat(3)`"),
        ],
        "c",
      ),
      q(
        "collator",
        L("How do you sort Ukrainian words in the right alphabetical order?", "Як відсортувати українські слова за абеткою?"),
        [
          L("`words.sort((a, b) => a - b)`", "`words.sort((a, b) => a - b)`"),
          L("`words.sort()`", "`words.sort()`"),
          L("With `Intl.Collator(\"uk\")`", "Через `Intl.Collator(\"uk\")`"),
          L("`words.sort((a, b) => a > b)`", "`words.sort((a, b) => a > b)`"),
        ],
        "c",
        L("`words.sort(new Intl.Collator(\"uk\").compare)`", "`words.sort(new Intl.Collator(\"uk\").compare)`"),
      ),
    ]),
  ],
};
