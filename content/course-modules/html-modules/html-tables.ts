import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlTablesModule: ModuleDef = {
  slug: "html-tables",
  title: L("Tables", "Таблиці"),
  slides: [
    lecture("tables-basics", L("Simple tables", "Прості таблиці")),
    htmlPractice({
      slug: "first-table",
      title: L("Practice: Your first table", "Практика: Перша таблиця"),
      solution: `<table>
  <thead>
    <tr><th>City</th><th>People</th></tr>
  </thead>
  <tbody>
    <tr><td>Kyiv</td><td>2952000</td></tr>
    <tr><td>Kharkiv</td><td>1421000</td></tr>
    <tr><td>Odesa</td><td>1010000</td></tr>
  </tbody>
</table>
`,
      checks: [
        check("1", L("A table of 2 columns and 4 rows", "Таблиця з 2 колонок і 4 рядків"), "grid(table, 2x4)"),
        check("2", L("The header: two `<th>` in `<thead>`", "Шапка: два `<th>` у `<thead>`"), "2 thead > tr > th", "thead th ~ /^city$/i", "thead th ~ /^people$/i"),
        check("3", L("Three rows of data in `<tbody>`", "Три рядки даних у `<tbody>`"), "source /<tbody/i", "3 tbody > tr", "tbody > tr:first-child ~ /kyiv ?2952000/i", "tbody > tr:last-child ~ /odesa ?1010000/i"),
      ],
    }),
    htmlPractice({
      slug: "table-accessible",
      title: L("Practice: A table you can hear", "Практика: Таблиця, яку можна почути"),
      starter: `<table>
  <tr><td>Day</td><td>From</td><td>To</td></tr>
  <tr><td>Monday</td><td>9:00</td><td>18:00</td></tr>
  <tr><td>Saturday</td><td>10:00</td><td>15:00</td></tr>
</table>
`,
      solution: `<table>
  <caption>Opening hours</caption>
  <tr><th scope="col">Day</th><th scope="col">From</th><th scope="col">To</th></tr>
  <tr><th scope="row">Monday</th><td>9:00</td><td>18:00</td></tr>
  <tr><th scope="row">Saturday</th><td>10:00</td><td>15:00</td></tr>
</table>
`,
      checks: [
        check("1", L("The name is in `<caption>`", "Назва в `<caption>`"), "table > caption:first-child ~ /^opening hours$/i"),
        check("2", L("Three column headers with `scope`", "Три заголовки колонок зі `scope`"), "3 th[scope=col]", "th[scope=col] ~ /^from$/i"),
        check("3", L("Two row headers with `scope`", "Два заголовки рядків зі `scope`"), "2 th[scope=row]", "th[scope=row] ~ /^monday$/i"),
        check("4", L("The table is still 3 by 3", "Таблиця, як і раніше, 3 на 3"), "grid(table, 3x3)", "4 td"),
      ],
    }),
    lecture("tables-advanced", L("Merged cells and big tables", "Об'єднані клітинки та великі таблиці")),
    htmlPractice({
      slug: "colspan-invoice",
      title: L("Practice: Totals of an order", "Практика: Підсумки замовлення"),
      starter: `<table>
  <thead>
    <tr><th scope="col">Item</th><th scope="col">Quantity</th><th scope="col">Price</th></tr>
  </thead>
  <tbody>
    <tr><td>Tent</td><td>1</td><td>$150</td></tr>
    <tr><td>Boots</td><td>2</td><td>$100</td></tr>
  </tbody>
</table>
`,
      solution: `<table>
  <thead>
    <tr><th scope="col">Item</th><th scope="col">Quantity</th><th scope="col">Price</th></tr>
  </thead>
  <tbody>
    <tr><td>Tent</td><td>1</td><td>$150</td></tr>
    <tr><td>Boots</td><td>2</td><td>$100</td></tr>
  </tbody>
  <tfoot>
    <tr><th scope="row" colspan="2">Total</th><td>$250</td></tr>
  </tfoot>
</table>
`,
      checks: [
        check("1", L("There's a `<tfoot>` with one row", "Є `<tfoot>` з одним рядком"), "1 table > tfoot > tr"),
        check("2", L("`Total` is a header that takes two columns", "`Total` — заголовок на дві колонки"), "tfoot th[colspan=\"2\"][scope=row] ~ /^total$/i"),
        check("3", L("The sum is in the third column, the table has no holes", "Сума в третій колонці, у таблиці немає дірок"), "tfoot td ~ /^\\$250$/", "grid(table, 3x4)"),
      ],
    }),
    htmlPractice({
      slug: "timetable",
      title: L("Practice: A timetable", "Практика: Розклад"),
      solution: `<table>
  <tr><td></td><th scope="col">Monday</th><th scope="col">Tuesday</th></tr>
  <tr><th scope="row">9:00</th><td>Math</td><td>Sport</td></tr>
  <tr><th scope="row">10:00</th><td colspan="2">Lunch</td></tr>
  <tr><th scope="row">11:00</th><td>Physics</td><td rowspan="2">Project</td></tr>
  <tr><th scope="row">12:00</th><td>Music</td></tr>
</table>
`,
      checks: [
        check("1", L("3 columns, 5 rows, no holes", "3 колонки, 5 рядків, без дірок"), "grid(table, 3x5)"),
        check("2", L("`Lunch` takes two columns", "`Lunch` займає дві колонки"), "td[colspan=\"2\"] ~ /^lunch$/i"),
        check("3", L("`Project` takes two rows", "`Project` займає два рядки"), "td[rowspan=\"2\"] ~ /^project$/i"),
        check("4", L("Days and hours are headers, the corner is an empty cell", "Дні й години — заголовки, кут — порожня клітинка"), "2 tr:first-child > th", "4 tr > th:first-child", "tr:first-child > td:first-child:empty"),
      ],
    }),
    htmlPractice({
      slug: "table-groups",
      title: L("Practice: Two header rows", "Практика: Два рядки шапки"),
      starter: `<table>
  <caption>Sales</caption>
  <thead>
    <!-- two rows -->
  </thead>
  <tbody>
    <tr><th scope="row">Kyiv</th><td>10</td><td>12</td><td>15</td><td>14</td></tr>
  </tbody>
</table>
`,
      solution: `<table>
  <caption>Sales</caption>
  <thead>
    <tr>
      <th scope="col" rowspan="2">Region</th>
      <th scope="colgroup" colspan="2">2025</th>
      <th scope="colgroup" colspan="2">2026</th>
    </tr>
    <tr>
      <th scope="col">Plan</th>
      <th scope="col">Fact</th>
      <th scope="col">Plan</th>
      <th scope="col">Fact</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">Kyiv</th><td>10</td><td>12</td><td>15</td><td>14</td></tr>
  </tbody>
</table>
`,
      checks: [
        check("1", L("Two rows in the header, 5 columns, no holes", "Два рядки в шапці, 5 колонок, без дірок"), "2 thead > tr", "grid(table, 5x3)"),
        check("2", L("`Region` takes two rows", "`Region` займає два рядки"), "thead th[rowspan=\"2\"] ~ /^region$/i"),
        check("3", L("The years head groups of two columns", "Роки очолюють групи з двох колонок"), "2 thead th[colspan=\"2\"][scope=colgroup]", "th[scope=colgroup] ~ /^2026$/"),
        check("4", L("`Plan` and `Fact` twice, as column headers", "`Plan` і `Fact` двічі, як заголовки колонок"), "4 thead tr:nth-child(2) > th[scope=col]"),
      ],
    }),
    htmlPractice({
      slug: "layout-table",
      title: L("Practice: A table that isn't a table", "Практика: Таблиця, яка не таблиця"),
      starter: `<table width="100%" border="0">
  <tr><td colspan="2" bgcolor="silver"><b>Space Club</b></td></tr>
  <tr>
    <td width="200"><a href="/">Home</a><br><a href="/tents">Tents</a></td>
    <td><font size="6">Tents</font><br>All the tents of the season.</td>
  </tr>
  <tr><td colspan="2" align="center">2026</td></tr>
</table>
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
  <p>All the tents of the season.</p>
</main>
<footer>
  <p>2026</p>
</footer>
`,
      checks: [
        check("1", L("No table or old tags and attributes", "Немає таблиці, старих тегів та атрибутів"), "! table, font, [bgcolor], [align], [width]", "main"),
        check("2", L("A header and a footer of the site", "Шапка й підвал сайту"), "header ~ /space club/i", "footer ~ /2026/"),
        check("3", L("Navigation with two links", "Навігація з двома посиланнями"), "2 nav a[href]"),
        check("4", L("The main content with an `<h1>` and a paragraph", "Основний вміст з `<h1>` і абзацом"), "main h1 ~ /^tents$/i", "main p ~ /all the tents/i"),
      ],
    }),
    quiz("tables-quiz", L("Quiz: Tables", "Квіз: Таблиці"), [
      q(
        "1",
        L("When is a table the right choice?", "Коли таблиця — правильний вибір?"),
        [
          L("For a row of cards", "Для ряду карток"),
          L("For a page in two columns", "Для сторінки у дві колонки"),
          L("For data with rows and columns", "Для даних із рядками й колонками"),
          L("For a form with labels on the left", "Для форми з підписами ліворуч"),
        ],
        "c",
      ),
      q(
        "2",
        L("Which tag is the name of a table?", "Який тег — назва таблиці?"),
        [
          L("`<legend>`", "`<legend>`"),
          L("`<title>`", "`<title>`"),
          L("`<th>`", "`<th>`"),
          L("`<caption>`", "`<caption>`"),
        ],
        "d",
      ),
      q(
        "3",
        L("How many cells should the second row have?\n\n```html\n<tr><th rowspan=\"2\">Name</th><td>A</td><td>B</td></tr>\n<tr>…</tr>\n```", "Скільки клітинок має бути в другому рядку?\n\n```html\n<tr><th rowspan=\"2\">Name</th><td>A</td><td>B</td></tr>\n<tr>…</tr>\n```"),
        [
          L("3", "3"),
          L("2", "2"),
          L("1", "1"),
          L("4", "4"),
        ],
        "b",
      ),
      q(
        "4",
        L("What is `scope=\"row\"` for?", "Для чого `scope=\"row\"`?"),
        [
          L("It makes the row bold", "Робить рядок жирним"),
          L("It fixes the row while scrolling", "Закріплює рядок під час прокрутки"),
          L("It marks the header of a row", "Позначає заголовок рядка"),
          L("It merges the cells of a row", "Об'єднує клітинки рядка"),
        ],
        "c",
        L("It says that the cell is the header of its row", "Каже, що клітинка — заголовок свого рядка"),
      ),
      q(
        "5",
        L("Where does the browser put `<tr>` if you forget `<tbody>`?", "Куди браузер покладе `<tr>`, якщо забути `<tbody>`?"),
        [
          L("Into a `<tbody>` it creates itself", "У `<tbody>`, який створить сам"),
          L("It deletes the row", "Видалить рядок"),
          L("Into `<thead>`", "У `<thead>`"),
          L("Directly into `<table>`", "Безпосередньо в `<table>`"),
        ],
        "a",
      ),
      q(
        "6",
        L("How do you write an empty cell?", "Як записати порожню клітинку?"),
        [
          L("Skip it", "Пропустити"),
          L("`<td />`", "`<td />`"),
          L("`<br>`", "`<br>`"),
          L("`<td></td>`", "`<td></td>`"),
        ],
        "d",
      ),
      q(
        "7",
        L("A wide table on a phone. What helps?", "Широка таблиця на телефоні. Що допоможе?"),
        [
          L("`<table mobile>`", "`<table mobile>`"),
          L("`user-scalable=no`", "`user-scalable=no`"),
          L("A scrolling wrapper", "Обгортка з прокруткою"),
          L("A smaller font", "Дрібніший шрифт"),
        ],
        "c",
        L("A wrapper with horizontal scrolling", "Обгортка з горизонтальною прокруткою"),
      ),
    ]),
  ],
};
