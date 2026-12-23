import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlSemanticsModule: ModuleDef = {
  slug: "html-semantics",
  title: L("The structure of a page", "Структура сторінки"),
  slides: [
    lecture("landmarks", L("Landmarks", "Орієнтири сторінки")),
    htmlPractice({
      slug: "page-landmarks",
      title: L("Practice: From div to landmarks", "Практика: Від div до орієнтирів"),
      starter: `<div class="header">
  <div class="logo">Space Club</div>
  <div class="menu">
    <a href="/">Home</a>
    <a href="/tents">Tents</a>
  </div>
</div>
<div class="content">
  <div class="title">Tents</div>
  <div class="text">Light tents for two.</div>
</div>
<div class="sidebar">Sale: -20%</div>
<div class="footer">© 2026</div>
`,
      solution: `<header>
  <p>Space Club</p>
  <nav>
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/tents">Tents</a></li>
    </ul>
  </nav>
</header>
<main>
  <h1>Tents</h1>
  <p>Light tents for two.</p>
</main>
<aside>Sale: -20%</aside>
<footer>© 2026</footer>
`,
      checks: [
        check("1", L("`<header>`, `<main>`, `<aside>` and `<footer>` in the right order", "`<header>`, `<main>`, `<aside>` і `<footer>` у правильному порядку"), "body > header >> body > main", "body > main >> body > aside", "body > aside >> body > footer"),
        check("2", L("The menu is a list of links in `<nav>`", "Меню — список посилань у `<nav>`"), "2 header nav ul > li > a[href]"),
        check("3", L("The title is `<h1>`, the text is `<p>`, both in `<main>`", "Назва — `<h1>`, текст — `<p>`, обидва в `<main>`"), "main > h1 ~ /^tents$/i", "main > p ~ /light tents/i"),
        check("4", L("No `<div>` left", "Жодного `<div>` не лишилося"), "! div", "main"),
      ],
    }),
    htmlPractice({
      slug: "two-navs",
      title: L("Practice: Two menus", "Практика: Два меню"),
      starter: `<header>
  <nav>
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/blog">Blog</a></li>
    </ul>
  </nav>
</header>
<footer>
  <nav>
    <ul>
      <li><a href="/terms">Terms</a></li>
      <li><a href="/privacy">Privacy</a></li>
    </ul>
  </nav>
</footer>
`,
      solution: `<header>
  <nav aria-label="Main">
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/blog" aria-current="page">Blog</a></li>
    </ul>
  </nav>
</header>
<footer>
  <nav aria-label="Footer">
    <ul>
      <li><a href="/terms">Terms</a></li>
      <li><a href="/privacy">Privacy</a></li>
    </ul>
  </nav>
</footer>
`,
      checks: [
        check("1", L("The first menu is called `Main`", "Перше меню зветься `Main`"), "header nav[aria-label=\"Main\" i]"),
        check("2", L("The second one is called `Footer`", "Друге — `Footer`"), "footer nav[aria-label=\"Footer\" i]"),
        check("3", L("Only `Blog` is the current page", "Поточна сторінка — лише `Blog`"), "1 [aria-current=page]", "a[href=\"/blog\"][aria-current=page]"),
      ],
    }),
    lecture("article-section", L("article, section or div?", "article, section чи div?")),
    htmlPractice({
      slug: "blog-article",
      title: L("Practice: A blog article", "Практика: Стаття в блозі"),
      starter: `How we flew to Mars
Olena Koval, May 12

The launch
It was loud.

The flight
It was long.

Tags: space, Mars
`,
      solution: `<article>
  <header>
    <h1>How we flew to Mars</h1>
    <p>Olena Koval, <time datetime="2026-05-12">May 12</time></p>
  </header>
  <section>
    <h2>The launch</h2>
    <p>It was loud.</p>
  </section>
  <section>
    <h2>The flight</h2>
    <p>It was long.</p>
  </section>
  <footer>
    <p>Tags: space, Mars</p>
  </footer>
</article>
`,
      checks: [
        check("1", L("The header of the article has the title in `<h1>`", "Шапка статті містить назву в `<h1>`"), "article > header h1 ~ /how we flew/i"),
        check("2", L("The author and the date are in the header", "Автор і дата — у шапці"), "article > header p ~ /olena koval/i", "article > header time[datetime=\"2026-05-12\"]"),
        check("3", L("Two sections with headings and paragraphs", "Два розділи із заголовками й абзацами"), "2 article > section > h2:first-child", "2 article > section > p", "section > h2 ~ /^the launch$/i"),
        check("4", L("The tags are in the footer of the article", "Теги — у підвалі статті"), "article > footer ~ /tags: space, mars/i"),
      ],
    }),
    htmlPractice({
      slug: "comments-thread",
      title: L("Practice: Comments", "Практика: Коментарі"),
      starter: `<article>
  <h1>Mars</h1>
  <p>The fourth planet.</p>

  Comments

  Ivan
  Great article!

  Maria
  I agree.
</article>
`,
      solution: `<article>
  <h1>Mars</h1>
  <p>The fourth planet.</p>

  <section aria-labelledby="comments">
    <h2 id="comments">Comments</h2>
    <article>
      <h3>Ivan</h3>
      <p>Great article!</p>
      <article>
        <h4>Maria</h4>
        <p>I agree.</p>
      </article>
    </article>
  </section>
</article>
`,
      checks: [
        check("1", L("The section is named by its heading `Comments`", "Розділ названо його заголовком `Comments`"), "article > section[aria-labelledby] > h2[id] ~ /^comments$/i", "refs(section, aria-labelledby)"),
        check("2", L("Ivan's comment is an article in the section", "Коментар Ivan — стаття в розділі"), "section > article > h3 ~ /^ivan$/i"),
        check("3", L("Maria's comment is inside Ivan's", "Коментар Maria — всередині коментаря Ivan"), "section > article > article > h4 ~ /^maria$/i", "section > article > article > p ~ /i agree/i"),
        check("4", L("The levels of headings aren't skipped", "Рівні заголовків не пропущено"), "headings()"),
      ],
    }),
    htmlPractice({
      slug: "article-or-section",
      title: L("Practice: article or section?", "Практика: article чи section?"),
      starter: `<div class="news">
  <h2>News</h2>
  <div class="row">
    <div class="card">
      <h3>A new comet</h3>
      <p>It can be seen without a telescope.</p>
    </div>
    <div class="card">
      <h3>The rover is awake</h3>
      <p>After a long winter.</p>
    </div>
  </div>
</div>
`,
      solution: `<section class="news">
  <h2>News</h2>
  <div class="row">
    <article class="card">
      <h3>A new comet</h3>
      <p>It can be seen without a telescope.</p>
    </article>
    <article class="card">
      <h3>The rover is awake</h3>
      <p>After a long winter.</p>
    </article>
  </div>
</section>
`,
      checks: [
        check("1", L("The news is a section with a heading", "Новини — розділ із заголовком"), "section > h2 ~ /^news$/i"),
        check("2", L("Each news item is an article", "Кожна новина — стаття"), "2 article:has(h3):has(p)"),
        check("3", L("The row stays a `div`", "Ряд лишається `div`"), "1 div", "section > div:has(> article + article)"),
      ],
    }),
    htmlPractice({
      slug: "wrong-landmarks",
      title: L("Practice: Semantics overdone", "Практика: Забагато семантики"),
      starter: `<section>
  <header>
    <p>Space Club</p>
    <nav><a href="tel:+380441234567">+380 44 123 45 67</a></nav>
  </header>
</section>
<main>
  <h1>Welcome</h1>
  <article>
    <h1>A new comet</h1>
    <p>It can be seen at night.</p>
  </article>
</main>
<main>
  <p>Our partners</p>
</main>
`,
      solution: `<header>
  <p>Space Club</p>
  <p><a href="tel:+380441234567">+380 44 123 45 67</a></p>
</header>
<main>
  <h1>Welcome</h1>
  <article>
    <h2>A new comet</h2>
    <p>It can be seen at night.</p>
  </article>
</main>
<aside>
  <p>Our partners</p>
</aside>
`,
      checks: [
        check("1", L("One `<main>`; the partners are in `<aside>`", "Один `<main>`; партнери — в `<aside>`"), "1 main", "aside ~ /our partners/i"),
        check("2", L("The header is right in the body, no empty sections", "Шапка безпосередньо в тілі, порожніх розділів немає"), "body > header ~ /space club/i", "! section"),
        check("3", L("The phone isn't in a `<nav>`", "Телефон не в `<nav>`"), "! nav", "header p a[href^=\"tel:\"]"),
        check("4", L("One `<h1>`, the news item has `<h2>`", "Один `<h1>`, у новини `<h2>`"), "headings()", "article h2 ~ /comet/i"),
      ],
    }),
    quiz("semantics-quiz", L("Quiz: The structure of a page", "Квіз: Структура сторінки"), [
      q(
        "1",
        L("How many visible `<main>` may a page have?", "Скільки видимих `<main>` може мати сторінка?"),
        [
          L("One", "Один"),
          L("Two: for a computer and for a phone", "Два: для комп'ютера й для телефону"),
          L("As many as you like", "Скільки завгодно"),
          L("One per section", "По одному на розділ"),
        ],
        "a",
      ),
      q(
        "2",
        L("A product card in a catalog. Which element?", "Картка товару в каталозі. Який елемент?"),
        [
          L("`<main>`", "`<main>`"),
          L("`<section>`", "`<section>`"),
          L("`<aside>`", "`<aside>`"),
          L("`<article>`", "`<article>`"),
        ],
        "d",
      ),
      q(
        "3",
        L("A wrapper is needed only for a background. Which element?", "Обгортка потрібна лише для тла. Який елемент?"),
        [
          L("`<section>`", "`<section>`"),
          L("`<article>`", "`<article>`"),
          L("`<div>`", "`<div>`"),
          L("`<figure>`", "`<figure>`"),
        ],
        "c",
      ),
      q(
        "4",
        L("What's wrong with `<section>` in this case?\n\n```html\n<section class=\"flex\">\n  <img src=\"a.jpg\" alt=\"\">\n  <p>Text</p>\n</section>\n```", "Що не так із `<section>` у цьому випадку?\n\n```html\n<section class=\"flex\">\n  <img src=\"a.jpg\" alt=\"\">\n  <p>Text</p>\n</section>\n```"),
        [
          L("Nothing, it's a good section", "Нічого, це добрий розділ"),
          L("It must have an id", "Він мусить мати id"),
          L("A section can't contain images", "Розділ не може містити зображень"),
          L("A wrapper needs no `<section>`", "Це просто обгортка без заголовка"),
        ],
        "d",
        L("It's just a wrapper without a heading: `<div>` is needed", "Це просто обгортка без заголовка: потрібен `<div>`"),
      ),
      q(
        "5",
        L("Where may `<header>` be used?", "Де може стояти `<header>`?"),
        [
          L("Only once per page", "Лише раз на сторінку"),
          L("At the top of a page", "Угорі сторінки"),
          L("Inside an `<article>`", "Усередині `<article>`"),
          L("In `<head>`", "У `<head>`"),
        ],
        ["b", "c"],
      ),
      q(
        "6",
        L("A page has three `<nav>`. What should be added?", "На сторінці три `<nav>`. Що варто додати?"),
        [
          L("Nothing: more than one is forbidden", "Нічого: більше одного заборонено"),
          L("A different `aria-label` for each", "Кожному свій `aria-label`"),
          L("`role=\"navigation\"` for each", "Кожному `role=\"navigation\"`"),
          L("An `id` for each", "Кожному `id`"),
        ],
        "b",
      ),
      q(
        "7",
        L("Which element is for search?", "Який елемент — для пошуку?"),
        [
          L("`<nav>`", "`<nav>`"),
          L("`<aside>`", "`<aside>`"),
          L("`<search>`", "`<search>`"),
          L("`<find>`", "`<find>`"),
        ],
        "c",
      ),
      q(
        "8",
        L("A comment under an article is…", "Коментар під статтею — це…"),
        [
          L("a nested `<article>`", "вкладений `<article>`"),
          L("an `<aside>`", "`<aside>`"),
          L("a `<blockquote>`", "`<blockquote>`"),
          L("a `<dd>`", "`<dd>`"),
        ],
        "a",
      ),
    ]),
  ],
};
