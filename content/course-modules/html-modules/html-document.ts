import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlDocumentModule: ModuleDef = {
  slug: "html-document",
  title: L("The skeleton of a page", "Скелет сторінки"),
  slides: [
    lecture("document-structure", L("Doctype, html, head and body", "Doctype, html, head і body")),
    htmlPractice({
      slug: "blank-document",
      title: L("Practice: A complete page", "Практика: Повна сторінка"),
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Space Club</title>
  </head>
  <body>
    <h1>Welcome to the club</h1>
  </body>
</html>
`,
      checks: [
        check("1", L("The page starts with `<!DOCTYPE html>`", "Сторінка починається з `<!DOCTYPE html>`"), "doctype()"),
        check("2", L("The language of the page is English", "Мова сторінки — англійська"), "html[lang^=en]"),
        check("3", L("The encoding is `utf-8`", "Кодування `utf-8`"), "head > meta[charset=\"utf-8\" i]"),
        check("4", L("There's a viewport with `width=device-width`", "Є viewport із `width=device-width`"), "head > meta[name=viewport][content*=\"width=device-width\"]"),
        check("5", L("The title is `Space Club`", "Назва — `Space Club`"), "head > title ~ /^space club$/i"),
        check("6", L("The heading is inside `<body>`", "Заголовок усередині `<body>`"), "body > h1 ~ /welcome to the club/i", "source /<body/"),
      ],
    }),
    htmlPractice({
      slug: "document-fix",
      title: L("Practice: Fix the skeleton", "Практика: Полагодьте скелет"),
      starter: `<html>
  <body>
    <title>Kyiv Planetarium</title>
    <h1>Kyiv Planetarium</h1>
    <p>Shows every day at 18:00.</p>
    <meta charset="utf-8">
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="uk">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kyiv Planetarium</title>
  </head>
  <body>
    <h1>Kyiv Planetarium</h1>
    <p>Shows every day at 18:00.</p>
  </body>
</html>
`,
      checks: [
        check("1", L("There's a doctype, and the language is `uk`", "Є doctype, мова — `uk`"), "doctype()", "html[lang=uk]"),
        check("2", L("The encoding comes first in `<head>`", "Кодування — першим у `<head>`"), "head > meta[charset]:first-child"),
        check("3", L("A viewport for phones", "Viewport для телефонів"), "head > meta[name=viewport][content*=\"width=device-width\"]"),
        check("4", L("The title is in `<head>`, not in `<body>`", "Назва в `<head>`, а не в `<body>`"), "head > title ~ /planetarium/i", "! body title", "! body meta"),
      ],
    }),
    lecture("head-resources", L("What else goes into head", "Що ще кладуть у head")),
    htmlPractice({
      slug: "head-connect",
      title: L("Practice: Connect the files", "Практика: Під'єднайте файли"),
      starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tents — Space Club</title>
  </head>
  <body>
    <h1>Tents</h1>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tents — Space Club</title>
    <meta name="description" content="Light tents for two people: 12 models from 900 grams, with delivery in a day.">
    <link rel="icon" href="favicon.svg">
    <link rel="stylesheet" href="css/style.css">
    <script src="js/app.js" defer></script>
  </head>
  <body>
    <h1>Tents</h1>
  </body>
</html>
`,
      checks: [
        check("1", L("The stylesheet is connected", "Таблицю стилів під'єднано"), "head > link[rel=stylesheet][href=\"css/style.css\"]"),
        check("2", L("The script is in `head` and deferred (`defer` or `type=module`)", "Скрипт у `head` і відкладений (`defer` або `type=module`)"), "head > script[src=\"js/app.js\"]:is([defer], [type=module])"),
        check("3", L("The icon is connected", "Піктограму під'єднано"), "head > link[rel~=icon][href=\"favicon.svg\"]"),
        check("4", L("A description of 50–160 characters", "Опис на 50–160 символів"), "head > meta[name=description]", "source /content=\"[^\"]{50,160}\"/"),
      ],
    }),
    htmlPractice({
      slug: "title-per-page",
      title: L("Practice: Titles that help", "Практика: Назви, що допомагають"),
      starter: `<ul>
  <li>Space Club - Home</li>
  <li>Space Club - Home</li>
  <li>Space Club - Home</li>
</ul>

<!-- The pages: Tents, Boots, Contacts -->
`,
      solution: `<ul>
  <li>Tents — Space Club</li>
  <li>Boots — Space Club</li>
  <li>Contacts — Space Club</li>
</ul>
`,
      checks: [
        check("1", L("The title of the tents page", "Назва сторінки наметів"), "li ~ /^tents\\s*[—–|·-]\\s*space club$/i"),
        check("2", L("The title of the boots page", "Назва сторінки черевиків"), "li ~ /^boots\\s*[—–|·-]\\s*space club$/i"),
        check("3", L("The title of the contacts page", "Назва сторінки контактів"), "li ~ /^contacts\\s*[—–|·-]\\s*space club$/i"),
        check("4", L("There are no `Home` titles any more", "Назв `Home` більше немає"), "li !~ /home/i", "3 li"),
      ],
    }),
    quiz("document-quiz", L("Quiz: The skeleton of a page", "Квіз: Скелет сторінки"), [
      q(
        "1",
        L("What happens without `<!DOCTYPE html>`?", "Що буде без `<!DOCTYPE html>`?"),
        [
          L("Nothing changes", "Нічого не зміниться"),
          L("The browser turns on quirks mode", "Браузер увімкне quirks mode"),
          L("The page won't open", "Сторінка не відкриється"),
          L("Only text will be shown", "Буде видно лише текст"),
        ],
        "b",
      ),
      q(
        "2",
        L("On a phone the page looks like a tiny copy of the desktop one. What's missing?", "На телефоні сторінка має вигляд крихітної копії десктопної. Чого бракує?"),
        [
          L("`<meta charset>`", "`<meta charset>`"),
          L("`<meta name=\"viewport\" …>`", "`<meta name=\"viewport\" …>`"),
          L("`<meta name=\"description\">`", "`<meta name=\"description\">`"),
          L("`lang`", "`lang`"),
        ],
        "b",
      ),
      q(
        "3",
        L("Instead of Ukrainian letters there are strange characters. What's the likely reason?", "Замість українських літер дивні символи. Яка ймовірна причина?"),
        [
          L("`<meta charset>` is missing", "Немає `<meta charset>`"),
          L("The doctype is missing", "Бракує doctype"),
          L("No `lang=\"uk\"`", "Немає `lang=\"uk\"`"),
          L("No Ukrainian font on the server", "На сервері немає українського шрифту"),
        ],
        "a",
        L("No `<meta charset=\"utf-8\">`, or the file is saved in another encoding", "Немає `<meta charset=\"utf-8\">` або файл збережено в іншому кодуванні"),
      ),
      q(
        "4",
        L("What does `lang` affect?", "На що впливає `lang`?"),
        [
          L("The browser's offer to translate", "Пропозицію браузера перекласти"),
          L("The encoding", "Кодування"),
          L("How a screen reader pronounces the text", "Вимову екранного читача"),
          L("Hyphenation and quotation marks", "Переноси слів і лапки"),
        ],
        ["a", "c", "d"],
      ),
      q(
        "5",
        L("Which script runs after the page is read and keeps the order?", "Який скрипт виконується після читання сторінки й зберігає порядок?"),
        [
          L("`<script src=\"a.js\"></script>`", "`<script src=\"a.js\"></script>`"),
          L("`<script src=\"a.js\" defer></script>`", "`<script src=\"a.js\" defer></script>`"),
          L("`<script src=\"a.js\" />`", "`<script src=\"a.js\" />`"),
          L("`<script src=\"a.js\" async></script>`", "`<script src=\"a.js\" async></script>`"),
        ],
        "b",
      ),
      q(
        "6",
        L("Where's the mistake?\n\n```html\n<head>\n  <title>Mars</title>\n  <h1>Mars</h1>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n```", "Де помилка?\n\n```html\n<head>\n  <title>Mars</title>\n  <h1>Mars</h1>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n```"),
        [
          L("`<link>` has no end tag", "У `<link>` немає закривного тега"),
          L("`<title>` must come last", "`<title>` має бути останнім"),
          L("The title and the heading are the same", "Назва й заголовок однакові"),
          L("`<h1>` can't be in `head`", "`<h1>` не може бути в `head`"),
        ],
        "d",
      ),
      q(
        "7",
        L("What's the best title for a product page?", "Яка назва найкраща для сторінки товару?"),
        [
          L("`Product`", "`Product`"),
          L("`Space Club`", "`Space Club`"),
          L("`Welcome to the best online shop Space Club! Tents, boots, backpacks`", "`Welcome to the best online shop Space Club! Tents, boots, backpacks`"),
          L("`Tent Nova 2 — Space Club`", "`Tent Nova 2 — Space Club`"),
        ],
        "d",
      ),
    ]),
  ],
};
