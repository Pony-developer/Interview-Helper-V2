import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlWireframesModule: ModuleDef = {
  slug: "html-wireframes",
  title: L("Gym: from a wireframe", "Тренажер: за ескізом"),
  slides: [
    htmlPractice({
      slug: "wire-article-card",
      title: L("Practice: A news card", "Практика: Картка новини"),
      solution: `<article>
  <img src="comet.jpg" alt="A comet in the night sky">
  <h3><a href="/news/comet">A new comet</a></h3>
  <p><time datetime="2026-12-11">December 11, 2026</time></p>
  <p>It can be seen at night.</p>
  <ul>
    <li><a href="/tag/space">#space</a></li>
    <li><a href="/tag/sky">#sky</a></li>
  </ul>
</article>
`,
      checks: [
        check("1", L("The heading is a link", "Заголовок — посилання"), "article h3 a[href=\"/news/comet\"], article a[href=\"/news/comet\"] h3 ~ /^a new comet$/i"),
        check("2", L("The picture is described", "Картинку описано"), "article img[src=\"comet.jpg\"][alt*=comet i]"),
        check("3", L("The date is for machines", "Дата — для машин"), "article time[datetime=\"2026-12-11\"] ~ /december 11, 2026/i"),
        check("4", L("The text and the list of tags", "Текст і список тегів"), "article p ~ /seen at night/i", "2 article ul > li > a", "a[href=\"/tag/space\"]", "a[href=\"/tag/sky\"]"),
      ],
    }),
    htmlPractice({
      slug: "wire-header",
      title: L("Practice: A site header", "Практика: Шапка сайту"),
      solution: `<header>
  <a href="/"><img src="logo.svg" alt="Space Club, home page"></a>
  <nav aria-label="Main">
    <ul>
      <li><a href="/tents">Tents</a></li>
      <li><a href="/boots">Boots</a></li>
      <li><a href="/sale">Sale</a></li>
    </ul>
  </nav>
  <search>
    <form action="/search">
      <input type="search" name="q" aria-label="Search">
      <button aria-label="Search">🔍</button>
    </form>
  </search>
  <a href="/cart" aria-label="Cart, 2 items">2</a>
</header>
`,
      checks: [
        check("1", L("The logo leads home", "Логотип веде на головну"), "header a[href=\"/\"] img[src=\"logo.svg\"][alt=\"Space Club, home page\" i]"),
        check("2", L("The menu: three links in a list, no shouting", "Меню: три посилання у списку, без крику"), "3 header nav[aria-label=\"Main\" i] ul > li > a", "a[href=\"/sale\"] ~ /^Sale$/"),
        check("3", L("The search: a landmark, a field, a button", "Пошук: орієнтир, поле, кнопка"), ":is(search, [role=search]) form[action=\"/search\"], form[role=search][action=\"/search\"]", "labels(input[name=q])", "name(form button) ~ /^search$/i"),
        check("4", L("The cart has a clear name", "Кошик має зрозумілу назву"), "name(a[href=\"/cart\"]) ~ /^cart, 2 items$/i"),
      ],
    }),
    htmlPractice({
      slug: "wire-menu",
      title: L("Practice: A restaurant menu", "Практика: Меню ресторану"),
      solution: `<h1>Menu</h1>
<section>
  <h2>Soups</h2>
  <dl>
    <dt>Borscht</dt>
    <dd>120 UAH</dd>
    <dd>beets, cabbage, sour cream</dd>
    <dt>Mushroom soup <abbr title="Vegetarian">V</abbr></dt>
    <dd>110 UAH</dd>
  </dl>
</section>
<section>
  <h2>Drinks</h2>
  <dl>
    <dt>Uzvar</dt>
    <dd>60 UAH</dd>
  </dl>
</section>
<p><small>V — vegetarian. 10% service</small></p>
`,
      checks: [
        check("1", L("Headings: `Menu` → `Soups`, `Drinks`", "Заголовки: `Menu` → `Soups`, `Drinks`"), "headings()", "h1 ~ /^menu$/i", "h2 ~ /^soups$/i", "h2 ~ /^drinks$/i"),
        check("2", L("Two lists of descriptions, three dishes", "Два списки описів, три страви"), "2 dl", "3 dl dt", "dt ~ /^borscht$/i"),
        check("3", L("The prices and the ingredients, without dots", "Ціни та склад, без крапок"), "dd ~ /^120 uah$/i", "dd ~ /beets/i", "dt + dd + dd", "body !~ /\\.\\.\\./"),
        check("4", L("The abbreviation is explained", "Абревіатуру пояснено"), "dt abbr[title=\"Vegetarian\" i]"),
        check("5", L("The small print", "Дрібний шрифт"), "small ~ /10% service/i"),
      ],
    }),
    htmlPractice({
      slug: "wire-profile",
      title: L("Practice: A profile page", "Практика: Сторінка профілю"),
      solution: `<main>
  <img src="olena.jpg" alt="">
  <h1>Olena Koval</h1>
  <p>Developer · Kyiv</p>
  <button type="button" aria-pressed="false">Follow</button>
  <button type="button" aria-label="More" popovertarget="more">⋯</button>
  <div id="more" popover>
    <button type="button">Block</button>
  </div>
  <dl>
    <dt>Posts</dt>
    <dd>12</dd>
    <dt>Followers</dt>
    <dd>340</dd>
  </dl>
  <details>
    <summary>About</summary>
    <p>I build CRM systems.</p>
  </details>
</main>
`,
      checks: [
        check("1", L("The name is the main heading, the photo is silent", "Ім'я — головний заголовок, фото мовчить"), "main h1 ~ /^olena koval$/i", "img[src=\"olena.jpg\"][alt=\"\"]"),
        check("2", L("`Follow` is a toggle, not pressed", "`Follow` — перемикач, не натиснутий"), "button[aria-pressed=false] ~ /^follow$/i"),
        check("3", L("`More` opens a popover with `Block`", "`More` відкриває popover із `Block`"), "name(button[popovertarget]) ~ /^more$/i", "refs(button[popovertarget], popovertarget)", "[popover] button ~ /^block$/i"),
        check("4", L("The numbers are pairs", "Числа — пари"), "dl dt ~ /^posts$/i", "dl dd ~ /^340$/"),
        check("5", L("`About` opens", "`About` розкривається"), "details > summary ~ /^about$/i", "details ~ /crm systems/i"),
      ],
    }),
    htmlPractice({
      slug: "wire-schedule",
      title: L("Practice: A conference schedule", "Практика: Розклад конференції"),
      solution: `<table>
  <caption>Saturday</caption>
  <thead>
    <tr><td></td><th scope="col">Hall A</th><th scope="col">Hall B</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row"><time datetime="10:00">10:00</time></th><td colspan="2">Opening</td></tr>
    <tr><th scope="row"><time datetime="11:00">11:00</time></th><td>HTML</td><td rowspan="2">CSS</td></tr>
    <tr><th scope="row"><time datetime="12:00">12:00</time></th><td>Forms</td></tr>
  </tbody>
</table>
`,
      checks: [
        check("1", L("The name `Saturday`, 3 columns, 4 rows, no holes", "Назва `Saturday`, 3 колонки, 4 рядки, без дірок"), "caption ~ /^saturday$/i", "grid(table, 3x4)"),
        check("2", L("The opening takes two halls", "Відкриття займає два зали"), "td[colspan=\"2\"] ~ /^opening$/i"),
        check("3", L("CSS takes two hours", "CSS займає дві години"), "td[rowspan=\"2\"] ~ /^css$/i"),
        check("4", L("Headers of columns and rows", "Заголовки колонок і рядків"), "2 th[scope=col]", "3 th[scope=row]"),
        check("5", L("The times are for machines", "Години — для машин"), "3 th time"),
      ],
    }),
    htmlPractice({
      slug: "wire-cart",
      title: L("Practice: A cart", "Практика: Кошик"),
      solution: `<h1>Cart</h1>
<ul>
  <li>
    Nova tent
    <input type="number" min="1" value="2" aria-label="Quantity: Nova tent">
    $298
    <button type="button" aria-label="Remove Nova tent">×</button>
  </li>
  <li>
    Boots
    <input type="number" min="1" value="1" aria-label="Quantity: Boots">
    $89
    <button type="button" aria-label="Remove Boots">×</button>
  </li>
</ul>
<p>Total: <output>$387</output></p>
<a href="/checkout">Checkout</a>
`,
      checks: [
        check("1", L("A heading and a list of two items", "Заголовок і список із двох товарів"), "h1 ~ /^cart$/i", "2 ul > li", "li ~ /nova tent.*\\$298/i"),
        check("2", L("Quantities: number fields with names", "Кількості: числові поля з назвами"), "2 li input[type=number][min=\"1\"]", "name(li input) ~ /^quantity:? nova tent$/i", "li:first-child input[value=\"2\"]"),
        check("3", L("The crosses say what they remove", "Хрестики кажуть, що прибирають"), "2 li button", "name(li button) ~ /^remove nova tent$/i", "name(li button) ~ /^remove boots$/i"),
        check("4", L("The total is an `<output>`", "Підсумок — `<output>`"), "output ~ /^\\$387$/"),
        check("5", L("`Checkout` is a link", "`Checkout` — посилання"), "a[href=\"/checkout\"] ~ /^checkout$/i"),
      ],
    }),
  ],
};
