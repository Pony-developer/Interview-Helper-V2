import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlComponentsGymModule: ModuleDef = {
  slug: "html-components-gym",
  title: L("Gym: interface components", "Тренажер: компоненти інтерфейсу"),
  slides: [
    lecture("components-approach", L("How to mark up a component", "Як розмітити компонент")),
    htmlPractice({
      slug: "gym-product-card",
      title: L("Practice: A product card", "Практика: Картка товару"),
      solution: `<article>
  <a href="/tents/nova">
    <img src="nova.jpg" alt="">
    <h3>Tent Nova</h3>
  </a>
  <p><s>$199</s> <strong>$149</strong></p>
  <button type="button">Add to cart</button>
</article>
`,
      checks: [
        check("1", L("The link wraps the picture and the heading", "Посилання обгортає картинку й заголовок"), "article a[href=\"/tents/nova\"] > img[src=\"nova.jpg\"][alt=\"\"]", "article a > h3 ~ /^tent nova$/i"),
        check("2", L("The prices: old and new", "Ціни: стара й нова"), "article :is(s, del) ~ /^\\$199$/", "article strong ~ /^\\$149$/"),
        check("3", L("The button is outside the link", "Кнопка поза посиланням"), "article button ~ /^add to cart$/i", "! a button"),
      ],
    }),
    htmlPractice({
      slug: "gym-pagination",
      title: L("Practice: Pagination", "Практика: Посторінкова навігація"),
      solution: `<nav aria-label="Pages">
  <ul>
    <li><a href="?page=1">1</a></li>
    <li><a href="?page=2" aria-current="page">2</a></li>
    <li><a href="?page=3">3</a></li>
    <li><a href="?page=3" rel="next">Next</a></li>
  </ul>
</nav>
`,
      checks: [
        check("1", L("Navigation `Pages` with a list of four links", "Навігація `Pages` зі списком із чотирьох посилань"), "nav[aria-label=\"Pages\" i]", "4 nav :is(ul, ol) > li > a[href^=\"?page=\"]"),
        check("2", L("The second page is current", "Друга сторінка — поточна"), "1 [aria-current=page]", "a[href=\"?page=2\"][aria-current=page]"),
        check("3", L("`Next` leads to the third one", "`Next` веде на третю"), "a[href=\"?page=3\"] ~ /^next/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-testimonial",
      title: L("Practice: A review", "Практика: Відгук"),
      solution: `<figure>
  <p role="img" aria-label="5 out of 5">★★★★★</p>
  <blockquote>
    <p>The best tent of my life.</p>
  </blockquote>
  <figcaption>Ivan Bondar, <cite>Camping Today</cite></figcaption>
</figure>
`,
      checks: [
        check("1", L("The quote is in `<blockquote>` inside `<figure>`", "Цитата у `<blockquote>` всередині `<figure>`"), "figure blockquote ~ /the best tent of my life/i"),
        check("2", L("The author and the title are in the caption", "Автор і назва — у підписі"), "figure > figcaption ~ /ivan bondar/i", "figcaption cite ~ /^camping today$/i"),
        check("3", L("The stars are read as `5 out of 5`", "Зірки читаються як `5 out of 5`"), "[role=img][aria-label=\"5 out of 5\" i] ~ /★{5}/"),
      ],
    }),
    htmlPractice({
      slug: "gym-stepper",
      title: L("Practice: Steps of an order", "Практика: Кроки замовлення"),
      solution: `<ol>
  <li><a href="/cart">Cart</a></li>
  <li aria-current="step">Delivery</li>
  <li>Payment</li>
</ol>
`,
      checks: [
        check("1", L("A numbered list of three steps", "Нумерований список із трьох кроків"), "3 ol > li"),
        check("2", L("The first one is a link back", "Перший — посилання назад"), "1 ol a", "ol > li:first-child a[href=\"/cart\"] ~ /^cart$/i"),
        check("3", L("The second one is current", "Другий — поточний"), "li:nth-child(2)[aria-current=step], li:nth-child(2) > [aria-current=step] ~ /^delivery$/i"),
        check("4", L("The third is just text", "Третій — просто текст"), "li:nth-child(3):not(:has(a, button)) ~ /^payment$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-rating",
      title: L("Practice: Choose a rating", "Практика: Вибір оцінки"),
      solution: `<fieldset>
  <legend>Your rating</legend>
  <label><input type="radio" name="rating" value="1" required> 1 star</label>
  <label><input type="radio" name="rating" value="2"> 2 stars</label>
  <label><input type="radio" name="rating" value="3"> 3 stars</label>
  <label><input type="radio" name="rating" value="4"> 4 stars</label>
  <label><input type="radio" name="rating" value="5"> 5 stars</label>
</fieldset>
`,
      checks: [
        check("1", L("The group is called `Your rating`", "Група зветься `Your rating`"), "fieldset > legend:first-child ~ /^your rating$/i"),
        check("2", L("Five radios with the values 1–5", "П'ять радіокнопок зі значеннями 1–5"), "5 fieldset input[type=radio][name=rating]", "input[value=\"1\"]", "input[value=\"3\"]", "input[value=\"5\"]"),
        check("3", L("Labels like `3 stars`", "Підписи на зразок `3 stars`"), "labels(input)", "name(input[value=\"1\"]) ~ /^1 star$/i", "name(input[value=\"3\"]) ~ /^3 stars$/i"),
        check("4", L("Choosing is obligatory", "Вибір обов'язковий"), "input[type=radio][required]"),
      ],
    }),
    htmlPractice({
      slug: "gym-search-bar",
      title: L("Practice: A search bar", "Практика: Рядок пошуку"),
      solution: `<search>
  <form action="/search">
    <input type="search" name="q" aria-label="Search the site" enterkeyhint="search">
    <button aria-label="Search">🔍</button>
  </form>
</search>
`,
      checks: [
        check("1", L("A search landmark with a form to `/search`", "Орієнтир пошуку з формою на `/search`"), "search form[action=\"/search\"], form[role=search][action=\"/search\"], [role=search] form[action=\"/search\"]"),
        check("2", L("The field: type, name, invisible label", "Поле: тип, назва, невидимий підпис"), "input[type=search][name=q][aria-label=\"Search the site\" i]"),
        check("3", L("The Enter key says “search”", "Клавіша Enter каже «search»"), "input[enterkeyhint=search]"),
        check("4", L("The button is called `Search`", "Кнопка зветься `Search`"), "name(button:not([type=button])) ~ /^search$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-notification",
      title: L("Practice: A notification", "Практика: Сповіщення"),
      solution: `<div class="toast">
  <p role="status">Saved</p>
  <button type="button" aria-label="Close the notification">×</button>
</div>
`,
      checks: [
        check("1", L("The message speaks politely", "Повідомлення говорить чемно"), ":is([role=status], [aria-live=polite]) ~ /saved/i"),
        check("2", L("The button is called `Close the notification`", "Кнопка зветься `Close the notification`"), "button[type=button]", "name(button) ~ /^close the notification$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-footer",
      title: L("Practice: A site footer", "Практика: Підвал сайту"),
      solution: `<footer>
  <address>
    <a href="mailto:hello@spaceclub.ua">hello@spaceclub.ua</a>
  </address>
  <nav aria-label="Footer">
    <ul>
      <li><a href="/terms">Terms</a></li>
      <li><a href="/privacy">Privacy</a></li>
    </ul>
  </nav>
  <p><small>© 2026 Space Club</small></p>
</footer>
`,
      checks: [
        check("1", L("The contacts are in `<address>` with a clickable email", "Контакти — в `<address>` з клікабельною поштою"), "footer address a[href=\"mailto:hello@spaceclub.ua\"]"),
        check("2", L("Navigation `Footer` with two links", "Навігація `Footer` із двома посиланнями"), "2 footer nav[aria-label=\"Footer\" i] ul > li > a", "a[href=\"/terms\"]", "a[href=\"/privacy\"]"),
        check("3", L("The small print", "Дрібний шрифт"), "footer small ~ /© ?2026 space club/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-timeline",
      title: L("Practice: A timeline", "Практика: Стрічка подій"),
      starter: `<h2>The history of space</h2>
`,
      solution: `<h2>The history of space</h2>
<ol>
  <li>
    <time datetime="1957">1957</time>
    <h3>Sputnik 1</h3>
  </li>
  <li>
    <time datetime="1961">1961</time>
    <h3>The first man in space</h3>
  </li>
  <li>
    <time datetime="1969">1969</time>
    <h3>Apollo 11</h3>
  </li>
</ol>
`,
      checks: [
        check("1", L("An ordered list of three items", "Упорядкований список із трьох пунктів"), "3 ol > li"),
        check("2", L("Each one has a year in `<time>`", "У кожному — рік у `<time>`"), "3 ol > li time", "time ~ /^1957$/", "time ~ /^1969$/"),
        check("3", L("Each one has a heading `h3`", "У кожному — заголовок `h3`"), "3 ol > li h3", "h3 ~ /^apollo 11$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-file-upload",
      title: L("Practice: A file upload", "Практика: Завантаження файлу"),
      solution: `<label for="photos">Choose a photo</label>
<input id="photos" name="photos" type="file" accept="image/*" multiple aria-describedby="hint">
<p id="hint">Up to 5 MB</p>
<progress value="30" max="100" aria-label="Upload">30%</progress>
`,
      checks: [
        check("1", L("A field for several images with a label", "Поле для кількох зображень із підписом"), "input[type=file][name=photos][multiple][accept^=image]", "name(input) ~ /^choose a photo$/i"),
        check("2", L("The hint is connected", "Підказку пов'язано"), "refs(input, aria-describedby)", "[id] ~ /^up to 5 mb$/i"),
        check("3", L("The progress: 30 of 100, with a name", "Хід: 30 зі 100, з назвою"), "progress[value=\"30\"][max=\"100\"]", "name(progress) ~ /^upload$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-toolbar",
      title: L("Practice: A toolbar of an editor", "Практика: Панель редактора"),
      solution: `<div role="toolbar" aria-label="Formatting">
  <button type="button" aria-label="Bold" aria-pressed="true"><b>B</b></button>
  <button type="button" aria-label="Italic" aria-pressed="false"><i>I</i></button>
  <button type="button" disabled>Save</button>
</div>
`,
      checks: [
        check("1", L("A toolbar called `Formatting`", "Панель із назвою `Formatting`"), "[role=toolbar][aria-label=\"Formatting\" i]"),
        check("2", L("`Bold` is pressed", "`Bold` натиснуто"), "button[aria-pressed=true]", "name(button[aria-pressed=true]) ~ /^bold$/i"),
        check("3", L("`Italic` isn't pressed", "`Italic` не натиснуто"), "name(button[aria-pressed=false]) ~ /^italic$/i"),
        check("4", L("`Save` is unavailable", "`Save` недоступна"), "button[disabled] ~ /^save$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-chat",
      title: L("Practice: A chat", "Практика: Чат"),
      solution: `<section aria-labelledby="chat">
  <h2 id="chat">Chat</h2>
  <ol role="log" aria-label="Messages">
    <li>Ivan, <time datetime="10:00">10:00</time>: Hi!</li>
    <li>Olena, <time datetime="10:01">10:01</time>: Hello!</li>
  </ol>
  <form>
    <input name="message" aria-label="Message">
    <button>Send</button>
  </form>
</section>
`,
      checks: [
        check("1", L("A section named by its heading", "Розділ, названий своїм заголовком"), "refs(section, aria-labelledby)", "name(section) ~ /^chat$/i"),
        check("2", L("A live list of two messages", "Живий список із двох повідомлень"), "2 :is(ol, ul) > li", "[role=log], [aria-live=polite]"),
        check("3", L("The time is for machines", "Час — для машин"), "li time[datetime=\"10:00\"], li time:not([datetime]) ~ /^10:00$/", "2 li time"),
        check("4", L("A form with a field and a button", "Форма з полем і кнопкою"), "name(form input, form textarea) ~ /^message$/i", "form button:not([type=button]) ~ /^send$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-empty-state",
      title: L("Practice: An empty list", "Практика: Порожній стан"),
      solution: `<div role="status">
  <h2>Nothing found</h2>
  <p>There are no results for <mark>&lt;tent&gt;</mark>.</p>
  <a href="/tents">Show all tents</a>
</div>
`,
      checks: [
        check("1", L("A block that's announced politely", "Блок, що оголошується чемно"), ":is([role=status], [aria-live=polite]) > :is(h1, h2, h3) ~ /^nothing found$/i"),
        check("2", L("The query is visible as text in `<mark>`", "Запит видно як текст у `<mark>`"), "p mark ~ /^<tent>$/i"),
        check("3", L("A link to all the tents", "Посилання на всі намети"), "a[href=\"/tents\"] ~ /^show all tents$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-cookie-banner",
      title: L("Practice: A cookie banner", "Практика: Банер cookie"),
      solution: `<section role="dialog" aria-labelledby="cookie-title" aria-describedby="cookie-text">
  <h2 id="cookie-title">Cookies</h2>
  <p id="cookie-text">We count visits. <a href="/privacy">Privacy policy</a></p>
  <button type="button">Reject</button>
  <button type="button">Accept</button>
</section>
`,
      checks: [
        check("1", L("A dialog with a name and a description", "Вікно з назвою та описом"), ":is(dialog, [role=dialog]):not([aria-modal=true])", "refs(:is(dialog, [role=dialog]), aria-labelledby)", "refs(:is(dialog, [role=dialog]), aria-describedby)"),
        check("2", L("Two buttons", "Дві кнопки"), "2 button[type=button]", "button ~ /^reject$/i", "button ~ /^accept$/i"),
        check("3", L("A link with a clear text", "Посилання зі зрозумілим текстом"), "a[href=\"/privacy\"] ~ /privacy/i"),
      ],
    }),
    quiz("components-quiz", L("Quiz: Interface components", "Квіз: Компоненти інтерфейсу"), [
      q(
        "1",
        L("A toggle button “Bold”. Which state does it need?", "Кнопка-перемикач «Жирний». Який стан їй потрібен?"),
        [
          L("`aria-current`", "`aria-current`"),
          L("`aria-pressed`", "`aria-pressed`"),
          L("`aria-expanded`", "`aria-expanded`"),
          L("`aria-checked`", "`aria-checked`"),
        ],
        "b",
      ),
      q(
        "2",
        L("Cards of goods in a grid. What's the best wrapper?", "Сітка карток товарів. Яка обгортка найкраща?"),
        [
          L("`<nav>`", "`<nav>`"),
          L("A list: `<ul>` with `<li>`", "Список: `<ul>` з `<li>`"),
          L("Several `<section>`", "Кілька `<section>`"),
          L("A table", "Таблиця"),
        ],
        "b",
      ),
      q(
        "3",
        L("Breadcrumbs. What's inside `<nav>`?", "Хлібні крихти. Що всередині `<nav>`?"),
        [
          L("`<p>`", "`<p>`"),
          L("`<table>`", "`<table>`"),
          L("`<ul>`", "`<ul>`"),
          L("`<ol>`", "`<ol>`"),
        ],
        "d",
      ),
      q(
        "4",
        L("“★★★★☆” in a card. How will a blind person understand it?", "«★★★★☆» у картці. Як це зрозуміє незряча людина?"),
        [
          L("`<meter>` without a label", "`<meter>` без підпису"),
          L("`title=\"★\"`", "`title=\"★\"`"),
          L("The reader understands stars", "Читач розуміє зірки"),
          L("A text alternative, `4 out of 5`", "Текстова заміна, `4 out of 5`"),
        ],
        "d",
      ),
    ]),
  ],
};
