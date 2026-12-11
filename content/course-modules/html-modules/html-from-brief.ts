import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture } from "./shared";

export const htmlFromBriefModule: ModuleDef = {
  slug: "html-from-brief",
  title: L("Markup from a brief", "Розмітка за описом"),
  slides: [
    lecture("reading-brief", L("From a picture to markup", "Від макета до розмітки")),
    htmlPractice({
      slug: "brief-event",
      title: L("Practice: A concert", "Практика: Афіша концерту"),
      solution: `<article>
  <h2>Jazz in the Park</h2>
  <img src="jazz.jpg" alt="A saxophone player on a stage">
  <p><time datetime="2026-08-20T19:00">August 20, 7 pm</time></p>
  <p>Star Park, Kyiv</p>
  <p>Tickets from <strong>300 UAH</strong></p>
  <a href="/tickets/jazz">Buy</a>
  <p><small>Children under 7 are free</small></p>
</article>
`,
      checks: [
        check("1", L("A card: an article with a heading", "Картка: стаття із заголовком"), "article :is(h1, h2, h3) ~ /^jazz in the park$/i"),
        check("2", L("The date and time for machines", "Дата й час для машин"), "article time[datetime^=\"2026-08-20\"][datetime*=\"19:00\"]"),
        check("3", L("The poster has a description", "Афіша має опис"), "article img[src=\"jazz.jpg\"][alt*=saxophon i]"),
        check("4", L("“Buy” leads to a page, so it's a link", "«Buy» веде на сторінку, тож це посилання"), "article a[href=\"/tickets/jazz\"] ~ /buy/i"),
        check("5", L("The small print", "Дрібний шрифт"), "small ~ /children under 7/i"),
        check("6", L("The place and the price are there", "Є місце й ціна"), "article ~ /star park/i", "article ~ /300 uah/i"),
      ],
    }),
    htmlPractice({
      slug: "brief-cv",
      title: L("Practice: A CV", "Практика: Резюме"),
      solution: `<header>
  <hgroup>
    <h1>Olena Koval</h1>
    <p>Dynamics 365 developer</p>
  </hgroup>
  <address><a href="mailto:olena@example.com">olena@example.com</a></address>
</header>
<main>
  <section>
    <h2>Experience</h2>
    <ol>
      <li>Developer, Contoso, <time datetime="2023">2023</time>–<time datetime="2026">2026</time></li>
    </ol>
  </section>
  <section>
    <h2>Skills</h2>
    <ul>
      <li>C#</li>
      <li>JavaScript</li>
      <li>HTML</li>
    </ul>
  </section>
  <section>
    <h2>Languages</h2>
    <dl>
      <dt>English</dt>
      <dd>B2</dd>
      <dt>Ukrainian</dt>
      <dd>native</dd>
    </dl>
  </section>
</main>
`,
      checks: [
        check("1", L("A heading with a subtitle in `<hgroup>`", "Заголовок із підзаголовком у `<hgroup>`"), "header hgroup > h1 ~ /^olena koval$/i", "hgroup > p ~ /dynamics 365 developer/i"),
        check("2", L("The contacts are in `<address>`", "Контакти — в `<address>`"), "address a[href=\"mailto:olena@example.com\"]"),
        check("3", L("Three sections with `h2`", "Три розділи з `h2`"), "3 main section > h2", "headings()"),
        check("4", L("The experience is an ordered list with years", "Досвід — упорядкований список із роками"), "section ol > li ~ /contoso/i", "ol time ~ /^2023$/"),
        check("5", L("The skills are a list, the languages are pairs", "Навички — список, мови — пари"), "3 section ul > li", "2 section dl dt", "dd ~ /^native$/i"),
      ],
    }),
    htmlPractice({
      slug: "brief-recipe-page",
      title: L("Practice: A recipe page", "Практика: Сторінка рецепта"),
      starter: `<!-- Borscht. Photo: borscht.jpg. Beets, cabbage, potatoes. Cut, boil, wait. Tip: tastes better the next day. -->
`,
      solution: `<main>
  <article>
    <h1>Borscht</h1>
    <figure>
      <img src="borscht.jpg" alt="A bowl of red soup with sour cream">
      <figcaption>Borscht with sour cream</figcaption>
    </figure>
    <p>It takes <time datetime="PT1H30M">1 hour 30 minutes</time>.</p>

    <h2>Ingredients</h2>
    <ul>
      <li>Beets</li>
      <li>Cabbage</li>
      <li>Potatoes</li>
    </ul>

    <h2>Steps</h2>
    <ol>
      <li>Cut</li>
      <li>Boil</li>
      <li>Wait</li>
    </ol>

    <aside>
      <p>It tastes better the next day.</p>
    </aside>

    <section>
      <h2>Comments</h2>
      <article>
        <h3>Ivan</h3>
        <p>Delicious!</p>
      </article>
    </section>
  </article>
</main>
`,
      checks: [
        check("1", L("One main heading, levels in order", "Один головний заголовок, рівні по порядку"), "main h1 ~ /borscht/i", "headings()"),
        check("2", L("A photo with a caption and a description", "Фото з підписом та описом"), "figure > img[src=\"borscht.jpg\"][alt]:not([alt=\"\"])", "figure > figcaption"),
        check("3", L("A duration for machines: `PT1H30M`", "Тривалість для машин: `PT1H30M`"), "time[datetime=\"PT1H30M\"]"),
        check("4", L("Ingredients and steps: the right kinds of lists", "Інгредієнти й кроки: правильні види списків"), "3 ul > li", "3 ol > li", "ul > li ~ /^beets$/i", "ol > li ~ /^boil$/i"),
        check("5", L("The tip is in `<aside>`", "Порада — в `<aside>`"), "aside ~ /next day/i"),
        check("6", L("The comment is a nested article", "Коментар — вкладена стаття"), "article article ~ /delicious/i", "article article :is(h2, h3, h4) ~ /^ivan$/i"),
      ],
    }),
    htmlPractice({
      slug: "brief-faq-help",
      title: L("Practice: A help page", "Практика: Сторінка довідки"),
      solution: `<main>
  <h1>Help</h1>
  <search>
    <form action="/help">
      <label>Search <input type="search" name="q"></label>
      <button>Find</button>
    </form>
  </search>

  <section>
    <h2>Delivery</h2>
    <details><summary>How long?</summary><p>Two days.</p></details>
    <details><summary>How much?</summary><p>Free.</p></details>
  </section>

  <section>
    <h2>Payment</h2>
    <details><summary>Can I pay in cash?</summary><p>Yes.</p></details>
  </section>

  <section>
    <h2>Didn't find it?</h2>
    <p>Call <a href="tel:+380441234567">+380 44 123 45 67</a></p>
  </section>
</main>
`,
      checks: [
        check("1", L("One `h1`, levels in order, all in `<main>`", "Один `h1`, рівні по порядку, усе в `<main>`"), "headings()", "main h1"),
        check("2", L("A search with a label", "Пошук із підписом"), ":is(search, [role=search]) input[type=search][name]", "labels(input)"),
        check("3", L("Two topics are sections with headings", "Дві теми — розділи із заголовками"), "section > h2 ~ /^delivery$/i", "section > h2 ~ /^payment$/i"),
        check("4", L("Three answers open by a click", "Три відповіді відкриваються кліком"), "3 details > summary:first-child", "details ~ /two days/i"),
        check("5", L("The phone dials", "Телефон набирається"), "a[href=\"tel:+380441234567\"]"),
      ],
    }),
    htmlPractice({
      slug: "brief-dashboard",
      title: L("Practice: An admin panel", "Практика: Панель керування"),
      solution: `<header>
  <a href="/">Contoso</a>
  <button type="button" popovertarget="user">Olena</button>
  <div id="user" popover>
    <a href="/logout">Log out</a>
  </div>
</header>
<nav aria-label="Main">
  <ul>
    <li><a href="/accounts" aria-current="page">Accounts</a></li>
    <li><a href="/contacts">Contacts</a></li>
  </ul>
</nav>
<main>
  <h1>Accounts</h1>
  <button type="button">New</button>
  <table>
    <thead>
      <tr><th scope="col">Name</th><th scope="col">City</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Fabrikam</th><td>Lviv</td></tr>
    </tbody>
  </table>
</main>
`,
      checks: [
        check("1", L("Three landmarks: header, nav, main", "Три орієнтири: header, nav, main"), "header", "nav", "main"),
        check("2", L("The user's menu works without JavaScript", "Меню користувача працює без JavaScript"), "header button[popovertarget] ~ /olena/i", "refs(button[popovertarget], popovertarget)", "[popover] a ~ /^log out$/i"),
        check("3", L("The menu is a list, the current page is marked", "Меню — список, поточну сторінку позначено"), "2 nav ul > li > a[href]", "nav a[aria-current=page] ~ /^accounts$/i"),
        check("4", L("The heading and the button `New`", "Заголовок і кнопка `New`"), "main h1 ~ /^accounts$/i", "main button ~ /^new$/i"),
        check("5", L("A table with headers", "Таблиця із заголовками"), "grid(main table, 2x2)", "2 thead th[scope=col]", "tbody tr ~ /fabrikam ?lviv/i"),
      ],
    }),
  ],
};
