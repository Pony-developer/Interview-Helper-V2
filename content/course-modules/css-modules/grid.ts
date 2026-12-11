import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const gridModule: ModuleDef = {
  slug: "grid",
  title: L("CSS Grid", "CSS Grid"),
  slides: [
    lecture("grid-basics", L("Grid: columns and rows", "Grid: колонки й рядки")),
    lecture("grid-areas", L("Areas: draw the page with words", "Області: сторінка словами")),
    lecture("grid-advanced", L("Auto-fit, implicit rows and subgrid", "Auto-fit, неявні рядки та subgrid")),
    cssPractice({
      slug: "grid-three",
      title: L("Practice: Three columns", "Практика: Три колонки"),
      html: `<div class="grid">
  <div class="head">Header</div>
  <div class="tall">Tall</div>
  <div>1</div><div>2</div><div>3</div><div>4</div>
</div>
`,
      starter: `.grid > * { background: lightsteelblue; padding: 12px; }
`,
      solution: `.grid > * { background: lightsteelblue; padding: 12px; }
.grid {
  display: grid;
  grid-template-columns: 150px 1fr 1fr;
  gap: 12px;
}
.head { grid-column: 1 / -1; }
.tall { grid-row: span 2; }
`,
      checks: [
        check("cols", L("Three columns: 150px and two equal", "Три колонки: 150px і дві рівні"), "width(.tall) = 150", "width(.grid > :nth-child(3)) = width(.grid > :nth-child(4))", "cols(.grid > *) = 3"),
        check("gap", L("12px gaps", "Проміжки 12px"), "left(.grid > :nth-child(3)) - right(.tall) = 12", "top(.tall) - bottom(.head) = 12"),
        check("head", L("The header takes the whole row", "Заголовок займає весь ряд"), "width(.head) = width(.grid)"),
        check("tall", L("\"Tall\" takes two rows", "«Tall» займає два ряди"), "bottom(.tall) = bottom(.grid > :last-child)", "top(.tall) = top(.grid > :nth-child(3))"),
      ],
    }),
    cssPractice({
      slug: "grid-holy-grail",
      title: L("Practice: The page with areas", "Практика: Сторінка з областями"),
      html: `<div class="page">
  <header>Header</header>
  <nav>Menu</nav>
  <main>Content</main>
  <aside>Ads</aside>
  <footer>Footer</footer>
</div>
`,
      starter: `body { margin: 0; }
.page > * { padding: 12px; background: thistle; outline: 1px solid white; }
`,
      solution: `body { margin: 0; }
.page > * { padding: 12px; background: thistle; outline: 1px solid white; }
.page {
  display: grid;
  min-height: 100dvh;
  grid-template-columns: 180px 1fr 120px;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "head head head"
    "menu main ads"
    "foot foot foot";
}
header { grid-area: head; }
nav { grid-area: menu; }
main { grid-area: main; }
aside { grid-area: ads; }
footer { grid-area: foot; }

@media (max-width: 600px) {
  .page {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    grid-template-areas: "head" "main" "menu" "ads" "foot";
  }
}
`,
      checks: [
        check("wide", L("The header and the footer take the full width", "Шапка й підвал на всю ширину"), "width(header) = vw", "width(footer) = vw"),
        check("middle", L("Menu 180px, ads 120px, content between them", "Меню 180px, реклама 120px, вміст між ними"), "width(nav) = 180", "width(aside) = 120", "left(main) = right(nav)", "right(main) = left(aside)"),
        check("height", L("The page is as tall as the window, the footer is at the bottom", "Сторінка на всю висоту вікна, підвал унизу"), "bottom(footer) = vh"),
        check("phone", L("600px and less: one column", "600px і менше: один стовпець"), "@600 cols(.page > *) = 1", "@400 width(main) = vw"),
        check("order", L("On a phone the content comes before the menu", "На телефоні вміст іде перед меню"), "@400 bottom(main) <= top(nav)", "@400 bottom(nav) <= top(aside)"),
        check("areas", L("You used `grid-template-areas`", "Використано `grid-template-areas`"), "css /grid-template-areas/"),
      ],
    }),
    cssPractice({
      slug: "auto-gallery",
      title: L("Practice: A gallery without media queries", "Практика: Галерея без медіазапитів"),
      html: `<div class="gallery">
  <div class="photo featured">Featured</div>
  <div class="photo">1</div><div class="photo">2</div><div class="photo">3</div>
  <div class="photo">4</div><div class="photo">5</div><div class="photo">6</div>
</div>
`,
      starter: `.photo { background: darkseagreen; }
`,
      solution: `.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 10px;
}
.photo { background: darkseagreen; aspect-ratio: 1; }
.featured { grid-column: 1 / -1; aspect-ratio: 3; }
`,
      checks: [
        check("four", L("800px wide: four columns", "Ширина 800px: чотири колонки"), "cols(.photo) = 4"),
        check("two", L("450px wide: two columns", "Ширина 450px: дві колонки"), "@450 cols(.photo) = 2"),
        check("fill", L("The photos fill the row", "Фото заповнюють ряд"), "right(.photo:nth-child(5)) = right(.gallery)"),
        check("gap", L("10px gaps", "Проміжки 10px"), "left(.photo:nth-child(3)) - right(.photo:nth-child(2)) = 10"),
        check("square", L("The photos are square", "Фото квадратні"), "width(.photo:nth-child(2)) = height(.photo:nth-child(2))"),
        check("featured", L("The featured photo takes the whole row, 3:1", "Особливе фото на весь ряд, 3:1"), "width(.featured) = width(.gallery)", "width(.featured) = height(.featured) * 3"),
        check("nomedia", L("Without media queries", "Без медіазапитів"), "css !/@media/"),
      ],
    }),
    cssPractice({
      slug: "grid-overlap",
      title: L("Practice: Text on a picture", "Практика: Текст на картинці"),
      html: `<figure class="card">
  <div class="img"></div>
  <figcaption>Lviv, Ukraine</figcaption>
</figure>
`,
      starter: `.card { width: 320px; margin: 24px auto; }
.img { height: 200px; background: linear-gradient(skyblue, steelblue); }
figcaption { background: rgb(0 0 0 / 60%); color: white; padding: 8px 16px; }
`,
      solution: `.card { width: 320px; margin: 24px auto; display: grid; }
.card > * { grid-area: 1 / 1; }
.img { height: 200px; background: linear-gradient(skyblue, steelblue); }
figcaption { background: rgb(0 0 0 / 60%); color: white; padding: 8px 16px; align-self: end; }
`,
      checks: [
        check("over", L("The caption lies on the picture, at its bottom", "Підпис лежить на картинці, внизу"), "bottom(figcaption) = bottom(.img)", "top(figcaption) > top(.img)"),
        check("wide", L("The caption is as wide as the picture", "Підпис завширшки як картинка"), "width(figcaption) = width(.img)"),
        check("size", L("The card is as tall as the picture, 200px", "Картка заввишки як картинка, 200px"), "height(.card) = 200"),
        check("clean", L("No `position`", "Без `position`"), "css !/position\\s*:/"),
      ],
    }),
    cssPractice({
      slug: "subgrid-cards",
      title: L("Practice: Align cards with subgrid", "Практика: Вирівняйте картки через subgrid"),
      html: `<div class="cards">
  <article><h3>Tent</h3><p>For two.</p><b>2500 ₴</b></article>
  <article><h3>A very warm sleeping bag for winter hikes</h3><p>Down to minus twenty degrees, weighs only a kilogram.</p><b>4100 ₴</b></article>
  <article><h3>Gas stove</h3><p>Boils water in three minutes.</p><b>900 ₴</b></article>
</div>
`,
      starter: `.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
article { border: 1px solid silver; padding: 16px; }
h3, p { margin: 0; }
`,
      solution: `.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
article {
  border: 1px solid silver; padding: 16px;
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}
h3, p { margin: 0; }
`,
      checks: [
        check("texts", L("All texts start at the same height", "Усі тексти починаються на одній висоті"), "rows(p) = 1"),
        check("prices", L("All prices are at the same height", "Усі ціни на одній висоті"), "rows(b) = 1"),
        check("row", L("The cards are still in one row", "Картки досі в одному ряду"), "rows(article) = 1", "cols(article) = 3"),
        check("subgrid", L("You used `subgrid`", "Використано `subgrid`"), "css /subgrid/"),
      ],
    }),
    cssPractice({
      slug: "dashboard-grid",
      title: L("Practice: A dashboard", "Практика: Дашборд"),
      html: `<div class="dash">
  <section class="sales">Sales</section>
  <section class="users">Users</section>
  <section class="orders">Orders</section>
  <section class="map">Map</section>
  <section class="log">Log</section>
</div>
`,
      starter: `section { background: white; border: 1px solid silver; padding: 12px; }
`,
      solution: `section { background: white; border: 1px solid silver; padding: 12px; }
.dash {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: minmax(100px, auto);
  gap: 16px;
}
.sales { grid-column: span 2; grid-row: span 2; }
.map { grid-column: span 2; }
.log { grid-column: 1 / -1; }
`,
      checks: [
        check("sales", L("`.sales` is 2×2 on the left", "`.sales` 2×2 ліворуч"), "left(.sales) = left(.dash)", "width(.sales) = width(.users) * 2 + 16", "bottom(.sales) = bottom(.map)"),
        check("top", L("`.users` and `.orders` are in the first row", "`.users` і `.orders` у першому ряду"), "top(.users) = top(.sales)", "top(.orders) = top(.sales)", "left(.orders) - right(.users) = 16"),
        check("map", L("`.map` is under them, two columns wide", "`.map` під ними, на дві колонки"), "left(.map) = left(.users)", "right(.map) = right(.orders)", "top(.map) - bottom(.users) = 16"),
        check("log", L("`.log` takes the whole last row", "`.log` на весь останній ряд"), "width(.log) = width(.dash)", "top(.log) - bottom(.map) = 16"),
        check("rows", L("Rows are at least 100px", "Рядки щонайменше 100px"), "height(.users) >= 100", "height(.log) >= 100"),
      ],
    }),
    quiz("grid-quiz", L("Quiz: CSS Grid", "Квіз: CSS Grid"), [
      q(
        "lines",
        L("How many vertical lines does a 3-column grid have?", "Скільки вертикальних ліній у сітки з 3 колонок?"),
        [
          L("2", "2"),
          L("4", "4"),
          L("6", "6"),
          L("3", "3"),
        ],
        "b",
      ),
      q(
        "full",
        L("How do you stretch an item over all columns of the explicit grid?", "Як розтягнути елемент на всі колонки явної сітки?"),
        [
          L("`grid-column: all`", "`grid-column: all`"),
          L("`grid-column: 100%`", "`grid-column: 100%`"),
          L("`grid-column: 1 / -1`", "`grid-column: 1 / -1`"),
          L("`grid-column: span all`", "`grid-column: span all`"),
        ],
        "c",
      ),
      q(
        "fr",
        L("The container is 800px, no gaps. How wide is the second column?\n\n```css\ngrid-template-columns: 200px 1fr 2fr;\n```", "Контейнер 800px, без проміжків. Яка ширина другої колонки?\n\n```css\ngrid-template-columns: 200px 1fr 2fr;\n```"),
        [
          L("200px", "200px"),
          L("267px", "267px"),
          L("400px", "400px"),
          L("300px", "300px"),
        ],
        "a",
      ),
      q(
        "autofit",
        L("There are 2 items and space for 5 columns. What does `auto-fit` with `minmax(150px, 1fr)` do?", "Є 2 елементи й місце на 5 колонок. Що зробить `auto-fit` із `minmax(150px, 1fr)`?"),
        [
          L("Shows an error", "Видасть помилку"),
          L("Stretches both items over the full width", "Розтягне обидва на всю ширину"),
          L("Makes 5 columns, 3 of them empty", "Зробить 5 колонок, 3 порожні"),
          L("Leaves them 150px wide", "Лишить їх завширшки 150px"),
        ],
        "b",
      ),
      q(
        "area",
        L("Which template is invalid?", "Який шаблон недійсний?"),
        [
          L("`\"a . b\" \"a c b\"`", "`\"a . b\" \"a c b\"`"),
          L("`\"a a\" \"a b\" \"b b\"`", "`\"a a\" \"a b\" \"b b\"`"),
          L("`\"a\" \"b\" \"c\"`", "`\"a\" \"b\" \"c\"`"),
          L("`\"a a\" \"b c\"`", "`\"a a\" \"b c\"`"),
        ],
        "b",
      ),
      q(
        "center",
        L("What is the shortest way to center a child in a grid?", "Як найкоротше відцентрувати дитину у grid?"),
        [
          L("`place-items: center`", "`place-items: center`"),
          L("`grid-align: middle`", "`grid-align: middle`"),
          L("`grid: center`", "`grid: center`"),
          L("`text-align: center`", "`text-align: center`"),
        ],
        "a",
      ),
      q(
        "implicit",
        L("Which property sets the height of rows you didn't describe?", "Яка властивість задає висоту неописаних рядків?"),
        [
          L("`grid-auto-flow`", "`grid-auto-flow`"),
          L("`grid-template-rows`", "`grid-template-rows`"),
          L("`row-gap`", "`row-gap`"),
          L("`grid-auto-rows`", "`grid-auto-rows`"),
        ],
        "d",
      ),
      q(
        "subgrid",
        L("What does `grid-template-rows: subgrid` do?", "Що робить `grid-template-rows: subgrid`?"),
        [
          L("Uses the parent grid's rows", "Використовує рядки батьківської сітки"),
          L("Splits each row in half", "Ділить кожен рядок навпіл"),
          L("Creates a nested grid with its own rows", "Створює вкладену сітку з власними рядками"),
          L("Copies the column sizes", "Копіює розміри колонок"),
        ],
        "a",
      ),
      q(
        "when",
        L("When is Flexbox a better choice than Grid?", "Коли Flexbox кращий за Grid?"),
        [
          L("A row of buttons of different widths", "Ряд кнопок різної ширини"),
          L("A dashboard of widgets", "Дашборд із віджетів"),
          L("A page with a header, sidebar and footer", "Сторінка з шапкою, бічною панеллю й підвалом"),
          L("A photo gallery with aligned columns", "Галерея з рівними колонками"),
        ],
        "a",
      ),
    ]),
  ],
};
