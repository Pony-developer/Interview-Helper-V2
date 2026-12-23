import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlFirstStepsModule: ModuleDef = {
  slug: "html-first-steps",
  title: L("First steps", "Перші кроки"),
  slides: [
    lecture("what-is-html", L("What HTML is and why it matters", "Що таке HTML і навіщо він потрібен")),
    lecture("tags-attributes", L("Elements, tags and attributes", "Елементи, теги й атрибути")),
    htmlPractice({
      slug: "first-page-text",
      title: L("Practice: Your first text", "Практика: Ваш перший текст"),
      starter: `Mars

Mars is the fourth planet from the Sun.

It is often called the Red Planet.
`,
      solution: `<h1>Mars</h1>

<p>Mars is the fourth planet from the Sun.</p>

<p>It is often called the Red Planet.</p>
`,
      checks: [
        check("1", L("`Mars` is in an `<h1>` heading", "`Mars` у заголовку `<h1>`"), "h1 ~ /^mars$/i"),
        check("2", L("The two sentences are in two `<p>` paragraphs", "Два речення у двох абзацах `<p>`"), "2 p", "p ~ /fourth planet/i", "p ~ /red planet/i"),
        check("3", L("The heading comes before the paragraphs", "Заголовок стоїть перед абзацами"), "h1 >> p"),
      ],
    }),
    htmlPractice({
      slug: "first-attributes",
      title: L("Practice: Attributes", "Практика: Атрибути"),
      starter: `<p>Read more on <a>the NASA website</a>.</p>

<img>

<button>Fly to Mars</button>
`,
      solution: `<p>Read more on <a href="https://www.nasa.gov">the NASA website</a>.</p>

<img src="mars.jpg" alt="Mars seen from space">

<button disabled>Fly to Mars</button>
`,
      checks: [
        check("1", L("The link leads to the NASA website: `href`", "Посилання веде на сайт NASA: `href`"), "a[href^=\"https://www.nasa.gov\"]"),
        check("2", L("The image has `src` and `alt`", "Зображення має `src` та `alt`"), "img[src=\"mars.jpg\"][alt=\"Mars seen from space\"]"),
        check("3", L("The button has the `disabled` attribute", "Кнопка має атрибут `disabled`"), "button[disabled]"),
      ],
    }),
    htmlPractice({
      slug: "fix-nesting",
      title: L("Practice: Fix the nesting", "Практика: Виправте вкладеність"),
      starter: `<h1>The weather on Mars</h1>
<p>It is <strong>very <em>cold</strong></em> there.</p>
<p>The average temperature is <strong>-63 degrees.</p>
<p>A day lasts 24 hours and 37 minutes.</p></div>
`,
      solution: `<h1>The weather on Mars</h1>
<p>It is <strong>very <em>cold</em></strong> there.</p>
<p>The average temperature is <strong>-63 degrees</strong>.</p>
<p>A day lasts 24 hours and 37 minutes.</p>
`,
      checks: [
        check("1", L("`cold` is in `<em>`, which is inside `<strong>`", "`cold` у `<em>`, а він усередині `<strong>`"), "p > strong > em ~ /^cold$/"),
        check("2", L("The temperature is in `<strong>`", "Температура в `<strong>`"), "p > strong ~ /^-63 degrees\\.?$/"),
        check("3", L("A heading and three paragraphs, nothing extra", "Заголовок і три абзаци, нічого зайвого"), "h1", "3 p", "! div"),
      ],
    }),
    htmlPractice({
      slug: "entities",
      title: L("Practice: Special characters", "Практика: Спеціальні символи"),
      starter: `<p>The tag makes a paragraph.</p>
<p>Terms and conditions</p>
<p>2026 Space Club</p>
`,
      solution: `<p>The &lt;p&gt; tag makes a paragraph.</p>
<p>Terms &amp; conditions</p>
<p>&copy; 2026 Space Club</p>
`,
      checks: [
        check("1", L("The first paragraph shows `<p>` as text, through `&lt;`", "Перший абзац показує `<p>` як текст, через `&lt;`"), "p ~ /the <p> tag makes a paragraph/i", "source /&lt;p/"),
        check("2", L("The second one has `&`, written as `&amp;`", "У другому є `&`, записаний як `&amp;`"), "p ~ /terms & conditions/i", "source /&amp;/"),
        check("3", L("The third one starts with `©`", "Третій починається з `©`"), "p ~ /^© ?2026 space club/i"),
      ],
    }),
    htmlPractice({
      slug: "comments-practice",
      title: L("Practice: Comments", "Практика: Коментарі"),
      starter: `<h1>Telescope</h1>
<p>Price: $199</p>
<p>Sale price: $149</p>
`,
      solution: `<!-- TODO: bring the old price back on Monday -->
<h1>Telescope</h1>
<!-- <p>Price: $199</p> -->
<p>Sale price: $149</p>
`,
      checks: [
        check("1", L("The page shows only the sale price", "На сторінці лише ціна розпродажу"), "1 p", "p ~ /sale price: \\$149/i"),
        check("2", L("The old price isn't on the page but the heading still is", "Старої ціни на сторінці немає, а заголовок лишився"), "h1 ~ /telescope/i", "body !~ /199/"),
        check("3", L("The code has a comment with `TODO`", "У коді є коментар із `TODO`"), "body !~ /todo/i", "h1"),
      ],
    }),
    lecture("how-browser-reads", L("How a browser reads HTML", "Як браузер читає HTML")),
    quiz("first-steps-quiz", L("Quiz: First steps", "Квіз: Перші кроки"), [
      q(
        "1",
        L("What does HTML describe?", "Що описує HTML?"),
        [
          L("How data is stored on the server", "Як дані зберігаються на сервері"),
          L("What happens on a click", "Що стається після кліку"),
          L("The meaning and structure of content", "Зміст і структуру вмісту"),
          L("The colors and sizes", "Кольори й розміри"),
        ],
        "c",
      ),
      q(
        "2",
        L("Which elements are void, that is, have no end tag?", "Які елементи порожні, тобто не мають закривного тега?"),
        [
          L("`<input>`", "`<input>`"),
          L("`<p>`", "`<p>`"),
          L("`<button>`", "`<button>`"),
          L("`<img>`", "`<img>`"),
          L("`<br>`", "`<br>`"),
        ],
        ["a", "d", "e"],
      ),
      q(
        "3",
        L("Is this field disabled?\n\n```html\n<input disabled=\"false\">\n```", "Чи вимкнене це поле?\n\n```html\n<input disabled=\"false\">\n```"),
        [
          L("It's a syntax error", "Це синтаксична помилка"),
          L("Only in old browsers", "Лише у старих браузерах"),
          L("No: the value is `false`", "Ні: значення `false`"),
          L("Yes: the attribute is there", "Так: атрибут є"),
        ],
        "d",
      ),
      q(
        "4",
        L("Which line is nested correctly?", "У якому рядку вкладеність правильна?"),
        [
          L("`<p><b><i>Hi</b></i></p>`", "`<p><b><i>Hi</b></i></p>`"),
          L("`<p><b><i>Hi</i></b></p>`", "`<p><b><i>Hi</i></b></p>`"),
          L("`<b><p>Hi</b></p>`", "`<b><p>Hi</b></p>`"),
          L("`<p><b>Hi</p></b>`", "`<p><b>Hi</p></b>`"),
        ],
        "b",
      ),
      q(
        "5",
        L("What will the page show?\n\n```html\n<p>One      two\n\nthree</p>\n```", "Що покаже сторінка?\n\n```html\n<p>One      two\n\nthree</p>\n```"),
        [
          L("`One two three` in one line", "`One two three` в одному рядку"),
          L("Three lines", "Три рядки"),
          L("Two lines with a gap between them", "Два рядки з проміжком між ними"),
          L("`One      two`, and `three` on a new line", "`One      two`, а `three` з нового рядка"),
        ],
        "a",
      ),
      q(
        "6",
        L("How do you show the text `<br>` on a page?", "Як показати на сторінці текст `<br>`?"),
        [
          L("`&lt;br&gt;`", "`&lt;br&gt;`"),
          L("`<text><br></text>`", "`<text><br></text>`"),
          L("`\"<br>\"`", "`\"<br>\"`"),
          L("`<!-- <br> -->`", "`<!-- <br> -->`"),
        ],
        "a",
      ),
      q(
        "7",
        L("What does a browser do when it meets broken HTML?", "Що робить браузер, натрапивши на зламаний HTML?"),
        [
          L("Shows an error", "Показує помилку"),
          L("Asks the server for another copy", "Просить у сервера іншу копію"),
          L("Repairs it silently", "Мовчки лагодить його"),
          L("Stops at the mistake", "Зупиняється на помилці"),
        ],
        "c",
        L("Repairs it silently, the way the standard says", "Мовчки лагодить його за правилами стандарту"),
      ),
      q(
        "8",
        L("What's the difference between *View source* and *Elements* in DevTools?", "Чим *View source* відрізняється від *Elements* у DevTools?"),
        [
          L("One is for phones", "Одне — для телефонів"),
          L("The server's text or the DOM", "Текст із сервера чи DOM"),
          L("One is HTML, the other is CSS", "Одне — HTML, друге — CSS"),
          L("None", "Нічим"),
        ],
        "b",
        L("One is the text from the server, the other is the current DOM", "Одне — текст із сервера, друге — поточний DOM"),
      ),
    ]),
  ],
};
