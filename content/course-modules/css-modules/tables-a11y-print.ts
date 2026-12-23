import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const tablesA11yPrintModule: ModuleDef = {
  slug: "tables-a11y-print",
  title: L("Tables, accessibility and print", "Таблиці, доступність і друк"),
  slides: [
    lecture("tables-print", L("Tables and print", "Таблиці та друк")),
    lecture("css-accessibility", L("Accessible CSS", "Доступний CSS")),
    cssPractice({
      slug: "data-table",
      title: L("Practice: A data table", "Практика: Таблиця даних"),
      html: `<div class="wrap">
  <table>
    <thead><tr><th>Product</th><th>Warehouse</th><th>Delivery date</th><th class="num">Price</th></tr></thead>
    <tbody>
      <tr><td>Laptop stand</td><td>Kyiv</td><td>12 May 2026</td><td class="num">1250.00</td></tr>
      <tr><td>Wireless keyboard</td><td>Dnipro</td><td>14 May 2026</td><td class="num">899.50</td></tr>
      <tr><td>Monitor, 27 inches</td><td>Lviv</td><td>20 May 2026</td><td class="num">11300.00</td></tr>
    </tbody>
  </table>
</div>
`,
      starter: `table { border: 1px solid silver; }
th, td { border: 1px solid silver; white-space: nowrap; }
`,
      solution: `.wrap { overflow-x: auto; }
table { border: 1px solid silver; border-collapse: collapse; width: 100%; }
th, td { border: 1px solid silver; white-space: nowrap; padding: 8px 12px; text-align: left; }
th { background: whitesmoke; }
tbody tr:hover { background: lavender; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
`,
      checks: [
        check("collapse", L("Borders are joined, the table is full width", "Рамки злиті, таблиця на всю ширину"), "table { border-collapse: collapse }", "width(table) = width(.wrap)"),
        check("cells", L("Cells: 8px 12px padding; text headers on the left, on `whitesmoke`", "Клітинки: padding 8px 12px; заголовки ліворуч, на `whitesmoke`"), "td { padding-top: 8px; padding-left: 12px }", "th:first-child { text-align: ~left|start; background-color: whitesmoke }"),
        check("num", L("Prices on the right with equal digits", "Ціни праворуч, з однаковими цифрами"), "td.num { text-align: ~right|end; font-variant-numeric: tabular-nums }"),
        check("hover", L("A row turns `lavender` on hover (but not the header)", "Рядок під час наведення стає `lavender` (але не заголовок)"), "tbody tr:hover { background-color: lavender }", "thead tr:hover { background-color: !lavender }"),
        check("phone", L("320px: the block scrolls, the page doesn't", "320px: прокручується блок, а не сторінка"), "@320 sw(html) <= 320", "@320 sw(.wrap) > cw(.wrap)"),
      ],
    }),
    cssPractice({
      slug: "skip-link",
      title: L("Practice: A skip link and visible focus", "Практика: Посилання «до вмісту» та видимий фокус"),
      html: `<a class="skip" href="#main">Skip to content</a>
<nav><a href="#">Home</a> <a href="#">About</a> <a href="#">Contacts</a></nav>
<main id="main">Content</main>
`,
      solution: `.skip {
  position: absolute;
  top: -100px;
  left: 8px;
  background: black;
  color: white;
  padding: 12px;
}
.skip:focus { top: 8px; }
nav a {
  display: inline-block;
  padding: 12px;
}
a:focus-visible {
  outline: 3px solid darkorange;
  outline-offset: 2px;
}
`,
      checks: [
        check("hidden", L("The skip link is out of sight, but not `display: none`", "Посилання поза екраном, але не `display: none`"), "bottom(.skip) <= 0", ".skip { display: !none; visibility: visible }"),
        check("shown", L("On focus it appears in the window", "Під час фокуса з'являється у вікні"), "top(.skip:focus) >= 0"),
        check("focus", L("Every link has a solid outline of at least 2px on keyboard focus", "Кожне посилання має суцільне обведення від 2px під час фокуса з клавіатури"), "nav a:focus-visible { outline-style: solid; outline-width: >=2px }", ".skip:focus-visible { outline-style: solid; outline-width: >=2px }"),
        check("target", L("Menu links are at least 40px tall", "Посилання меню заввишки щонайменше 40px"), "height(nav a) >= 40"),
      ],
    }),
    cssPractice({
      slug: "print-invoice",
      title: L("Practice: Print an invoice", "Практика: Друк рахунка"),
      html: `<nav>Menu</nav>
<main class="invoice">
  <h1>Invoice № 42</h1>
  <p>Seller: <a href="https://example.com">Example Ltd</a></p>
  <div class="total">Total: 12 400 ₴</div>
  <button>Pay</button>
</main>
`,
      starter: `body { background: midnightblue; color: white; }
nav { background: teal; padding: 12px; }
a { color: skyblue; }
`,
      solution: `body { background: midnightblue; color: white; }
nav { background: teal; padding: 12px; }
a { color: skyblue; }
@media print {
  nav, button { display: none; }
  body { background: white; color: black; }
  a { color: black; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }
  .total { break-inside: avoid; }
}
`,
      checks: [
        check("screen", L("On the screen nothing changes", "На екрані нічого не змінюється"), "body { background-color: midnightblue; color: white }", "nav { display: block }", "a::after { content: none }"),
        check("hide", L("In print: no menu and no button", "На друку: без меню та кнопки"), "@print nav { display: none }", "@print button { display: none }"),
        check("colors", L("In print: black on white, the link too", "На друку: чорне на білому, посилання теж"), "@print body { background-color: white; color: black }", "@print a { color: black }"),
        check("url", L("In print: the address is shown after the link in brackets", "На друку: після посилання в дужках його адреса"), "@print a::after { content: ~\\(.*example\\.com.*\\)|\\(\" ?attr\\(href }"),
        check("total", L("The total isn't split (`break-inside`)", "Підсумок не розривається (`break-inside`)"), "@print .total { break-inside: avoid }"),
      ],
    }),
    quiz("a11y-quiz", L("Quiz: Tables, accessibility and print", "Квіз: Таблиці, доступність і друк"), [
      q(
        "order",
        L("You swapped two blocks with `order`. What changes for a keyboard user?", "Ви поміняли два блоки через `order`. Що зміниться для користувача клавіатури?"),
        [
          L("The blocks can't be focused", "Блоки не отримають фокусу"),
          L("Nothing: Tab still follows the HTML", "Нічого: Tab і далі йде за HTML"),
          L("The blocks are read twice", "Блоки прочитаються двічі"),
          L("Tab follows the new order", "Tab іде за новим порядком"),
        ],
        "b",
      ),
      q(
        "color",
        L("A field with an error gets a red border. What's missing?", "Поле з помилкою отримує червону рамку. Чого бракує?"),
        [
          L("An animation", "Анімації"),
          L("A text or an icon", "Тексту чи іконки"),
          L("Nothing", "Нічого"),
          L("A red background", "Червоного тла"),
        ],
        "b",
        L("A text or icon for those who don't see the color", "Тексту чи іконки для тих, хто не бачить кольору"),
      ),
      q(
        "collapse",
        L("What does `border-collapse: collapse` do?", "Що робить `border-collapse: collapse`?"),
        [
          L("Merges cell borders", "Зливає сусідні рамки"),
          L("Collapses empty rows", "Згортає порожні рядки"),
          L("Hides the borders", "Ховає рамки"),
          L("Removes cell padding", "Прибирає padding клітинок"),
        ],
        "a",
        L("Joins neighboring cell borders into one", "Зливає рамки сусідніх клітинок в одну"),
      ),
      q(
        "fixed",
        L("What determines column widths with `table-layout: fixed`?", "Що визначає ширину колонок за `table-layout: fixed`?"),
        [
          L("The window", "Вікно"),
          L("The longest content", "Найдовший вміст"),
          L("The last row", "Останній рядок"),
          L("The first row", "Перший рядок"),
        ],
        "d",
        L("The first row and the set widths", "Перший рядок і задані ширини"),
      ),
      q(
        "print",
        L("How do you keep a card from being split between printed pages?", "Як не дати картці розірватися між сторінками на друку?"),
        [
          L("`display: print`", "`display: print`"),
          L("`page: one`", "`page: one`"),
          L("`overflow: hidden`", "`overflow: hidden`"),
          L("`break-inside: avoid`", "`break-inside: avoid`"),
        ],
        "d",
      ),
      q(
        "srhide",
        L("What hides a text from the eyes but not from a screen reader?", "Що ховає текст від очей, але не від екранного читача?"),
        [
          L("`display: none`", "`display: none`"),
          L("`visibility: hidden`", "`visibility: hidden`"),
          L("A `.visually-hidden` class", "Клас `.visually-hidden`"),
          L("The `hidden` attribute", "Атрибут `hidden`"),
        ],
        "c",
      ),
      q(
        "target",
        L("What is the minimum size of a click target in WCAG 2.2 AA?", "Який мінімальний розмір цілі для кліка у WCAG 2.2 AA?"),
        [
          L("It isn't set", "Не визначено"),
          L("10×10px", "10×10px"),
          L("60×60px", "60×60px"),
          L("24×24px", "24×24px"),
        ],
        "d",
      ),
    ]),
  ],
};
