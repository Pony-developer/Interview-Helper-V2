import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlFinalModule: ModuleDef = {
  slug: "html-final",
  title: L("Final projects", "Підсумкові проєкти"),
  slides: [
    lecture("html-final-intro", L("How to do the projects", "Як робити проєкти")),
    htmlPractice({
      slug: "final-landing-page",
      title: L("Practice: Project: a landing page", "Практика: Проєкт: лендинг"),
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tent Nova: the lightest tent for two</title>
    <meta name="description" content="A tent for two people that weighs 900 grams. Delivery in a day.">
    <meta property="og:title" content="Tent Nova">
    <meta property="og:image" content="https://spaceclub.ua/og/nova.jpg">
    <link rel="icon" href="/favicon.svg">
  </head>
  <body>
    <header>
      <nav aria-label="Main">
        <ul>
          <li><a href="#features">Features</a></li>
          <li><a href="#price">Price</a></li>
          <li><a href="#contacts">Contacts</a></li>
        </ul>
      </nav>
    </header>
    <main>
      <h1>Tent Nova</h1>
      <img src="nova.jpg" alt="A green tent under the stars" width="1200" height="600" fetchpriority="high">
      <section id="features">
        <h2>Features</h2>
        <ul>
          <li>900 grams</li>
          <li>For two people</li>
          <li>Stands in any wind</li>
        </ul>
      </section>
      <section id="price">
        <h2>Price</h2>
        <p><s>$199</s> <strong>$149</strong></p>
      </section>
      <section id="contacts">
        <h2>Contacts</h2>
        <form action="/order" method="post">
          <label>Email <input type="email" name="email" autocomplete="email" required></label>
          <button>Order</button>
        </form>
      </section>
    </main>
    <footer>
      <p><small>© 2026 Space Club</small></p>
    </footer>
  </body>
</html>
`,
      maxScore: 10,
      checks: [
        check("1", L("The skeleton: doctype, language, encoding, viewport, title", "Скелет: doctype, мова, кодування, viewport, назва"), "doctype()", "html[lang]", "head > meta[charset]", "head > meta[name=viewport]", "head > title ~ /nova/i"),
        check("2", L("A description, an icon and a card", "Опис, піктограма й картка"), "meta[name=description][content]", "link[rel~=icon]", "meta[property=\"og:title\"]", "meta[property=\"og:image\"][content^=\"https://\"]"),
        check("3", L("A named navigation of three working anchors", "Названа навігація з трьох робочих якорів"), "3 header nav[aria-label] ul > li > a[href^=\"#\"]", "refs(header nav a, href)"),
        check("4", L("Headings: one `h1`, sections with `h2`", "Заголовки: один `h1`, розділи з `h2`"), "headings()", "main h1 ~ /nova/i", "3 main section[id] > h2"),
        check("5", L("The main picture is fast and described", "Головна картинка швидка й описана"), "main img[alt]:not([alt=\"\"])[width][height][fetchpriority=high]"),
        check("6", L("A list of features and the prices", "Список переваг і ціни"), "3+ section ul > li", ":is(s, del)", "section strong"),
        check("7", L("A form with a required email", "Форма з обов'язковою поштою"), "form[action=\"/order\"][method=post i] input[type=email][name][required]", "labels(form input)"),
        check("8", L("A footer with small print", "Підвал із дрібним шрифтом"), "body > footer small"),
      ],
    }),
    htmlPractice({
      slug: "final-blog-post",
      title: L("Practice: Project: a blog article", "Практика: Проєкт: стаття блогу"),
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Why we fly to Mars — Space Club</title>
    <link rel="canonical" href="https://spaceclub.ua/blog/mars">
    <script type="application/ld+json">
    { "@context": "https://schema.org", "@type": "Article", "headline": "Why we fly to Mars", "datePublished": "2026-05-12" }
    </script>
  </head>
  <body>
    <a href="#main">Skip to content</a>
    <header>
      <nav aria-label="Main">
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/blog" aria-current="page">Blog</a></li>
        </ul>
      </nav>
    </header>
    <main id="main" tabindex="-1">
      <article>
        <header>
          <h1>Why we fly to Mars</h1>
          <p>Olena Koval, <time datetime="2026-05-12">May 12, 2026</time></p>
        </header>
        <ul>
          <li><a href="#science">Science</a></li>
          <li><a href="#people">People</a></li>
        </ul>
        <figure>
          <img src="mars.jpg" alt="Red dunes under a pink sky">
          <figcaption>A photo by the Curiosity rover</figcaption>
        </figure>
        <h2 id="science">Science</h2>
        <blockquote cite="https://example.com/cosmos">
          <p>Somewhere, something incredible is waiting to be known.</p>
        </blockquote>
        <p>— <cite>Cosmos</cite></p>
        <h2 id="people">People</h2>
        <p>People have always looked up.</p>
        <section>
          <h2>Comments</h2>
          <article>
            <h3>Ivan</h3>
            <p>Great!</p>
          </article>
          <article>
            <h3>Maria</h3>
            <p>When do we start?</p>
          </article>
        </section>
      </article>
    </main>
    <aside>
      <h2>Read also</h2>
      <p><a href="/blog/moon">The Moon is closer</a></p>
    </aside>
    <footer>
      <p>© 2026 Space Club</p>
    </footer>
  </body>
</html>
`,
      maxScore: 10,
      checks: [
        check("1", L("The skeleton and the canonical address", "Скелет і канонічна адреса"), "doctype()", "html[lang^=en]", "head > meta[charset]", "head > title ~ /mars/i", "link[rel=canonical][href^=\"https://\"]"),
        check("2", L("The skip link works", "Посилання-перехід працює"), "body > a:first-child[href^=\"#\"]", "refs(body > a:first-child, href)", "main[id]"),
        check("3", L("All the landmarks", "Усі орієнтири"), "body > header nav", "body > main", "body aside h2 ~ /read also/i", "body > footer"),
        check("4", L("The header of the article: title, date", "Шапка статті: назва, дата"), "main article > header h1 ~ /why we fly to mars/i", "article > header time[datetime=\"2026-05-12\"]"),
        check("5", L("A table of contents with working anchors", "Зміст із робочими якорями"), "2+ article li > a[href^=\"#\"]", "refs(article li > a, href)", "headings()"),
        check("6", L("A figure and a quote with a source", "Figure і цитата з джерелом"), "article figure > img[alt]:not([alt=\"\"])", "article figure > figcaption", "article blockquote", "article cite"),
        check("7", L("Comments are nested articles", "Коментарі — вкладені статті"), "2+ article section article"),
        check("8", L("JSON-LD", "JSON-LD"), "json(script[type=\"application/ld+json\"], @type=Article)", "json(script[type=\"application/ld+json\"], headline=*)"),
      ],
    }),
    htmlPractice({
      slug: "final-shop-page",
      title: L("Practice: Project: a product page", "Практика: Проєкт: сторінка товару"),
      solution: `<nav aria-label="Breadcrumbs">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/tents">Tents</a></li>
    <li aria-current="page">Nova</li>
  </ol>
</nav>
<main>
  <h1>Tent Nova</h1>
  <picture>
    <source type="image/avif" srcset="nova.avif">
    <img src="nova.jpg" alt="A green tent" width="800" height="600">
  </picture>
  <dl>
    <dt>Weight</dt><dd>900 g</dd>
    <dt>People</dt><dd>2</dd>
    <dt>Season</dt><dd>Summer</dd>
  </dl>
  <form action="/cart" method="post">
    <input type="hidden" name="product" value="nova">
    <fieldset>
      <legend>Color</legend>
      <label><input type="radio" name="color" value="green" checked> Green</label>
      <label><input type="radio" name="color" value="orange"> Orange</label>
    </fieldset>
    <label>Quantity <input type="number" name="count" min="1" max="10" value="1"></label>
    <button>Add to cart</button>
  </form>
  <section>
    <h2>Reviews</h2>
    <article>
      <h3>Ivan</h3>
      <p role="img" aria-label="5 out of 5">★★★★★</p>
      <p>The best!</p>
    </article>
    <article>
      <h3>Maria</h3>
      <p role="img" aria-label="4 out of 5">★★★★☆</p>
      <p>A bit small.</p>
    </article>
  </section>
  <section>
    <h2>Questions</h2>
    <details><summary>Is it waterproof?</summary><p>Yes.</p></details>
    <details><summary>Can I return it?</summary><p>Within 14 days.</p></details>
  </section>
</main>
`,
      maxScore: 10,
      checks: [
        check("1", L("Breadcrumbs with the current page", "Хлібні крихти з поточною сторінкою"), "nav[aria-label] > ol > li a[href]", "nav ol > li:last-child[aria-current=page], nav ol > li:last-child [aria-current=page]"),
        check("2", L("A picture with AVIF, a fallback and alt", "Картинка з AVIF, запасною та alt"), "main picture > source[type=\"image/avif\"] + img[src$=\".jpg\"][alt]:not([alt=\"\"])"),
        check("3", L("At least three characteristics", "Щонайменше три характеристики"), "3+ dl dt", "3+ dl dd"),
        check("4", L("The form as it stands: `product=nova&color=green&count=1`", "Форма як є: `product=nova&color=green&count=1`"), "sends(form[action=\"/cart\"], product=nova&color=green&count=1)", "form[method=post i]"),
        check("5", L("The color is a group; the quantity from 1 to 10", "Колір — група; кількість від 1 до 10"), "fieldset > legend", "2 fieldset input[type=radio][name=color]", "accepts([name=count], 10)", "rejects([name=count], 11)", "rejects([name=count], 0)"),
        check("6", L("Reviews with ratings that can be heard", "Відгуки з оцінками, які можна почути"), "2+ article:has([aria-label*=\"out of 5\"])"),
        check("7", L("Questions that open", "Питання, що відкриваються"), "2+ details > summary"),
        check("8", L("One `h1`, levels in order, labels everywhere", "Один `h1`, рівні по порядку, підписи всюди"), "headings()", "labels(input:not([type=hidden]))"),
      ],
    }),
    htmlPractice({
      slug: "final-checkout-page",
      title: L("Practice: Project: checkout", "Практика: Проєкт: оформлення замовлення"),
      solution: `<main>
  <h1>Checkout</h1>
  <ol>
    <li><a href="/cart">Cart</a></li>
    <li aria-current="step">Payment</li>
    <li>Done</li>
  </ol>

  <div role="alert"></div>

  <table>
    <caption>Your order</caption>
    <thead>
      <tr><th scope="col">Item</th><th scope="col">Price</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Tent Nova</th><td>$149</td></tr>
    </tbody>
    <tfoot>
      <tr><th scope="row">Total</th><td>$149</td></tr>
    </tfoot>
  </table>

  <form action="/pay" method="post">
    <fieldset>
      <legend>Contacts</legend>
      <label>Email <input name="email" type="email" autocomplete="email" required></label>
      <label>Phone <input name="phone" type="tel" autocomplete="tel" required></label>
    </fieldset>
    <fieldset>
      <legend>Delivery</legend>
      <label><input type="radio" name="how" value="courier" checked> Courier</label>
      <label><input type="radio" name="how" value="post"> Post office</label>
      <label>City
        <select name="city" required>
          <option value="">Choose a city</option>
          <option value="kyiv">Kyiv</option>
          <option value="lviv">Lviv</option>
        </select>
      </label>
    </fieldset>
    <fieldset>
      <legend>Payment</legend>
      <label>Card <input name="card" inputmode="numeric" autocomplete="cc-number" pattern="\\d{16}" required></label>
      <label>Expires <input name="expiry" autocomplete="cc-exp" pattern="(0[1-9]|1[0-2])/\\d{2}" required></label>
      <label for="cvc">CVC</label>
      <input id="cvc" name="cvc" inputmode="numeric" autocomplete="cc-csc" pattern="\\d{3}" required aria-describedby="cvc-hint">
      <p id="cvc-hint">Three digits on the back</p>
    </fieldset>
    <button>Pay $149</button>
  </form>
</main>
`,
      maxScore: 10,
      checks: [
        check("1", L("The steps: ordered, with the current one", "Кроки: упорядковані, з поточним"), "main ol > li[aria-current=step], main ol > li [aria-current=step]", "main h1"),
        check("2", L("A live summary of errors", "Живий підсумок помилок"), "main [role=alert]:empty"),
        check("3", L("The order: a table with a name and a total", "Замовлення: таблиця з назвою та підсумком"), "main table > caption", "tfoot th[scope=row] ~ /total/i", "th[scope=col]"),
        check("4", L("Three groups in a form to `/pay`", "Три групи у формі на `/pay`"), "3 form[action=\"/pay\"][method=post i] fieldset > legend", "legend ~ /^contacts$/i", "legend ~ /^delivery$/i", "legend ~ /^payment$/i"),
        check("5", L("The contacts are filled in by the browser", "Контакти заповнює браузер"), "input[type=email][autocomplete~=email][required]", "input[type=tel][autocomplete~=tel][required]"),
        check("6", L("Delivery: radios and a required city", "Доставка: радіокнопки й обов'язкове місто"), "input[type=radio][name=how][value=courier][checked]", "input[type=radio][name=how][value=post]", "select[required] > option:first-child[value=\"\"]"),
        check("7", L("The card, the term and the CVC are checked", "Картка, термін і CVC перевіряються"), "accepts([autocomplete=cc-number], 4111111111111111)", "rejects([autocomplete=cc-number], 4111)", "accepts([autocomplete=cc-exp], 12/27)", "rejects([autocomplete=cc-exp], 00/27)", "rejects([autocomplete=cc-csc], 12)"),
        check("8", L("The hint for the CVC; labels everywhere", "Підказка до CVC; підписи всюди"), "refs([autocomplete=cc-csc], aria-describedby)", "labels(input, select)"),
      ],
    }),
    htmlPractice({
      slug: "final-admin-page",
      title: L("Practice: Project: an admin page", "Практика: Проєкт: сторінка адміністратора"),
      solution: `<header>
  <search>
    <form action="/clients">
      <label>Search <input type="search" name="q"></label>
      <button>Find</button>
    </form>
  </search>
  <nav aria-label="Main">
    <ul>
      <li><a href="/clients" aria-current="page">Clients</a></li>
      <li><a href="/orders">Orders</a></li>
    </ul>
  </nav>
</header>
<main>
  <h1>Clients</h1>
  <p role="status"></p>

  <button type="button" commandfor="new" command="show-modal">New client</button>
  <button type="button" popovertarget="actions">Actions</button>
  <div id="actions" popover>
    <button type="button">Export</button>
    <button type="button">Delete</button>
  </div>

  <table>
    <caption>All clients</caption>
    <thead>
      <tr>
        <td><input type="checkbox" aria-label="Select all"></td>
        <th scope="col" aria-sort="ascending">Name</th>
        <th scope="col">City</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><input type="checkbox" name="id" value="1" aria-label="Select Contoso"></td>
        <th scope="row">Contoso</th><td>Kyiv</td>
      </tr>
      <tr>
        <td><input type="checkbox" name="id" value="2" aria-label="Select Fabrikam"></td>
        <th scope="row">Fabrikam</th><td>Lviv</td>
      </tr>
    </tbody>
  </table>
</main>

<dialog id="new" aria-labelledby="new-title">
  <h2 id="new-title">New client</h2>
  <form action="/clients" method="post">
    <label>Name <input name="name" required autofocus></label>
    <label>Email <input name="email" type="email" required></label>
    <button>Save</button>
    <button type="button" commandfor="new" command="close">Cancel</button>
  </form>
</dialog>
`,
      maxScore: 10,
      checks: [
        check("1", L("Landmarks: a search, a named navigation, main", "Орієнтири: пошук, названа навігація, main"), "header :is(search, [role=search]) input[type=search]", "nav[aria-label] a[aria-current=page]", "main h1 ~ /^clients$/i"),
        check("2", L("A status line", "Рядок повідомлень"), "main [role=status]"),
        check("3", L("A table with a name and a sorted column", "Таблиця з назвою й відсортованою колонкою"), "main table > caption", "th[scope=col]:is([aria-sort=ascending], [aria-sort=descending])"),
        check("4", L("Checkboxes in the rows and `Select all`, all with names", "Прапорці в рядках і `Select all`, усі з назвами"), "2+ tbody > tr input[type=checkbox]", "labels(table input)", "thead input[type=checkbox]", "name(thead input) ~ /select all/i"),
        check("5", L("`New client` opens a modal window", "`New client` відкриває модальне вікно"), "button[command=show-modal] ~ /new client/i", "refs(button[command=show-modal], commandfor)", "refs(dialog, aria-labelledby)"),
        check("6", L("In the window: a form and closing", "У вікні: форма й закриття"), "dialog form input[name=name][required]", "dialog form input[name=email][type=email][required]", "labels(dialog input)", "dialog button[command=close], dialog form[method=dialog] button, dialog button[formmethod=dialog]"),
        check("7", L("A menu of actions", "Меню дій"), "refs(button[popovertarget], popovertarget)", "[popover] button ~ /^export$/i", "[popover] button ~ /^delete$/i"),
      ],
    }),
    htmlPractice({
      slug: "final-portal-page",
      title: L("Practice: Project: a client portal", "Практика: Проєкт: портал клієнта"),
      solution: `<main>
  <h1>{{ case.title | escape }}</h1>
  <dl>
    <dt>Status</dt>
    <dd>{{ case.status | escape }}</dd>
    <dt>Owner</dt>
    <dd>{{ case.owner | escape }}</dd>
    <dt>Created</dt>
    <dd><time datetime="{{ case.createdon }}">{{ case.createdon | date: 'dd.MM.yyyy' }}</time></dd>
  </dl>

  <section>
    <h2>Messages</h2>
    <ul>
      {% for m in messages %}
        <li><strong>{{ m.author | escape }}</strong>: {{ m.text | escape }}</li>
      {% else %}
        <li>No messages</li>
      {% endfor %}
    </ul>
  </section>

  <form action="/case/reply" method="post" enctype="multipart/form-data">
    <input type="hidden" name="id" value="{{ case.id }}">
    <label>Message <textarea name="message" required></textarea></label>
    <label>Files <input type="file" name="files" multiple></label>
    <button>Send</button>
    {% if case.status == 'open' %}
      <button formaction="/case/close" formnovalidate>Close the case</button>
    {% endif %}
  </form>
</main>
`,
      maxScore: 10,
      checks: [
        check("1", L("The title is escaped in `h1`", "Назву екрановано в `h1`"), "main h1 ~ /\\{\\{ ?case\\.title ?\\| ?escape ?\\}\\}/"),
        check("2", L("Three pairs: `Status`, `Owner`, `Created`", "Три пари: `Status`, `Owner`, `Created`"), "3 dl dt", "dt ~ /^status$/i", "dt ~ /^owner$/i", "dd ~ /case\\.owner ?\\| ?escape/", "dd time[datetime*=\"case.createdon\"]"),
        check("3", L("Messages in a loop, escaped", "Повідомлення в циклі, екрановані"), "section h2 ~ /^messages$/i", "source /\\{%-?\\s*for\\s+(\\w+)\\s+in\\s+messages/", "li ~ /escape.*escape/"),
        check("4", L("A message for an empty list", "Повідомлення для порожнього списку"), "source /\\{%-?\\s*else\\s*-?%\\}/", "li ~ /^no messages$/i"),
        check("5", L("The form: POST, files, a hidden id", "Форма: POST, файли, прихований id"), "form[action=\"/case/reply\"][method=post i][enctype=\"multipart/form-data\"] input[type=hidden][name=id][value*=\"case.id\"]", "textarea[name=message][required]", "input[type=file][name=files][multiple]"),
        check("6", L("Closing the case, only for an open one", "Закриття, лише для відкритого"), "button[formaction=\"/case/close\"][formnovalidate] ~ /^close the case$/i", "source /\\{%-?\\s*if\\s+case\\.status\\s*==\\s*['\"]open['\"]/"),
        check("7", L("All the fields have labels", "Усі поля мають підписи"), "labels(textarea, input[type=file])"),
      ],
    }),
    htmlPractice({
      slug: "final-accessible-fix",
      title: L("Practice: Project: rescue the page", "Практика: Проєкт: врятуйте сторінку"),
      starter: `<html>
<head>
<meta name="viewport" content="width=device-width, user-scalable=no">
</head>
<body>
<div id="top"><font size="6">Mountain Club</font></div>
<div id="menu"><a href="/">Home</a> | <a href="/trips">Trips</a></div>
<div id="top">
  <img src="DSC_0042.jpg">
  <video src="trip.mp4" autoplay></video>
  <b>Our trips</b>
  <table border="1">
    <tr><td><b>Place</b></td><td><b>Days</b></td></tr>
    <tr><td>Hoverla</td><td>2</td></tr>
    <tr><td>Petros</td></tr>
  </table>
  <b>Join us</b>
  <div class="form">
    Name <input>
    Email <input>
    <div onclick="send()">Join</div>
  </div>
</div>
<div><center>2026</center></div>
</body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Mountain Club</title>
  </head>
  <body>
    <header>
      <h1>Mountain Club</h1>
      <nav>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/trips">Trips</a></li>
        </ul>
      </nav>
    </header>
    <main>
      <img src="DSC_0042.jpg" alt="A snowy mountain at dawn">
      <video src="trip.mp4" controls></video>
      <section>
        <h2>Our trips</h2>
        <table>
          <caption>Trips</caption>
          <thead>
            <tr><th scope="col">Place</th><th scope="col">Days</th></tr>
          </thead>
          <tbody>
            <tr><td>Hoverla</td><td>2</td></tr>
            <tr><td>Petros</td><td></td></tr>
          </tbody>
        </table>
      </section>
      <section>
        <h2>Join us</h2>
        <form action="/join" method="post">
          <label>Name <input name="name" autocomplete="name"></label>
          <label>Email <input name="email" type="email" autocomplete="email"></label>
          <button>Join</button>
        </form>
      </section>
    </main>
    <footer>
      <p>2026</p>
    </footer>
  </body>
</html>
`,
      maxScore: 10,
      checks: [
        check("1", L("A full skeleton; zooming is allowed", "Повний скелет; масштаб дозволено"), "doctype()", "html[lang^=en]", "head > meta[charset]", "head > title ~ /mountain club/i", "meta[name=viewport]:not([content*=\"user-scalable=no\"])"),
        check("2", L("Landmarks: header, nav with a list, main, footer", "Орієнтири: header, nav зі списком, main, footer"), "body > header", "2 nav ul > li > a[href]", "body > main", "body > footer ~ /2026/"),
        check("3", L("Headings: `Mountain Club` → `Our trips`, `Join us`", "Заголовки: `Mountain Club` → `Our trips`, `Join us`"), "headings()", "h1 ~ /mountain club/i", "h2 ~ /our trips/i", "h2 ~ /join us/i"),
        check("4", L("No obsolete tags and attributes", "Немає застарілих тегів та атрибутів"), "! font, center, [border], [onclick]", "main"),
        check("5", L("The photo is described", "Фото описано"), "img[src=\"DSC_0042.jpg\"][alt*=mountain i]"),
        check("6", L("The video doesn't start by itself and has buttons", "Відео не починається само й має кнопки"), "video[src=\"trip.mp4\"][controls]:not([autoplay])"),
        check("7", L("The table: a name, headers, no holes", "Таблиця: назва, заголовки, без дірок"), "table > caption ~ /^trips$/i", "2 th[scope=col]", "grid(table, 2x3)"),
        check("8", L("The form: labels, names, a button, POST to `/join`", "Форма: підписи, назви, кнопка, POST на `/join`"), "form[action=\"/join\"][method=post i] button:not([type=button]) ~ /^join$/i", "labels(input)", "input[name][type=email]", "2 input[name]"),
      ],
    }),
    quiz("html-final-quiz", L("Quiz: Final quiz", "Квіз: Підсумковий квіз"), [
      q(
        "1",
        L("A product's name on a card looks like a heading. How do you choose its level?", "Назва товару на картці має вигляд заголовка. Як вибрати рівень?"),
        [
          L("By its place in the outline", "За місцем у змісті"),
          L("`h1`, it's important", "`h1`, бо важливо"),
          L("Always `h3`", "Завжди `h3`"),
          L("By the size of the letters", "За розміром літер"),
        ],
        "a",
        L("By its place in the table of contents of the page", "За місцем у змісті сторінки"),
      ),
      q(
        "2",
        L("Which markup of a menu is the best?", "Яка розмітка меню найкраща?"),
        [
          L("`<nav><button><button>`", "`<nav><button><button>`"),
          L("`<div><a href><a href>`", "`<div><a href><a href>`"),
          L("`<menu><a><a>`", "`<menu><a><a>`"),
          L("`<nav><ul><li><a href>`", "`<nav><ul><li><a href>`"),
        ],
        "d",
      ),
      q(
        "3",
        L("What is sent?\n\n```html\n<form>\n  <input name=\"a\" value=\"1\">\n  <input type=\"radio\" name=\"b\" value=\"x\" checked>\n  <input type=\"radio\" name=\"b\" value=\"y\">\n  <select name=\"c\"><option value=\"\">-</option></select>\n  <button name=\"d\" value=\"4\">OK</button>\n</form>\n```", "Що буде надіслано?\n\n```html\n<form>\n  <input name=\"a\" value=\"1\">\n  <input type=\"radio\" name=\"b\" value=\"x\" checked>\n  <input type=\"radio\" name=\"b\" value=\"y\">\n  <select name=\"c\"><option value=\"\">-</option></select>\n  <button name=\"d\" value=\"4\">OK</button>\n</form>\n```"),
        [
          L("`a=1&b=x`", "`a=1&b=x`"),
          L("`a=1&b=on&d=4`", "`a=1&b=on&d=4`"),
          L("`a=1&b=x&c=&d=4`", "`a=1&b=x&c=&d=4`"),
          L("`a=1&b=x&b=y&c=`", "`a=1&b=x&b=y&c=`"),
        ],
        "c",
        L("`a=1&b=x&c=&d=4` after pressing the button", "`a=1&b=x&c=&d=4` після натискання кнопки"),
      ),
      q(
        "4",
        L("Which pictures need `alt=\"\"`?", "Яким картинкам потрібен `alt=\"\"`?"),
        [
          L("An icon next to the word “Cart”", "Піктограмі біля слова «Cart»"),
          L("A chart of sales", "Графіку продажів"),
          L("A wavy line between sections", "Хвилястій лінії між розділами"),
          L("A logo that's a link", "Логотипу-посиланню"),
        ],
        ["a", "c"],
      ),
      q(
        "5",
        L("A window is open. How should the rest of the page behave?", "Вікно відкрите. Як має поводитися решта сторінки?"),
        [
          L("Be hidden with `display: none`", "Бути схованою через `display: none`"),
          L("Work as usual", "Працювати як завжди"),
          L("Have `aria-hidden` on the body", "Мати `aria-hidden` на body"),
          L("Be unavailable: `showModal()` or `inert`", "Бути недоступною: `showModal()` або `inert`"),
        ],
        "d",
      ),
      q(
        "6",
        L("The main picture appears late. What's the first thing you check?", "Головна картинка з'являється пізно. Що перевірите першим?"),
        [
          L("Whether it has `alt`", "Чи є в неї `alt`"),
          L("The number of links", "Кількість посилань"),
          L("The color of the background", "Колір тла"),
          L("Whether it loads lazily", "Чи не `loading=\"lazy\"`"),
        ],
        "d",
        L("Whether it has `loading=\"lazy\"` or is added by a script", "Чи немає в неї `loading=\"lazy\"` і чи не додає її скрипт"),
      ),
      q(
        "7",
        L("A visitor's comment may contain `<script>`. What do you do?", "Коментар відвідувача може містити `<script>`. Що робите?"),
        [
          L("Put it out as text, escaped", "Виводжу як текст, екранованим"),
          L("Put it into `<noscript>`", "Кладу в `<noscript>`"),
          L("Put it into a comment `<!-- -->`", "Кладу в коментар `<!-- -->`"),
          L("Delete the word `script`", "Видаляю слово `script`"),
        ],
        "a",
      ),
      q(
        "8",
        L("Which of these is a good use of ARIA?", "Що з цього — доречна ARIA?"),
        [
          L("`aria-label` on two `<nav>`", "`aria-label` на двох `<nav>`"),
          L("`aria-expanded` on a menu button", "`aria-expanded` на кнопці меню"),
          L("`aria-hidden=\"true\"` on a link", "`aria-hidden=\"true\"` на посиланні"),
          L("`role=\"button\"` on `<button>`", "`role=\"button\"` на `<button>`"),
        ],
        ["a", "b"],
      ),
      q(
        "9",
        L("What's the difference between `<article>` and `<section>`?", "Чим `<article>` відрізняється від `<section>`?"),
        [
          L("There's none", "Нічим"),
          L("An article makes sense alone", "article має сенс сам собою"),
          L("A section can't have a heading", "section не може мати заголовка"),
          L("An article is longer", "article довший"),
        ],
        "b",
        L("An article makes sense separately from the page", "article має сенс окремо від сторінки"),
      ),
      q(
        "10",
        L("Which field is right for a postal code `01001`?", "Яке поле підходить для індексу `01001`?"),
        [
          L("`<input inputmode=\"numeric\">`", "`<input inputmode=\"numeric\">`"),
          L("`<input type=\"zip\">`", "`<input type=\"zip\">`"),
          L("`<input type=\"number\">`", "`<input type=\"number\">`"),
          L("`<input type=\"tel\" max=\"5\">`", "`<input type=\"tel\" max=\"5\">`"),
        ],
        "a",
        L("`<input inputmode=\"numeric\" pattern=\"\\d{5}\">`", "`<input inputmode=\"numeric\" pattern=\"\\d{5}\">`"),
      ),
      q(
        "11",
        L("Why is `<script src=\"a.js\" defer>` better than the same without `defer`?", "Чим `<script src=\"a.js\" defer>` кращий за те саме без `defer`?"),
        [
          L("It isn't cached", "Не кешується"),
          L("It works without the internet", "Працює без інтернету"),
          L("It doesn't hold up the page", "Не затримує сторінку"),
          L("It's run twice", "Виконується двічі"),
        ],
        "c",
        L("It doesn't hold up the page and sees all the elements", "Не затримує сторінку й бачить усі елементи"),
      ),
      q(
        "12",
        L("The page passes the validator. Is it good?", "Сторінка проходить валідатор. Чи вона добра?"),
        [
          L("Not necessarily", "Не обов'язково"),
          L("Yes, if it's also pretty", "Так, якщо вона ще й гарна"),
          L("No, validators are wrong", "Ні, валідатори помиляються"),
          L("Yes", "Так"),
        ],
        "a",
        L("Not necessarily: a page made of `div`s is also valid", "Не обов'язково: сторінка з самих `div` теж валідна"),
      ),
    ]),
  ],
};
