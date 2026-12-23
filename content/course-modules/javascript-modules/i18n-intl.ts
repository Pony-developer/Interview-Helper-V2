import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const i18nIntlModule: ModuleDef = {
  slug: "i18n-intl",
  title: L("Languages and formats: Intl", "Мови та формати: Intl"),
  slides: [
    lecture("intl-formatting", L("Numbers, money and dates for people", "Числа, гроші та дати для людей")),
    lecture("plurals-translations", L("Plurals and translations", "Множина та переклади")),
    jsPractice({
      slug: "translator",
      title: L("Practice: A translator", "Практика: Перекладач"),
      starter: `function createTranslator(messages, lang, fallback) {
  return (key, params = {}) => key;
}

const messages = {
  uk: {
    hello: "Привіт, {name}! {name}, ти тут?",
    files: { one: "{count} файл", few: "{count} файли", many: "{count} файлів", other: "{count} файлу" },
  },
  en: {
    hello: "Hi, {name}!",
    bye: "Bye, {name} {what}",
    days: { one: "{count} day", other: "{count} days" },
  },
};
const t = createTranslator(messages, "uk", "en");
console.log(t("hello", { name: "Оля" }));
console.log([0, 1, 2, 5, 11, 21, 22, 1.5].map((count) => t("files", { count })).join(", "));
console.log(t("bye", { name: "Ann" }));
console.log(t("days", { count: 2 }), "|", t("days", { count: 1 }));
console.log(t("missing.key"));
`,
      solution: `function createTranslator(messages, lang, fallback) {
  return (key, params = {}) => {
    const found = [lang, fallback].find((l) => messages[l]?.[key] !== undefined);
    if (found === undefined) return key;

    let text = messages[found][key];
    if (typeof text === "object") {
      const form = new Intl.PluralRules(found).select(params.count);
      text = text[form] ?? text.other;
    }
    return text.replace(/\\{(\\w+)\\}/g, (match, name) => (Object.hasOwn(params, name) ? params[name] : match));
  };
}

const messages = {
  uk: {
    hello: "Привіт, {name}! {name}, ти тут?",
    files: { one: "{count} файл", few: "{count} файли", many: "{count} файлів", other: "{count} файлу" },
  },
  en: {
    hello: "Hi, {name}!",
    bye: "Bye, {name} {what}",
    days: { one: "{count} day", other: "{count} days" },
  },
};
const t = createTranslator(messages, "uk", "en");
console.log(t("hello", { name: "Оля" }));
console.log([0, 1, 2, 5, 11, 21, 22, 1.5].map((count) => t("files", { count })).join(", "));
console.log(t("bye", { name: "Ann" }));
console.log(t("days", { count: 2 }), "|", t("days", { count: 1 }));
console.log(t("missing.key"));
`,
      expectedOutput: "Привіт, Оля! Оля, ти тут?\n0 файлів, 1 файл, 2 файли, 5 файлів, 11 файлів, 21 файл, 22 файли, 1.5 файлу\nBye, Ann {what}\n2 days | 1 day\nmissing.key\n",
    }),
    jsPractice({
      slug: "time-ago",
      title: L("Practice: \"5 minutes ago\"", "Практика: «5 хвилин тому»"),
      starter: `function timeAgo(then, now) {
  return "";
}

const now = Date.UTC(2026, 4, 20, 12, 0, 0);
const min = 60 * 1000, hour = 60 * min, day = 24 * hour;
for (const diff of [0, 59 * 1000, min, 59 * min, hour, 23.9 * hour, day, 2.5 * day, 29 * day, 30 * day, -1]) {
  console.log(timeAgo(now - diff, now));
}
`,
      solution: `function timeAgo(then, now) {
  const seconds = Math.floor((now - then) / 1000);
  if (seconds < 0) return "in the future";
  if (seconds < 60) return "just now";
  const ago = (n, unit) => \`\${n} \${unit}\${n === 1 ? "" : "s"} ago\`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return ago(minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return ago(hours, "hour");
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return ago(days, "day");
  return new Date(then).toISOString().slice(0, 10);
}

const now = Date.UTC(2026, 4, 20, 12, 0, 0);
const min = 60 * 1000, hour = 60 * min, day = 24 * hour;
for (const diff of [0, 59 * 1000, min, 59 * min, hour, 23.9 * hour, day, 2.5 * day, 29 * day, 30 * day, -1]) {
  console.log(timeAgo(now - diff, now));
}
`,
      expectedOutput: "just now\njust now\n1 minute ago\n59 minutes ago\n1 hour ago\n23 hours ago\nyesterday\n2 days ago\n29 days ago\n2026-04-20\nin the future\n",
    }),
    quiz("intl-quiz", L("Quiz: Languages and formats", "Квіз: Мови та формати"), [
      q(
        "plural-12",
        L("Which plural form does Ukrainian use for the number 12?", "Яку форму множини в українській має число 12?"),
        [
          L("`few`", "`few`"),
          L("`many`", "`many`"),
          L("`other`", "`other`"),
          L("`one`", "`one`"),
        ],
        "b",
      ),
      q(
        "nbsp",
        L("Why does `new Intl.NumberFormat(\"uk\").format(10000).split(\" \")` give one element?", "Чому `new Intl.NumberFormat(\"uk\").format(10000).split(\" \")` дає один елемент?"),
        [
          L("Ukrainian doesn't separate thousands", "В українській тисячі не відокремлюють"),
          L("The separator is a non-breaking space", "Роздільник — нерозривний пробіл"),
          L("`format` returns a number", "`format` повертає число"),
          L("`split` doesn't work with `Intl`", "`split` не працює з `Intl`"),
        ],
        "b",
        L("The separator is a non-breaking space, a different character", "Роздільник — нерозривний пробіл, інший символ"),
      ),
      q(
        "tz-test",
        L("A test of a formatted date passes locally and fails in CI. What is the most likely reason?", "Тест із датою проходить локально й падає в CI. Яка найімовірніша причина?"),
        [
          L("`timeZone` isn't set", "Не задано `timeZone`"),
          L("The month is counted from 0", "Місяць рахується від 0"),
          L("Dates can't be tested", "Дати не можна тестувати"),
          L("CI doesn't support `Intl`", "CI не підтримує `Intl`"),
        ],
        "a",
        L("`timeZone` isn't set, and the server lives in a different one", "Не задано `timeZone`, а сервер живе в іншому поясі"),
      ),
      q(
        "formatter-loop",
        L("How do you format 10 000 prices quickly?", "Як швидко відформатувати 10 000 цін?"),
        [
          L("Create one `Intl.NumberFormat` before the loop", "Створити один `Intl.NumberFormat` перед циклом"),
          L("Create a formatter inside the loop", "Створювати форматер у циклі"),
          L("Call `toLocaleString` for each one", "Викликати `toLocaleString` для кожної"),
          L("Use `toFixed`", "Узяти `toFixed`"),
        ],
        "a",
      ),
      q(
        "concat-i18n",
        L("Why is `t(\"You have\") + n + t(\"new messages\")` a bad idea?", "Чим поганий вираз `t(\"You have\") + n + t(\"new messages\")`?"),
        [
          L("Word order differs", "Порядок слів у мовах різний"),
          L("`t` can be called only once", "`t` можна викликати лише раз"),
          L("Concatenation is slow", "Склеювання повільне"),
          L("It is fine", "Це нормально"),
        ],
        "a",
        L("Word order and plural forms differ between languages", "Порядок слів і форми множини в мовах різні"),
      ),
      q(
        "lang-attr",
        L("What is `<html lang=\"uk\">` for?", "Навіщо потрібен `<html lang=\"uk\">`?"),
        [
          L("It is only for search engines", "Лише для пошукових систем"),
          L("It changes the currency", "Він змінює валюту"),
          L("It translates the page", "Він перекладає сторінку"),
          L("It helps screen readers", "Для екранних читачів"),
        ],
        "d",
        L("Screen readers, hyphenation and spell-checking", "Для програм читання з екрана, переносів і перевірки правопису"),
      ),
    ]),
  ],
};
