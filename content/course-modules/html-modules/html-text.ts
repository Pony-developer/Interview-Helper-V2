import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlTextModule: ModuleDef = {
  slug: "html-text",
  title: L("Text", "Текст"),
  slides: [
    lecture("headings-paragraphs", L("Headings and paragraphs", "Заголовки й абзаци")),
    htmlPractice({
      slug: "article-headings",
      title: L("Practice: A table of contents", "Практика: Заголовки статті"),
      starter: `<p><b>Coffee</b></p>
<p>The most popular drink in the world.</p>
<p><b>History</b></p>
<p>It all started in Ethiopia.</p>
<p><b>How to brew</b></p>
<p>There are many ways.</p>
<p><b>Espresso</b></p>
<p>Hot water under pressure.</p>
<p><b>Filter</b></p>
<p>Hot water and patience.</p>
<p><b>Health</b></p>
<p>Three cups a day are fine.</p>
`,
      solution: `<h1>Coffee</h1>
<p>The most popular drink in the world.</p>
<h2>History</h2>
<p>It all started in Ethiopia.</p>
<h2>How to brew</h2>
<p>There are many ways.</p>
<h3>Espresso</h3>
<p>Hot water under pressure.</p>
<h3>Filter</h3>
<p>Hot water and patience.</p>
<h2>Health</h2>
<p>Three cups a day are fine.</p>
`,
      checks: [
        check("1", L("`Coffee` is the main heading", "`Coffee` — головний заголовок"), "h1 ~ /^coffee$/i"),
        check("2", L("Three sections: `History`, `How to brew`, `Health`", "Три розділи: `History`, `How to brew`, `Health`"), "3 h2", "h2 ~ /^history$/i", "h2 ~ /^how to brew$/i", "h2 ~ /^health$/i"),
        check("3", L("Two subsections: `Espresso` and `Filter`", "Два підрозділи: `Espresso` і `Filter`"), "2 h3", "h3 ~ /^espresso$/i", "h3 ~ /^filter$/i"),
        check("4", L("Six paragraphs of text, no bold headings left", "Шість абзаців тексту, жирних заголовків не лишилося"), "6 p", "! p b", "headings()"),
      ],
    }),
    htmlPractice({
      slug: "poem-address",
      title: L("Practice: A poem and an address", "Практика: Вірш і адреса"),
      starter: `<p>
Twinkle, twinkle, little star,
How I wonder what you are!
Up above the world so high,
Like a diamond in the sky.
</p>

12 Star Street, Kyiv, Ukraine
`,
      solution: `<p>
Twinkle, twinkle, little star,<br>
How I wonder what you are!<br>
Up above the world so high,<br>
Like a diamond in the sky.
</p>
<hr>
<p>
12 Star Street<br>
Kyiv<br>
Ukraine
</p>
`,
      checks: [
        check("1", L("The poem is one paragraph with three `<br>`", "Вірш — один абзац із трьома `<br>`"), "p:has(br:nth-of-type(3)):not(:has(br:nth-of-type(4))) ~ /twinkle/i"),
        check("2", L("A change of topic between them: `<hr>`", "Між ними зміна теми: `<hr>`"), "p >> hr", "1 hr"),
        check("3", L("The address is one paragraph with two `<br>`", "Адреса — один абзац із двома `<br>`"), "hr ~ p:has(br:nth-of-type(2)):not(:has(br:nth-of-type(3))) ~ /12 star street/i"),
        check("4", L("No gaps made of `<br><br>`", "Немає відступів із `<br><br>`"), "! br + br + br + br", "source !/<br>\\s*<br>/i", "2 p"),
      ],
    }),
    lecture("inline-text", L("Words inside a paragraph", "Слова всередині абзацу")),
    htmlPractice({
      slug: "strong-em",
      title: L("Practice: Important and stressed", "Практика: Важливе й наголошене"),
      starter: `<p>Do not open the door during the flight.</p>
<p>The crew is ready, but are you ready?</p>
<p>A rapid loss of pressure is called decompression.</p>
<p>The airline is not responsible for lost luggage.</p>
`,
      solution: `<p><strong>Do not open the door</strong> during the flight.</p>
<p>The crew is ready, but are <em>you</em> ready?</p>
<p>A rapid loss of pressure is called <i>decompression</i>.</p>
<p><small>The airline is not responsible for lost luggage.</small></p>
`,
      checks: [
        check("1", L("The warning is in `<strong>`", "Попередження у `<strong>`"), "p > strong ~ /^do not open the door/i"),
        check("2", L("`you` is stressed with `<em>`", "`you` наголошено через `<em>`"), "p > em ~ /^you$/"),
        check("3", L("The term is in `<i>` (or `<dfn>`)", "Термін у `<i>` (або `<dfn>`)"), ":is(i, dfn) ~ /^decompression$/i"),
        check("4", L("The small print is in `<small>`", "Дрібний шрифт у `<small>`"), "p > small ~ /not responsible/i"),
      ],
    }),
    htmlPractice({
      slug: "price-change",
      title: L("Practice: A discount", "Практика: Знижка"),
      starter: `<h2>Tent Nova</h2>
<p>$199 $149</p>
<p>Until December 31</p>
<p>Tested by NASA</p>
`,
      solution: `<h2>Tent Nova</h2>
<p><s>$199</s> <strong>$149</strong></p>
<p>Until <time datetime="2026-12-31">December 31</time></p>
<p>Tested by <abbr title="National Aeronautics and Space Administration">NASA</abbr></p>
`,
      checks: [
        check("1", L("The old price is in `<s>` or `<del>`", "Стара ціна в `<s>` або `<del>`"), ":is(s, del) ~ /^\\$199$/"),
        check("2", L("The new price is in `<strong>`", "Нова ціна в `<strong>`"), "strong ~ /^\\$149$/"),
        check("3", L("The date: `<time datetime=\"2026-12-31\">` (the time may follow)", "Дата: `<time datetime=\"2026-12-31\">` (можна й із часом)"), "time[datetime^=\"2026-12-31\"] ~ /december 31/i"),
        check("4", L("`NASA` is in `<abbr>` with the full name in `title`", "`NASA` у `<abbr>` із повною назвою в `title`"), "abbr[title=\"National Aeronautics and Space Administration\" i] ~ /^nasa$/i"),
      ],
    }),
    htmlPractice({
      slug: "chemistry",
      title: L("Practice: Formulas", "Практика: Формули"),
      starter: `<p>Water is H2O, carbon dioxide is CO2.</p>
<p>The theorem: a2 + b2 = c2</p>
<p>It was known in Babylon.</p>

<p id="note-1">1. Plimpton 322, a clay tablet.</p>
`,
      solution: `<p>Water is H<sub>2</sub>O, carbon dioxide is CO<sub>2</sub>.</p>
<p>The theorem: a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup></p>
<p>It was known in Babylon.<sup><a href="#note-1">1</a></sup></p>

<p id="note-1">1. Plimpton 322, a clay tablet.</p>
`,
      checks: [
        check("1", L("Two subscripts in the chemical formulas", "Два нижні індекси в хімічних формулах"), "2 sub", "p ~ /H2O/", "sub ~ /^2$/"),
        check("2", L("Three squares in the theorem", "Три квадрати в теоремі"), "p:has(sup:nth-of-type(3)) ~ /a2 \\+ b2 = c2/"),
        check("3", L("The footnote mark is a link inside `<sup>`", "Знак виноски — посилання у `<sup>`"), "sup a[href=\"#note-1\"] ~ /^1$/"),
      ],
    }),
    lecture("quotes-code", L("Quotes, code and contacts", "Цитати, код і контакти")),
    htmlPractice({
      slug: "quote-cite",
      title: L("Practice: A quote", "Практика: Цитата"),
      starter: `<p>The nitrogen in our DNA, the calcium in our teeth, the iron in our blood were made in the interiors of collapsing stars.</p>
<p>— Carl Sagan, Cosmos</p>
<p>In short: "We are made of starstuff."</p>
`,
      solution: `<blockquote cite="https://example.com/cosmos">
  <p>The nitrogen in our DNA, the calcium in our teeth, the iron in our blood were made in the interiors of collapsing stars.</p>
</blockquote>
<p>— Carl Sagan, <cite>Cosmos</cite></p>
<p>In short: <q>We are made of starstuff.</q></p>
`,
      checks: [
        check("1", L("The long quote is a paragraph in `<blockquote cite=\"…\">`", "Довга цитата — абзац у `<blockquote cite=\"…\">`"), "blockquote[cite=\"https://example.com/cosmos\"] > p ~ /nitrogen/i"),
        check("2", L("The author isn't inside the quote", "Автор не всередині цитати"), "blockquote !~ /sagan/i", ":is(p, figcaption, footer) ~ /carl sagan/i"),
        check("3", L("The title of the book is in `<cite>`", "Назва книжки в `<cite>`"), "cite ~ /^cosmos$/i"),
        check("4", L("The short quote is in `<q>`, without typed quotation marks", "Коротка цитата в `<q>`, без надрукованих лапок"), "q ~ /^we are made of starstuff\\.?$/i", "p !~ /\"/"),
      ],
    }),
    htmlPractice({
      slug: "code-docs",
      title: L("Practice: Documentation", "Практика: Документація"),
      starter: `<p>Run npm start to launch the server.</p>
<p>Press Ctrl + C to stop it. You will see Server stopped.</p>

if (age < 18)
  stop();
`,
      solution: `<p>Run <code>npm start</code> to launch the server.</p>
<p>Press <kbd>Ctrl</kbd> + <kbd>C</kbd> to stop it. You will see <samp>Server stopped</samp>.</p>

<pre><code>if (age &lt; 18)
  stop();</code></pre>
`,
      checks: [
        check("1", L("The command is in `<code>`", "Команда в `<code>`"), "p > code ~ /^npm start$/"),
        check("2", L("Two keys in `<kbd>`", "Дві клавіші в `<kbd>`"), "kbd ~ /^ctrl$/i", "kbd ~ /^c$/i"),
        check("3", L("The answer is in `<samp>`", "Відповідь у `<samp>`"), "samp ~ /^server stopped/i"),
        check("4", L("A block of code: `<code>` inside `<pre>`, with `&lt;`", "Блок коду: `<code>` у `<pre>`, із `&lt;`"), "pre > code ~ /if \\(age < 18\\) stop\\(\\);/", "source /age &lt; 18/"),
      ],
    }),
    htmlPractice({
      slug: "contacts-address",
      title: L("Practice: Who wrote this", "Практика: Хто це написав"),
      starter: `<p>Published on March 5, 2026</p>

Olena Koval
editor@example.com
Kyiv, Ukraine

<p>(c) 2026 Space Club</p>
`,
      solution: `<p>Published on <time datetime="2026-03-05">March 5, 2026</time></p>

<address>
  <strong>Olena Koval</strong><br>
  editor@example.com<br>
  Kyiv, Ukraine
</address>

<p><small>&copy; 2026 Space Club</small></p>
`,
      checks: [
        check("1", L("The date has `datetime=\"2026-03-05\"`", "Дата має `datetime=\"2026-03-05\"`"), "time[datetime=\"2026-03-05\"] ~ /march 5, 2026/i"),
        check("2", L("The contacts are in `<address>`, the name in `<strong>`", "Контакти в `<address>`, ім'я у `<strong>`"), "address strong ~ /^olena koval$/i", "address ~ /editor@example\\.com.*kyiv/i"),
        check("3", L("Two line breaks in the address", "Два переноси в адресі"), "2 address br"),
        check("4", L("The copyright is small print with `©`", "Авторські права — дрібний шрифт із `©`"), "small ~ /© ?2026/"),
      ],
    }),
    quiz("text-quiz", L("Quiz: Text", "Квіз: Текст"), [
      q(
        "1",
        L("The heading `h2` looks too big. What do you do?", "Заголовок `h2` завеликий на вигляд. Що робите?"),
        [
          L("Change the size in CSS", "Змінюю розмір у CSS"),
          L("Replace it with `<p><b>`", "Замінюю на `<p><b>`"),
          L("Wrap it in `<small>`", "Обгортаю у `<small>`"),
          L("Replace it with `h4`", "Замінюю на `h4`"),
        ],
        "a",
      ),
      q(
        "2",
        L("What's the difference between `<strong>` and `<b>`?", "Чим `<strong>` відрізняється від `<b>`?"),
        [
          L("`<strong>` is bolder", "`<strong>` жирніший"),
          L("None at all", "Нічим"),
          L("`<strong>` means importance", "`<strong>` означає важливість"),
          L("`<b>` is obsolete and doesn't work", "`<b>` застарів і не працює"),
        ],
        "c",
        L("`<strong>` says it's important, `<b>` only draws the eye", "`<strong>` каже, що це важливо, `<b>` лише привертає погляд"),
      ),
      q(
        "3",
        L("Where is `<br>` used correctly?", "Де `<br>` доречний?"),
        [
          L("In a postal address", "У поштовій адресі"),
          L("In a poem", "У вірші"),
          L("Between two paragraphs, to make a gap", "Між двома абзацами, для відступу"),
          L("After a heading", "Після заголовка"),
        ],
        ["a", "b"],
      ),
      q(
        "4",
        L("Which order of headings is wrong?", "Який порядок заголовків неправильний?"),
        [
          L("`h1`, `h2`, `h3`, `h2`", "`h1`, `h2`, `h3`, `h2`"),
          L("`h1`, `h2`, `h2`", "`h1`, `h2`, `h2`"),
          L("`h1`, `h2`, `h4`", "`h1`, `h2`, `h4`"),
          L("`h1`, `h2`, `h3`, `h3`", "`h1`, `h2`, `h3`, `h3`"),
        ],
        "c",
      ),
      q(
        "5",
        L("What is `<cite>` for?", "Для чого `<cite>`?"),
        [
          L("The text of a quote", "Текст цитати"),
          L("The title of a work", "Назва твору"),
          L("A link to the source", "Посилання на джерело"),
          L("The author's name", "Ім'я автора"),
        ],
        "b",
        L("The title of a book, film or article", "Назва книжки, фільму чи статті"),
      ),
      q(
        "6",
        L("Which tag says “press these keys”?", "Який тег каже «натисніть ці клавіші»?"),
        [
          L("`<key>`", "`<key>`"),
          L("`<samp>`", "`<samp>`"),
          L("`<kbd>`", "`<kbd>`"),
          L("`<code>`", "`<code>`"),
        ],
        "c",
      ),
      q(
        "7",
        L("How do you say “2 hours 30 minutes” to a machine?", "Як сказати машині «2 години 30 хвилин»?"),
        [
          L("`<data time=\"2h30m\">`", "`<data time=\"2h30m\">`"),
          L("`<time datetime=\"2:30\">`", "`<time datetime=\"2:30\">`"),
          L("`<time datetime=\"PT2H30M\">`", "`<time datetime=\"PT2H30M\">`"),
          L("`<time value=\"150\">`", "`<time value=\"150\">`"),
        ],
        "c",
      ),
      q(
        "8",
        L("What does the browser do with this?\n\n```html\n<p>The list: <ul><li>One</li></ul></p>\n```", "Що зробить із цим браузер?\n\n```html\n<p>The list: <ul><li>One</li></ul></p>\n```"),
        [
          L("Turns the list into text", "Перетворить список на текст"),
          L("Shows the list inside the paragraph", "Покаже список усередині абзацу"),
          L("Doesn't show the list", "Не покаже списку"),
          L("Closes `<p>` before `<ul>`", "Закриє `<p>` перед `<ul>`"),
        ],
        "d",
        L("Closes `<p>` before `<ul>`: a paragraph can't hold a list", "Закриє `<p>` перед `<ul>`: абзац не може містити список"),
      ),
    ]),
  ],
};
