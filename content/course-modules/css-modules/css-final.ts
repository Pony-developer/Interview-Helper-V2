import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const cssFinalModule: ModuleDef = {
  slug: "css-final",
  title: L("Final projects", "Підсумкові проєкти"),
  slides: [
    lecture("final-intro", L("Before you start", "Перед початком")),
    cssPractice({
      slug: "final-landing",
      title: L("Practice: Project 1: a landing page", "Практика: Проєкт 1: лендинг"),
      maxScore: 10,
      html: `<header class="top">
  <strong>Trail</strong>
  <nav><a href="#">Routes</a><a href="#">Prices</a><a href="#">Contacts</a></nav>
</header>
<section class="hero">
  <h1>Walk further</h1>
  <p>Guided hikes all over the Carpathians</p>
  <a class="cta" href="#">Choose a route</a>
</section>
<section class="features">
  <article><h3>Guides</h3><p>Ten years in the mountains.</p></article>
  <article><h3>Gear</h3><p>Tents, backpacks and stoves are included.</p></article>
  <article><h3>Food</h3><p>Hot breakfast every morning, even on the top.</p></article>
</section>
`,
      solution: `:root { --brand: seagreen; }
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
.top {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid gainsboro;
}
.top nav { display: flex; gap: 24px; }
.hero {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 24px;
  color: white;
  background: linear-gradient(135deg, darkgreen, teal);
}
.hero h1 { font-size: clamp(32px, 8vw, 64px); margin: 0; }
.cta {
  background: gold;
  color: black;
  padding: 14px 28px;
  border-radius: 999px;
  text-decoration: none;
  transition: transform 150ms;
}
.cta:hover { transform: translateY(-2px); }
.cta:focus-visible { outline: 3px solid white; outline-offset: 2px; }
.features {
  max-width: 1000px;
  margin: 48px auto;
  padding: 0 24px;
  display: grid;
  gap: 24px;
}
.features article { border: 1px solid gainsboro; border-radius: 12px; padding: 24px; }
@media (min-width: 700px) {
  .features { grid-template-columns: repeat(3, 1fr); }
}
`,
      checks: [
        check("body", L("No space around the page", "Без відступу довкола сторінки"), "body { margin-top: 0; margin-left: 0 }"),
        check("header", L("The header: logo on the left, links on the right, vertically centered, 24px side padding", "Шапка: логотип ліворуч, посилання праворуч, по центру вертикалі, бокові padding 24px"), "left(.top strong) = 24", "vw - right(.top nav) = 24", "cy(.top strong) = cy(.top nav)"),
        check("sticky", L("The header sticks to the top above everything, with an opaque background", "Шапка липне до верху понад усім, тло непрозоре"), ".top { position: sticky; top: 0px; z-index: >=1; background-color: !rgba(0, 0, 0, 0) }"),
        check("hero", L("The hero is at least 60% of the window's height, with a gradient and white text", "Банер заввишки щонайменше 60% вікна, з градієнтом і білим текстом"), "height(.hero) >= vh * 0.6", ".hero { background-image: ~gradient; color: white }"),
        check("center", L("The hero's content is centered both ways", "Вміст банера по центру в обох напрямках"), "cx(.hero h1) = cx(.hero)", "cx(.cta) = cx(.hero)", "top(.hero h1) - top(.hero) = bottom(.hero) - bottom(.cta)"),
        check("fluid", L("The heading is fluid: 64px at 800px, 32px at 320px", "Заголовок гнучкий: 64px за 800px, 32px за 320px"), ".hero h1 { font-size: 64px }", "@320 .hero h1 { font-size: 32px }"),
        check("cta", L("The button: a `gold` pill that rises on hover and has a visible focus", "Кнопка: «пігулка» `gold`, що піднімається під час наведення й має видимий фокус"), ".cta { background-color: gold; border-top-left-radius: >=20px; text-decoration-line: none }", "top(.cta:hover) < top(.cta)", ".cta:focus-visible { outline-style: solid; outline-width: >=2px }"),
        check("features", L("Advantages: three in a row with 24px gaps, at most 1000px wide and centered", "Переваги: три в ряд із проміжком 24px, щонайбільше 1000px, по центру"), "cols(.features article) = 3", "left(.features article:nth-child(2)) - right(.features article:nth-child(1)) = 24", "@1400 width(.features) = 1000", "@1400 cx(.features) * 2 = vw"),
        check("phone", L("400px: one column, no sideways scrolling", "400px: один стовпець, без прокрутки вбік"), "@400 cols(.features article) = 1", "@400 sw(html) <= 400"),
      ],
    }),
    cssPractice({
      slug: "final-dashboard",
      title: L("Practice: Project 2: an admin panel", "Практика: Проєкт 2: адмінпанель"),
      maxScore: 10,
      html: `<div class="app">
  <aside class="side"><strong>CRM</strong><a href="#" aria-current="page">Dashboard</a><a href="#">Customers</a><a href="#">Reports</a></aside>
  <main class="main">
    <h1>Dashboard</h1>
    <section class="tiles"><div class="tile"><b>128</b> leads</div><div class="tile"><b>34</b> deals</div><div class="tile"><b>7</b> cases</div></section>
    <div class="scroll">
      <table>
        <tr><th>Customer</th><th>Manager</th><th>Status</th><th class="num">Amount</th></tr>
        <tr><td>Contoso</td><td>Olena Koval</td><td><span class="status won">Won</span></td><td class="num">12 500</td></tr>
        <tr><td>Fabrikam</td><td>Ivan Petrenko</td><td><span class="status lost">Lost</span></td><td class="num">980</td></tr>
        <tr><td>Adventure Works</td><td>Maria Savchuk</td><td><span class="status">New</span></td><td class="num">7 400</td></tr>
      </table>
    </div>
  </main>
</div>
`,
      solution: `:root { color-scheme: light dark; --bg: whitesmoke; --card: white; --text: #222222; --line: gainsboro; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #111111; --card: #222222; --text: #eeeeee; --line: #444444; }
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: "Segoe UI", sans-serif; background: var(--bg); color: var(--text); }
.app { display: grid; grid-template-columns: 200px minmax(0, 1fr); min-height: 100dvh; }
.side { background: #243a5e; color: white; padding: 16px; display: flex; flex-direction: column; gap: 4px; }
.side a { color: inherit; text-decoration: none; padding: 10px 12px; border-radius: 6px; }
.side a:hover, .side [aria-current] { background: rgb(255 255 255 / 15%); }
.main { padding: 24px; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; margin-bottom: 24px; }
.tile { background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 16px; }
.tile b { display: block; font-size: 28px; }
.scroll { overflow-x: auto; background: var(--card); }
table { width: 100%; border-collapse: collapse; white-space: nowrap; }
th, td { padding: 10px 12px; text-align: start; border-bottom: 1px solid var(--line); }
.num { text-align: end; font-variant-numeric: tabular-nums; }
.status { --tone: steelblue; display: inline-block; padding: 2px 10px; border-radius: 999px; color: white; background: var(--tone); }
.won { --tone: seagreen; }
.lost { --tone: crimson; }
@media (max-width: 600px) {
  .app { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; }
}
`,
      checks: [
        check("shell", L("A 200px menu on the left as tall as the window; the content takes the rest", "Меню 200px ліворуч на всю висоту вікна; вміст займає решту"), "width(.side) = 200", "height(.side) >= vh", "left(.main) = 200"),
        check("menu", L("Menu links are in a column, white, not underlined; the current one has a background", "Посилання меню стовпчиком, білі, без підкреслення; поточне має тло"), "cols(.side a) = 1", "rows(.side a) = 3", ".side a { color: white; text-decoration-line: none }", ".side [aria-current] { background-color: !rgba(0, 0, 0, 0) }"),
        check("tiles", L("Three equal tiles in a row, 16px apart; the number is 28px on its own line", "Три рівні плитки в ряд, проміжок 16px; число 28px в окремому рядку"), "rows(.tile) = 1", "width(.tile:nth-child(1)) = width(.tile:nth-child(3))", "left(.tile:nth-child(2)) - right(.tile:nth-child(1)) = 16", ".tile b { font-size: 28px; display: block }"),
        check("table", L("The table: full width, joined borders, amounts on the right", "Таблиця: на всю ширину, рамки злиті, суми праворуч"), "table { border-collapse: collapse }", "width(table) >= width(.scroll) - 2", "td.num { text-align: ~right|end }"),
        check("status", L("Statuses are white pills: Won is `seagreen`, Lost `crimson`, others `steelblue`", "Статуси — «пігулки» з білим текстом: Won `seagreen`, Lost `crimson`, інші `steelblue`"), ".status { color: white; border-top-left-radius: >=10px }", ".won { background-color: seagreen }", ".lost { background-color: crimson }", ".status:not(.won):not(.lost) { background-color: steelblue }"),
        check("dark", L("Dark theme: page `#111111`, tiles `#222222`, text `#eeeeee`", "Темна тема: сторінка `#111111`, плитки `#222222`, текст `#eeeeee`"), "@dark body { background-color: #111111; color: #eeeeee }", "@dark .tile { background-color: #222222; color: #eeeeee }", ".tile { background-color: white }"),
        check("phone", L("400px: the menu is on top; the table scrolls in its block, the page doesn't", "400px: меню вгорі; таблиця прокручується у своєму блоці, а сторінка ні"), "@400 bottom(.side) <= top(.main)", "@400 sw(html) <= 400", ".scroll { overflow-x: ~auto|scroll }"),
      ],
    }),
    cssPractice({
      slug: "final-shop",
      title: L("Practice: Project 3: a product page", "Практика: Проєкт 3: сторінка товару"),
      maxScore: 10,
      html: `<main class="product">
  <div class="gallery"><div class="photo">Photo</div></div>
  <div class="info">
    <p class="sale">−20%</p>
    <h1>Trail backpack, 40 liters</h1>
    <p class="price"><del>2500 ₴</del> <ins>2000 ₴</ins></p>
    <fieldset class="colors">
      <legend>Color</legend>
      <label style="--c: seagreen"><input type="radio" name="c" checked><span>Green</span></label>
      <label style="--c: crimson"><input type="radio" name="c"><span>Red</span></label>
      <label style="--c: midnightblue"><input type="radio" name="c"><span>Blue</span></label>
    </fieldset>
    <button class="buy">Add to cart</button>
  </div>
</main>
`,
      solution: `*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
.product { max-width: 1000px; margin: 0 auto; padding: 24px; display: grid; gap: 24px; }
.gallery { position: relative; }
.photo { aspect-ratio: 1; background: lavender; border-radius: 16px; display: grid; place-items: center; }
.sale { display: inline-block; margin: 0; background: crimson; color: white; padding: 4px 10px; border-radius: 999px; }
h1 { line-height: 1.2; }
.price { font-size: 28px; }
.price del { color: gray; font-size: 18px; }
.price ins { color: crimson; text-decoration: none; font-weight: bold; }
.colors { border: 0; padding: 0; margin: 0 0 24px; display: flex; gap: 12px; }
.colors input { position: absolute; opacity: 0; }
.colors span {
  display: block;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--c);
  font-size: 0;
  cursor: pointer;
}
.colors input:checked + span { outline: 3px solid var(--c); outline-offset: 3px; }
.colors input:focus-visible + span { outline: 3px solid black; outline-offset: 3px; }
.buy {
  position: sticky;
  bottom: 16px;
  width: 100%;
  min-height: 48px;
  font: inherit;
  font-weight: bold;
  border: 0;
  border-radius: 12px;
  background: black;
  color: white;
  cursor: pointer;
}
.buy:hover { background: dimgray; }
@media (min-width: 700px) {
  .product { grid-template-columns: 1fr 1fr; }
}
`,
      checks: [
        check("wide", L("800px: the gallery and the description side by side, equally wide", "800px: галерея й опис поруч, однаково широкі"), "top(.gallery) = top(.info)", "width(.gallery) = width(.info)"),
        check("phone", L("400px: one under another, no sideways scrolling", "400px: одне під одним, без прокрутки вбік"), "@400 bottom(.gallery) <= top(.info)", "@400 sw(html) <= 400"),
        check("photo", L("The photo is square at any size", "Фото квадратне за будь-якого розміру"), "width(.photo) = height(.photo)", "@400 width(.photo) = height(.photo)"),
        check("sale", L("The discount is a white on `crimson` pill the size of its text", "Знижка — «пігулка», біле на `crimson`, завширшки як текст"), ".sale { background-color: crimson; color: white; border-top-left-radius: >=10px }", "width(.sale) < 120"),
        check("price", L("The old price is `gray` and crossed out; the new one is bold `crimson` without an underline", "Стара ціна `gray` і закреслена; нова — жирна `crimson` без підкреслення"), "del { color: gray; text-decoration-line: line-through }", "ins { color: crimson; text-decoration-line: none; font-weight: 700 }"),
        check("swatches", L("Colors: 40px circles in a row, the color comes from `--c`", "Кольори: кола 40px у ряд, колір береться з `--c`"), "width(.colors span) = 40", "height(.colors span) = 40", "rows(.colors label) = 1", ".colors label:nth-of-type(1) span { background-color: seagreen; border-top-left-radius: ~50%|([2-9]\\d)px }", ".colors label:nth-of-type(2) span { background-color: crimson }", "css /var\\(\\s*--c\\s*\\)/"),
        check("chosen", L("The chosen color has an outline, the others don't", "Обраний колір має обведення, інші ні"), ".colors label:nth-of-type(1) span { outline-style: solid; outline-width: >=2px }", ".colors label:nth-of-type(2) span { outline-style: none }"),
        check("keyboard", L("The radio buttons aren't visible but work from the keyboard, and the focus can be seen", "Перемикачів не видно, але з клавіатури працюють, і фокус видно"), ".colors input { display: !none; visibility: visible; opacity: 0 }", ".colors label:nth-of-type(2) input:focus-visible + span { outline-style: solid }"),
        check("buy", L("The button: full width, at least 48px tall, changes on hover", "Кнопка: на всю ширину, заввишки від 48px, змінюється під час наведення"), "width(.buy) = width(.info)", "height(.buy) >= 48", "css /\\.buy:hover/"),
      ],
    }),
    cssPractice({
      slug: "final-blog",
      title: L("Practice: Project 4: a blog", "Практика: Проєкт 4: блог"),
      maxScore: 10,
      html: `<a class="skip" href="#post">Skip to the article</a>
<div class="layout">
  <aside class="toc"><b>Contents</b><ol><li><a href="#">Beginning</a></li><li><a href="#">Middle</a></li><li><a href="#">End</a></li></ol></aside>
  <article id="post" class="post">
    <h1>How I learned CSS in thirty days and stayed sane</h1>
    <h2>Beginning</h2>
    <p>It all started with one button that refused to stand in the center. I spent the whole evening on it, and at midnight I found out that I had been editing the wrong file.</p>
    <blockquote>CSS is easy. It's like riding a bike, except the bike is on fire.</blockquote>
    <h2>Middle</h2>
    <pre><code>.button { display: grid; place-items: center; padding: 12px 24px; border-radius: 999px; background: seagreen; color: white; }</code></pre>
    <h2>End</h2>
    <p>Now I know. See the <a href="https://example.com">source code</a>.</p>
  </article>
</div>
`,
      solution: `*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: Georgia, serif; font-size: 18px; line-height: 1.6; color: #222222; }
.skip { position: absolute; top: -100px; left: 8px; background: black; color: white; padding: 8px; }
.skip:focus { top: 8px; }
.layout { max-width: 900px; margin: 0 auto; padding: 24px; }
.post { max-width: 65ch; counter-reset: part; }
h1 { font-size: 36px; line-height: 1.15; text-wrap: balance; }
h2 { counter-increment: part; }
h2::before { content: counter(part) ". "; color: teal; }
blockquote { margin: 24px 0; padding: 8px 24px; border-inline-start: 4px solid teal; font-style: italic; }
pre { background: #1e1e1e; color: white; padding: 16px; border-radius: 8px; overflow-x: auto; line-height: 1.4; }
a:focus-visible { outline: 3px solid darkorange; }
@media (min-width: 700px) {
  .layout { display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: 32px; }
  .toc { position: sticky; top: 24px; align-self: start; }
}
@media print {
  .toc, .skip { display: none; }
  .layout { display: block; }
  pre { white-space: pre-wrap; background: white; color: black; }
  .post a::after { content: " (" attr(href) ")"; }
}
`,
      checks: [
        check("type", L("Text: Georgia, 18px, line height 1.6; the heading's line height is 1.1–1.25", "Текст: Georgia, 18px, висота рядка 1.6; у заголовка 1.1–1.25"), ".post p { font-family: ~Georgia; font-size: 18px; line-height: 1.6 }", "num(h1, line-height) >= num(h1, font-size) * 1.1", "num(h1, line-height) <= num(h1, font-size) * 1.25"),
        check("measure", L("The article's lines are at most `65ch`", "Рядки статті щонайбільше `65ch`"), "css /max-width:\\s*65ch|min\\([^)]*65ch/", "@1400 width(.post p) < 720"),
        check("toc", L("800px: the contents, 180px, are on the left and stick 24px from the top", "800px: зміст 180px ліворуч, липне за 24px від верху"), "width(.toc) = 180", "right(.toc) <= left(.post)", ".toc { position: sticky; top: 24px }", "height(.toc) < 400"),
        check("numbers", L("The `h2` headings are numbered with a counter", "Заголовки `h2` пронумеровано лічильником"), "h2::before { content: ~counter }", "h2 { counter-increment: !none }"),
        check("quote", L("The quote is italic with a 4px `teal` line at its start", "Цитата курсивом із лінією 4px `teal` на початку"), "blockquote { font-style: italic; border-left-width: 4px; border-left-color: teal; border-left-style: solid }"),
        check("code", L("Code scrolls in its own block on a dark background", "Код прокручується у своєму блоці на темному тлі"), "pre { overflow-x: auto; background-color: #1e1e1e; color: white }", "@400 sw(html) <= 400"),
        check("skip", L("The skip link is off the screen until it's in focus", "Посилання «до статті» поза екраном, доки не у фокусі"), "bottom(.skip) <= 0", "top(.skip:focus) >= 0"),
        check("phone", L("400px: the contents are above the article", "400px: зміст над статтею"), "@400 bottom(.toc) <= top(.post)"),
        check("print", L("In print: no contents; addresses are shown after links", "На друку: без змісту; після посилань показано адреси"), "@print .toc { display: none }", "@print .post a::after { content: ~example\\.com|attr\\(href }"),
      ],
    }),
    cssPractice({
      slug: "final-mail",
      title: L("Practice: Project 5: a mail client", "Практика: Проєкт 5: поштовий клієнт"),
      maxScore: 10,
      html: `<div class="mail">
  <nav class="folders"><a href="#" aria-current="page">Inbox <b>3</b></a><a href="#">Sent</a><a href="#">Trash</a></nav>
  <ul class="list">
    <li class="unread"><strong>Olena Koval</strong><span class="subj">The contract with Contoso is ready to be signed by both sides</span><time>12:40</time></li>
    <li class="active"><strong>Ivan Petrenko</strong><span class="subj">Meeting</span><time>11:15</time></li>
    <li><strong>Support</strong><span class="subj">Your case 1042 has been closed</span><time>09:02</time></li>
  </ul>
  <article class="letter"><h1>Meeting</h1><div class="text">Shall we meet at three?</div></article>
</div>
`,
      starter: `.text { height: 1500px; background: linear-gradient(white, lavender); }
`,
      solution: `*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: "Segoe UI", sans-serif; }
.text { height: 1500px; background: linear-gradient(white, lavender); }
.mail { height: 100dvh; display: grid; grid-template-columns: 160px 280px minmax(0, 1fr); }
.mail > * { overflow-y: auto; min-height: 0; margin: 0; padding: 0; }
.folders { background: #f3f2f1; }
.folders a { display: flex; justify-content: space-between; padding: 12px 16px; color: black; text-decoration: none; }
.folders [aria-current] { background: #cfe4fa; }
.list { list-style: none; border-inline: 1px solid #e1dfdd; }
.list li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 8px; padding: 12px 16px; border-bottom: 1px solid #e1dfdd; }
.list li:hover { background: #f3f2f1; }
.subj { grid-column: 1 / -1; grid-row: 2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.unread { font-weight: bold; box-shadow: inset 3px 0 #0f6cbd; }
.active { background: #cfe4fa; }
.letter { padding: 24px; }
@media (max-width: 700px) {
  .mail { grid-template-columns: 1fr; grid-template-rows: auto auto minmax(0, 1fr); }
}
`,
      checks: [
        check("screen", L("As tall as the window; the page itself doesn't scroll", "На всю висоту вікна; сама сторінка не прокручується"), "height(.mail) = vh", "sh(html) <= vh"),
        check("cols", L("Three columns: 160px, 280px and the rest", "Три колонки: 160px, 280px і решта"), "width(.folders) = 160", "width(.list) = 280", "right(.letter) = vw", "top(.folders) = top(.letter)"),
        check("scroll", L("The letter scrolls by itself", "Лист прокручується сам"), ".letter { overflow-y: auto }", "sh(.letter) > ch(.letter)"),
        check("folders", L("Folders: in a column, no underline, the counter on the right; the current one is on `#cfe4fa`", "Теки: стовпчиком, без підкреслення, лічильник праворуч; поточна на `#cfe4fa`"), "rows(.folders a) = 3", ".folders a { text-decoration-line: none }", ".folders [aria-current] { background-color: #cfe4fa }", "left(.folders b) > cx(.folders)"),
        check("item", L("A letter in the list: name and time on one line, subject below", "Лист у списку: ім'я й час в одному рядку, тема під ними"), "top(.list strong) = top(.list time)", "top(.subj) >= bottom(.list strong)", "right(.list time) > right(.list strong)"),
        check("cut", L("A long subject ends with \"…\"", "Довга тема закінчується на «…»"), "sw(.unread .subj) > cw(.unread .subj)", ".subj { text-overflow: ellipsis }"),
        check("states", L("Unread: bold; active: `#cfe4fa`; hover: `#f3f2f1`", "Непрочитане: жирне; активне: `#cfe4fa`; наведення: `#f3f2f1`"), ".unread { font-weight: 700 }", ".list li:last-child { font-weight: 400 }", ".list .active { background-color: #cfe4fa }", ".list li:last-child:hover { background-color: #f3f2f1 }"),
        check("phone", L("Up to 700px: one under another, no sideways scrolling", "До 700px: одне під одним, без прокрутки вбік"), "@400 bottom(.folders) <= top(.list)", "@400 bottom(.list) <= top(.letter)", "@400 sw(html) <= 400"),
      ],
    }),
    cssPractice({
      slug: "final-checkout",
      title: L("Practice: Project 6: a checkout", "Практика: Проєкт 6: оформлення замовлення"),
      maxScore: 10,
      html: `<main class="checkout">
  <form class="form">
    <h1>Checkout</h1>
    <p class="f"><label for="n">Full name</label><input id="n" value="Olena Koval"></p>
    <p class="f"><label for="t">Phone</label><input id="t" aria-invalid="true" value="12"><em class="err">The number is too short</em></p>
    <fieldset class="ship"><legend>Delivery</legend>
      <label><input type="radio" name="d" checked> Post <b>90 ₴</b></label>
      <label><input type="radio" name="d"> Courier <b>150 ₴</b></label>
    </fieldset>
    <button class="pay">Pay</button>
  </form>
  <aside class="order"><h2>Your order</h2>
    <dl><dt>Tent</dt><dd>2500 ₴</dd><dt>Delivery</dt><dd>90 ₴</dd><dt class="sum">Total</dt><dd class="sum">2590 ₴</dd></dl>
  </aside>
</main>
`,
      solution: `*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
.checkout { max-width: 900px; margin: 0 auto; padding: 24px; display: grid; gap: 24px; }
.f { display: grid; gap: 4px; margin: 0 0 16px; }
.f input { font: inherit; padding: 10px 12px; min-height: 44px; border: 1px solid gray; border-radius: 8px; }
.f input:focus-visible { outline: 2px solid teal; outline-offset: 1px; }
.f [aria-invalid="true"] { border-color: crimson; }
.err { color: crimson; font-style: normal; }
.ship { border: 0; margin: 0 0 16px; padding: 0; display: grid; gap: 8px; }
.ship label { display: flex; gap: 8px; padding: 14px; border: 2px solid gainsboro; border-radius: 8px; }
.ship b { margin-left: auto; }
.ship label:has(:checked) { border-color: teal; background: azure; }
.pay { width: 100%; min-height: 48px; border: 0; border-radius: 8px; background: teal; color: white; font: inherit; }
.order { background: whitesmoke; border-radius: 12px; padding: 24px; align-self: start; }
dl { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin: 0; }
dd { margin: 0; text-align: right; }
.sum { font-weight: bold; border-top: 1px solid silver; padding-top: 8px; }
@media (min-width: 700px) {
  .checkout { grid-template-columns: minmax(0, 1fr) 280px; }
  .order { position: sticky; top: 24px; }
}
`,
      checks: [
        check("wide", L("800px: the form on the left, the order 280px on the right", "800px: форма ліворуч, замовлення 280px праворуч"), "width(.order) = 280", "right(.form) <= left(.order)", "top(.form) = top(.order)"),
        check("sticky", L("The order sticks 24px from the top and isn't stretched", "Замовлення липне за 24px від верху й не розтягнуте"), ".order { position: sticky; top: 24px }", "height(.order) < height(.form)"),
        check("phone", L("400px: one column, no sideways scrolling", "400px: один стовпець, без прокрутки вбік"), "@400 bottom(.form) <= top(.order)", "@400 sw(html) <= 400"),
        check("field", L("Labels above; fields are full width and at least 44px tall", "Підписи зверху; поля на всю ширину й заввишки від 44px"), "bottom(.f label) <= top(#n)", "width(#n) = width(.form)", "height(#n) >= 44"),
        check("error", L("The wrong field has a `crimson` border, the message is `crimson` below it", "Хибне поле має рамку `crimson`, повідомлення `crimson` під ним"), "#t { border-top-color: crimson }", "#n { border-top-color: !crimson }", ".err { color: crimson }", "top(.err) >= bottom(#t)"),
        check("focus", L("Visible focus", "Видимий фокус"), "#n:focus-visible { outline-style: solid; outline-width: >=2px }"),
        check("ship", L("Delivery: cards, the price on the right; the chosen one has a `teal` border on `azure`", "Доставка: картки, ціна праворуч; обрана з рамкою `teal` на `azure`"), ".ship label:nth-of-type(1) { border-top-color: teal; background-color: azure }", ".ship label:nth-of-type(2) { border-top-color: !teal }", "left(.ship b) > cx(.ship)"),
        check("sums", L("The order: names on the left, sums on the right; the total is bold", "Замовлення: назви ліворуч, суми праворуч; підсумок жирний"), "top(dt) = top(dd)", "dd { text-align: ~right|end; margin-left: 0 }", ".sum { font-weight: 700 }"),
      ],
    }),
    cssPractice({
      slug: "final-customer",
      title: L("Practice: Project 7: a customer panel for Dynamics", "Практика: Проєкт 7: панель клієнта для Dynamics"),
      maxScore: 10,
      html: `<div class="slot side"><section class="c360">
  <header><span class="logo">C</span><div><h2>Contoso</h2><small>Key customer</small></div></header>
  <div class="kpis"><p><b>12</b>cases</p><p><b>98%</b>SLA</p><p><b>4.7</b>rating</p></div>
  <ul class="cases"><li data-priority="high">The portal doesn't open after the last update of the system</li><li data-priority="low">A question about the invoice</li></ul>
</section></div>
<div class="slot full"><section class="c360">
  <header><span class="logo">C</span><div><h2>Contoso</h2><small>Key customer</small></div></header>
  <div class="kpis"><p><b>12</b>cases</p><p><b>98%</b>SLA</p><p><b>4.7</b>rating</p></div>
  <ul class="cases"><li data-priority="high">The portal doesn't open after the last update of the system</li><li data-priority="low">A question about the invoice</li></ul>
</section></div>
`,
      starter: `body { margin: 0; }
.side { width: 320px; }
`,
      solution: `:root { color-scheme: light dark; --card: white; --text: #242424; --line: #e0e0e0; }
@media (prefers-color-scheme: dark) {
  :root { --card: #292929; --text: white; --line: #525252; }
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font: 14px "Segoe UI", sans-serif; }
.side { width: 320px; }
.slot { container-type: inline-size; }
.c360 { background: var(--card); color: var(--text); border: 1px solid var(--line); border-radius: 8px; padding: 16px; margin-bottom: 16px; display: grid; gap: 16px; }
.c360 header { display: flex; align-items: center; gap: 12px; }
.c360 h2 { margin: 0; font-size: 20px; }
.logo { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; background: var(--brand, #0f6cbd); color: white; }
.kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.kpis p { margin: 0; text-align: center; }
.kpis b { display: block; font-size: 24px; }
.cases { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.cases li { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-left: 10px; border-left: 4px solid gray; }
.cases [data-priority="high"] { border-left-color: #b10e1c; }
.cases [data-priority="low"] { border-left-color: #107c10; }
@container (min-width: 600px) {
  .c360 { grid-template-columns: 1fr 1fr; }
  .c360 header { grid-column: 1; }
  .kpis { grid-column: 2; }
  .cases { grid-column: 1 / -1; }
}
`,
      checks: [
        check("container", L("The slot is a container", "Місце — це контейнер"), ".slot { container-type: inline-size }", "css /@container/"),
        check("side", L("In 320px: the metrics are under the header", "У 320px: показники під шапкою"), "width(.side .c360) <= 320", "top(.side .kpis) >= bottom(.side header)"),
        check("full", L("From 600px of the container: the metrics are next to the header", "Від 600px контейнера: показники поруч із шапкою"), "left(.full .kpis) >= right(.full header)", "width(.full .cases) > width(.full header) * 1.5"),
        check("narrow", L("In a 500px window the wide one becomes a column too", "У вікні 500px широка теж стає стовпчиком"), "@500 top(.full .kpis) >= bottom(.full header)"),
        check("logo", L("The logo: a 48px circle, `--brand` with a spare `#0f6cbd`", "Логотип: коло 48px, `--brand` із запасним `#0f6cbd`"), "width(.logo) = 48", "height(.logo) = 48", ".logo { background-color: #0f6cbd; color: white; border-top-left-radius: ~50%|(2[4-9]|[3-9]\\d)px }", "css /var\\(\\s*--brand\\s*,/"),
        check("kpis", L("Three equal metrics in a row; the number is 24px on its own line", "Три рівні показники в ряд; число 24px в окремому рядку"), "rows(.side .kpis p) = 1", "width(.side .kpis p:nth-child(1)) = width(.side .kpis p:nth-child(3))", ".kpis b { font-size: 24px; display: block }"),
        check("cases", L("Cases: on one line with \"…\", a 4px left border: high `#b10e1c`, low `#107c10`", "Звернення: в одному рядку з «…», ліва рамка 4px: high `#b10e1c`, low `#107c10`"), "sw(.side .cases li) > cw(.side .cases li)", ".cases li { text-overflow: ellipsis; border-left-width: 4px }", "[data-priority=\"high\"] { border-left-color: #b10e1c }", "[data-priority=\"low\"] { border-left-color: #107c10 }"),
        check("dark", L("Light: `white` with `#242424`; dark: `#292929` with `white`", "Світла: `white` із `#242424`; темна: `#292929` із `white`"), ".c360 { background-color: white; color: #242424 }", "@dark .c360 { background-color: #292929; color: white }"),
      ],
    }),
    quiz("final-exam", L("Quiz: Final exam", "Квіз: Підсумковий іспит"), [
      q(
        "1",
        L("Which color will the text be?\n\n```css\n.a .b { color: red; }\n#x { color: blue; }\np.b { color: green; }\n```", "Якого кольору буде текст?\n\n```css\n.a .b { color: red; }\n#x { color: blue; }\np.b { color: green; }\n```"),
        [
          L("Green, it's the last", "Зеленого, воно останнє"),
          L("Red, it has two classes", "Червоного, там два класи"),
          L("Blue, if it has that id", "Синього, якщо id у нього"),
          L("Black", "Чорного"),
        ],
        "c",
        L("Blue, if the paragraph itself has `id=\"x\"`", "Синього, якщо `id=\"x\"` має сам абзац"),
      ),
      q(
        "2",
        L("The block is 300px wide with `padding: 20px` and `border-box`. How wide is the content?", "Блок 300px із `padding: 20px` і `border-box`. Яка ширина вмісту?"),
        [
          L("260px", "260px"),
          L("340px", "340px"),
          L("300px", "300px"),
          L("280px", "280px"),
        ],
        "a",
      ),
      q(
        "3",
        L("What does `.list > * + *` select?", "Що вибирає `.list > * + *`?"),
        [
          L("All children except the last", "Усіх дітей, крім останньої"),
          L("All descendants", "Усіх нащадків"),
          L("All children except the first", "Усіх дітей, крім першої"),
          L("Only the second child", "Лише другу дитину"),
        ],
        "c",
      ),
      q(
        "4",
        L("How do you get rid of a horizontal scrollbar caused by a long link?", "Як позбутися горизонтальної прокрутки через довге посилання?"),
        [
          L("`white-space: nowrap`", "`white-space: nowrap`"),
          L("`overflow-wrap: anywhere`", "`overflow-wrap: anywhere`"),
          L("`text-align: left`", "`text-align: left`"),
          L("`word-spacing: 0`", "`word-spacing: 0`"),
        ],
        "b",
      ),
      q(
        "5",
        L("The grid is `grid-template-columns: 1fr 2fr 1fr`, 400px, with 20px gaps. How wide is the middle column?", "Сітка `grid-template-columns: 1fr 2fr 1fr`, 400px, проміжки 20px. Яка ширина середньої колонки?"),
        [
          L("133px", "133px"),
          L("200px", "200px"),
          L("160px", "160px"),
          L("180px", "180px"),
        ],
        "d",
      ),
      q(
        "6",
        L("What puts an element in the top layer, above any `z-index`?", "Що ставить елемент у верхній шар, над будь-яким `z-index`?"),
        [
          L("`<dialog>` with `showModal()`", "`<dialog>` із `showModal()`"),
          L("`position: fixed`", "`position: fixed`"),
          L("An open `popover`", "Відкритий `popover`"),
          L("`z-index: 2147483647`", "`z-index: 2147483647`"),
        ],
        ["a", "c"],
      ),
      q(
        "7",
        L("Which media query is for a person who gets dizzy from animation?", "Який медіазапит для людини, якій від анімації паморочиться?"),
        [
          L("`(hover: none)`", "`(hover: none)`"),
          L("`(prefers-contrast: more)`", "`(prefers-contrast: more)`"),
          L("`(prefers-reduced-motion: reduce)`", "`(prefers-reduced-motion: reduce)`"),
          L("`(animation: none)`", "`(animation: none)`"),
        ],
        "c",
      ),
      q(
        "8",
        L("What's the result of `clamp(16px, 5vw, 32px)` in an 800px window?", "Який результат `clamp(16px, 5vw, 32px)` у вікні 800px?"),
        [
          L("16px", "16px"),
          L("32px", "32px"),
          L("24px", "24px"),
          L("40px", "40px"),
        ],
        "b",
      ),
      q(
        "9",
        L("Which pair gives an ellipsis inside a flex item?", "Що дасть три крапки у flex-елементі?"),
        [
          L("`width: auto` and `overflow: visible`", "`width: auto` і `overflow: visible`"),
          L("`min-width: 0` and the three ellipsis properties", "`min-width: 0` і три властивості для трьох крапок"),
          L("`flex-wrap: wrap` and `nowrap`", "`flex-wrap: wrap` і `nowrap`"),
          L("`flex-grow: 0` and `text-overflow`", "`flex-grow: 0` і `text-overflow`"),
        ],
        "b",
      ),
      q(
        "10",
        L("What's the difference between `visibility: hidden` and `opacity: 0`?", "Чим `visibility: hidden` відрізняється від `opacity: 0`?"),
        [
          L("`visibility` can't be undone by a child", "`visibility` не може скасувати дитина"),
          L("A transparent element can be clicked", "Прозорий елемент клікається"),
          L("There's no difference", "Нічим"),
          L("A transparent element takes no space", "Прозорий елемент не займає місця"),
        ],
        "b",
      ),
      q(
        "11",
        L("Which code is the best for a theme?", "Який код найкращий для теми?"),
        [
          L("`filter: invert(1)` on `body`", "`filter: invert(1)` на `body`"),
          L("A variable that the theme changes", "Змінна, яку змінює тема"),
          L("`!important` in the dark rules", "`!important` у темних правилах"),
          L("A second copy of all the CSS", "Друга копія всього CSS"),
        ],
        "b",
        L("Components use `var(--color-bg)`, and the theme changes the variable", "Компоненти беруть `var(--color-bg)`, а тема змінює змінну"),
      ),
      q(
        "12",
        L("Where can you safely write `button { … }` in Dynamics 365?", "Де в Dynamics 365 безпечно писати `button { … }`?"),
        [
          L("In a PCF control", "У PCF-контролі"),
          L("Nowhere", "Ніде"),
          L("In an HTML web resource", "В HTML веб-ресурсі"),
          L("In a form script", "У скрипті форми"),
        ],
        "c",
      ),
    ]),
  ],
};
