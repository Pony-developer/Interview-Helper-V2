import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlI18nModule: ModuleDef = {
  slug: "html-i18n",
  title: L("Languages and directions", "Мови й напрямки"),
  slides: [
    lecture("lang-dir", L("Language and direction of text", "Мова й напрямок тексту")),
    htmlPractice({
      slug: "language-switch",
      title: L("Practice: A language switch", "Практика: Перемикач мов"),
      solution: `<nav aria-label="Language">
  <ul>
    <li><a href="/uk/" lang="uk" hreflang="uk">Українська</a></li>
    <li><a href="/en/" lang="en" hreflang="en" aria-current="page">English</a></li>
  </ul>
</nav>
`,
      checks: [
        check("1", L("Navigation `Language` with a list of two links", "Навігація `Language` зі списком із двох посилань"), "nav[aria-label=\"Language\" i]", "2 nav ul > li > a[href]"),
        check("2", L("`Українська`: language of the text and of the page", "`Українська`: мова тексту й сторінки"), "a[href^=\"/uk\"][lang=uk][hreflang=uk] ~ /українська/i"),
        check("3", L("`English` is current", "`English` — поточна"), "a[href^=\"/en\"][lang=en][hreflang=en][aria-current] ~ /english/i"),
      ],
    }),
    htmlPractice({
      slug: "multilingual-text",
      title: L("Practice: Several languages on a page", "Практика: Кілька мов на сторінці"),
      starter: `<p>There is no English word for Schadenfreude.</p>
<p>Shevchenko wrote: Борітеся — поборете.</p>
<p>Our sponsor is Meta Apple Windows.</p>
<ul>
  <li>إيان: 3 points</li>
  <li>Olena: 5 points</li>
</ul>
`,
      solution: `<p>There is no English word for <i lang="de">Schadenfreude</i>.</p>
<p>Shevchenko wrote: <q lang="uk">Борітеся — поборете</q>.</p>
<p>Our sponsor is <span translate="no">Meta Apple Windows</span>.</p>
<ul>
  <li><bdi>إيان</bdi>: 3 points</li>
  <li><bdi>Olena</bdi>: 5 points</li>
</ul>
`,
      checks: [
        check("1", L("The German word is in `<i lang=\"de\">`", "Німецьке слово в `<i lang=\"de\">`"), "i[lang=de] ~ /^schadenfreude$/i"),
        check("2", L("The quote is in `<q lang=\"uk\">`", "Цитата в `<q lang=\"uk\">`"), "q[lang=uk] ~ /борітеся/i"),
        check("3", L("The brand isn't translated", "Бренд не перекладається"), "[translate=no] ~ /^meta apple windows$/i"),
        check("4", L("Both names are isolated", "Обидва імені ізольовано"), "2 li > bdi:first-child", "bdi ~ /^olena$/i"),
      ],
    }),
    htmlPractice({
      slug: "rtl-page",
      title: L("Practice: From right to left", "Практика: Справа наліво"),
      starter: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>مرحبا</title>
  </head>
  <body>
    <h1>مرحبا</h1>
    <p>Hello, world!</p>
    <label>تعليق <textarea name="comment"></textarea></label>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8">
    <title>مرحبا</title>
  </head>
  <body>
    <h1>مرحبا</h1>
    <p lang="en" dir="ltr">Hello, world!</p>
    <label>تعليق <textarea name="comment" dir="auto"></textarea></label>
  </body>
</html>
`,
      checks: [
        check("1", L("The page is in Arabic, from right to left", "Сторінка арабська, справа наліво"), "html[lang=ar][dir=rtl]"),
        check("2", L("The English paragraph has its own language and direction", "Англійський абзац має власну мову й напрямок"), "p[lang^=en][dir=ltr]"),
        check("3", L("The field chooses the direction itself", "Поле вибирає напрямок саме"), "textarea[dir=auto]"),
      ],
    }),
    quiz("i18n-quiz", L("Quiz: Languages and directions", "Квіз: Мови й напрямки"), [
      q(
        "1",
        L("What's the code of the Ukrainian language?", "Який код української мови?"),
        [
          L("`ukr-UA`", "`ukr-UA`"),
          L("`uk`", "`uk`"),
          L("`ub`", "`ub`"),
          L("`ua`", "`ua`"),
        ],
        "b",
      ),
      q(
        "2",
        L("How should a link to the German version be called?", "Як назвати посилання на німецьку версію?"),
        [
          L("A flag", "Прапором"),
          L("`Німецька`", "`Німецька`"),
          L("`German`", "`German`"),
          L("`Deutsch`", "`Deutsch`"),
        ],
        "d",
      ),
      q(
        "3",
        L("What does `dir=\"auto\"` do?", "Що робить `dir=\"auto\"`?"),
        [
          L("Chooses the direction by the country", "Вибирає напрямок за країною"),
          L("Translates the text", "Перекладає текст"),
          L("Goes by the first letter's direction", "Вибирає напрямок за літерою"),
          L("Centers the text", "Центрує текст"),
        ],
        "c",
        L("Chooses the direction by the first letter of the text", "Вибирає напрямок за першою літерою тексту"),
      ),
      q(
        "4",
        L("What's the difference between `lang` and `hreflang` in a link?", "Чим у посиланні відрізняються `lang` і `hreflang`?"),
        [
          L("Nothing", "Нічим"),
          L("`hreflang` is for search engines only, and `lang` for browsers only", "`hreflang` лише для пошуковиків, `lang` лише для браузерів"),
          L("`lang` is about the link's text, `hreflang` about the page behind it", "`lang` — про текст посилання, `hreflang` — про сторінку за ним"),
          L("`lang` is obsolete", "`lang` застарів"),
        ],
        "c",
      ),
    ]),
  ],
};
