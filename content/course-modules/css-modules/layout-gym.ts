import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture } from "./shared";

export const layoutGymModule: ModuleDef = {
  slug: "layout-gym",
  title: L("Gym 2: layouts", "Тренажер 2: розкладки"),
  slides: [
    lecture("layout-patterns", L("Ten layouts worth remembering", "Десять розкладок, які варто пам'ятати")),
    cssPractice({
      slug: "layout-full-bleed",
      title: L("Practice: An article with wide pictures", "Практика: Стаття з широкими картинками"),
      html: `<article class="article">
  <h1>Mountains</h1>
  <p>It was early in the morning, and the fog was still lying in the valley when we started our way up.</p>
  <div class="wide">Wide picture</div>
  <p>We reached the top by noon.</p>
</article>
`,
      starter: `body { margin: 0; }
.wide { background: steelblue; height: 120px; }
`,
      solution: `body { margin: 0; }
.wide { background: steelblue; height: 120px; }
.article {
  display: grid;
  grid-template-columns: 1fr min(400px, 100%) 1fr;
}
.article > * { grid-column: 2; }
.article > .wide { grid-column: 1 / -1; }
`,
      checks: [
        check("text", L("The text is 400px wide and centered", "Текст завширшки 400px і по центру"), "width(.article p) = 400", "cx(.article p) * 2 = vw"),
        check("wide", L("The picture goes from edge to edge", "Картинка від краю до краю"), "left(.wide) = 0", "width(.wide) = vw"),
        check("phone", L("320px: the text fits, no scrolling", "320px: текст вміщається, без прокрутки"), "@320 width(.article p) <= 320", "@320 sw(html) <= 320"),
      ],
    }),
    cssPractice({
      slug: "layout-sidebar-wrap",
      title: L("Practice: A sidebar without media queries", "Практика: Бічна панель без медіазапитів"),
      html: `<div class="layout"><aside>Filters</aside><main>Products</main></div>
`,
      starter: `aside { background: lavender; padding: 16px; box-sizing: border-box; }
main { background: honeydew; padding: 16px; box-sizing: border-box; }
`,
      solution: `aside { background: lavender; padding: 16px; box-sizing: border-box; flex: 1 1 200px; }
main { background: honeydew; padding: 16px; box-sizing: border-box; flex: 999 1 60%; }
.layout { display: flex; flex-wrap: wrap; gap: 16px; }
`,
      checks: [
        check("wide", L("800px: side by side, the sidebar 190–230px", "800px: поруч, панель 190–230px"), "top(aside) = top(main)", "width(aside) >= 190", "width(aside) <= 230"),
        check("rest", L("The content reaches the right edge", "Вміст сягає правого краю"), "right(main) = right(.layout)"),
        check("narrow", L("400px: one under another, full width", "400px: одне під одним, на всю ширину"), "@400 bottom(aside) <= top(main)", "@400 width(aside) = width(.layout)", "@400 width(main) = width(.layout)"),
        check("gap", L("A 16px gap", "Проміжок 16px"), "left(main) - right(aside) = 16"),
        check("nomedia", L("Without media queries", "Без медіазапитів"), "css !/@media|@container/"),
      ],
    }),
    cssPractice({
      slug: "layout-app-shell",
      title: L("Practice: An application shell", "Практика: Каркас застосунку"),
      html: `<div class="app">
  <header>App</header>
  <nav>Menu</nav>
  <main><div class="long">A very long list</div></main>
</div>
`,
      starter: `body { margin: 0; }
header { background: teal; color: white; }
nav { background: lavender; }
.long { height: 2000px; background: linear-gradient(white, plum); }
`,
      solution: `body { margin: 0; }
header { background: teal; color: white; grid-column: 1 / -1; }
nav { background: lavender; }
main { overflow-y: auto; }
.long { height: 2000px; background: linear-gradient(white, plum); }
.app {
  height: 100dvh;
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-rows: 56px minmax(0, 1fr);
}
`,
      checks: [
        check("screen", L("The application is exactly as tall as the window", "Застосунок заввишки рівно як вікно"), "height(.app) = vh", "sh(html) <= vh"),
        check("header", L("The header: 56px, full width", "Шапка: 56px, на всю ширину"), "height(header) = 56", "width(header) = vw"),
        check("menu", L("The menu: 200px, from the header to the bottom", "Меню: 200px, від шапки до низу"), "width(nav) = 200", "top(nav) = 56", "bottom(nav) = vh"),
        check("main", L("The content takes the rest and scrolls inside", "Вміст займає решту й прокручується всередині"), "main { overflow-y: auto }", "bottom(main) = vh", "sh(main) > ch(main)"),
      ],
    }),
    cssPractice({
      slug: "layout-masonry",
      title: L("Practice: Columns of text", "Практика: Колонки тексту"),
      html: `<div class="news">
  <h2>Daily news</h2>
  <p class="c">Cats learn to open doors. Owners are buying new locks.</p>
  <p class="c">A new bridge will open in spring. It is the longest in the country.</p>
  <p class="c">Weather: sunny, no rain till Friday.</p>
  <p class="c">The local team has won again. Fans were singing all night long.</p>
</div>
`,
      solution: `.news {
  columns: 200px;
  column-gap: 24px;
  column-rule: 1px solid silver;
}
.news h2 { column-span: all; }
.c { break-inside: avoid; }
`,
      checks: [
        check("cols", L("Columns of at least 200px (three at 800px, one at 300px)", "Колонки від 200px (три за 800px, одна за 300px)"), "cols(.c) = 3", "@300 cols(.c) = 1"),
        check("gap", L("24px apart with a 1px solid `silver` line", "Проміжок 24px із лінією 1px solid `silver`"), ".news { column-gap: 24px; column-rule-width: 1px; column-rule-style: solid; column-rule-color: silver }"),
        check("head", L("The heading spans all columns", "Заголовок через усі колонки"), ".news h2 { column-span: all }", "width(.news h2) = width(.news)"),
        check("break", L("Cards don't break (`break-inside`)", "Картки не розриваються (`break-inside`)"), ".c { break-inside: avoid }"),
      ],
    }),
    cssPractice({
      slug: "layout-chessboard",
      title: L("Practice: A chessboard", "Практика: Шахівниця"),
      html: `<div class="board"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
`,
      solution: `.board {
  width: min(400px, 100%);
  aspect-ratio: 1;
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  grid-template-rows: repeat(8, 1fr);
}
.board i { background: wheat; }
.board i:nth-child(16n + 2),
.board i:nth-child(16n + 4),
.board i:nth-child(16n + 6),
.board i:nth-child(16n + 8),
.board i:nth-child(16n + 9),
.board i:nth-child(16n + 11),
.board i:nth-child(16n + 13),
.board i:nth-child(16n + 15) { background: saddlebrown; }
`,
      checks: [
        check("grid", L("8 columns and 8 rows", "8 колонок і 8 рядків"), "cols(.board i) = 8", "rows(.board i) = 8"),
        check("square", L("The board is 400px square and shrinks on a 300px screen, staying square", "Дошка — квадрат 400px, а на екрані 300px стискається й лишається квадратом"), "width(.board) = 400", "height(.board) = 400", "@300 width(.board) <= 300", "@300 width(.board) = height(.board)"),
        check("light", L("Light cells are `wheat` (1, 3, 10, 12…)", "Світлі клітинки `wheat` (1, 3, 10, 12…)"), ".board i:nth-child(16n + 1) { background-color: wheat }", ".board i:nth-child(16n + 10) { background-color: wheat }", ".board i:nth-child(16n + 16) { background-color: wheat }"),
        check("dark", L("Dark cells are `saddlebrown` (2, 4, 9, 11…)", "Темні клітинки `saddlebrown` (2, 4, 9, 11…)"), ".board i:nth-child(16n + 2) { background-color: saddlebrown }", ".board i:nth-child(16n + 8) { background-color: saddlebrown }", ".board i:nth-child(16n + 9) { background-color: saddlebrown }", ".board i:nth-child(16n + 15) { background-color: saddlebrown }"),
      ],
    }),
    cssPractice({
      slug: "layout-calendar",
      title: L("Practice: A calendar", "Практика: Календар"),
      html: `<div class="cal">
  <b>Mo</b><b>Tu</b><b>We</b><b>Th</b><b>Fr</b><b>Sa</b><b>Su</b>
  <span class="first">1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span class="today">8</span><span>9</span><span>10</span><span>11</span>
</div>
`,
      starter: `.cal { width: 350px; text-align: center; }
`,
      solution: `.cal {
  width: 350px;
  text-align: center;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}
.cal > * { height: 50px; line-height: 50px; }
.first { grid-column: 4; }
.cal b:nth-of-type(n + 6),
.cal span:nth-of-type(7n + 3),
.cal span:nth-of-type(7n + 4) { color: crimson; }
.today { background: teal; color: white; border-radius: 50%; }
`,
      checks: [
        check("grid", L("Seven equal columns of 50px, cells 50px tall", "Сім рівних колонок по 50px, клітинки заввишки 50px"), "cols(.cal b) = 7", "width(.cal b) = 50", "height(.today) = 50"),
        check("first", L("The 1st is under Thursday", "1-ше під четвергом"), "left(.first) = left(.cal b:nth-of-type(4))"),
        check("weekend", L("Weekends (3, 4, 10, 11 and Sa, Su) are `crimson`", "Вихідні (3, 4, 10, 11 та Sa, Su) `crimson`"), ".cal span:nth-of-type(3) { color: crimson }", ".cal span:nth-of-type(4) { color: crimson }", ".cal span:nth-of-type(10) { color: crimson }", ".cal span:nth-of-type(11) { color: crimson }", ".cal b:nth-of-type(6) { color: crimson }", ".cal span:nth-of-type(5) { color: !crimson }"),
        check("today", L("Today: white on a `teal` circle", "Сьогодні: біле в колі `teal`"), ".today { background-color: teal; color: white; border-top-left-radius: ~50%|(2[5-9]|[3-9]\\d)px }"),
      ],
    }),
  ],
};
