import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const gridDeepModule: ModuleDef = {
  slug: "grid-deep",
  title: L("Grid in depth", "Grid глибше"),
  slides: [
    lecture("grid-named-lines", L("Named lines and the full layout", "Іменовані лінії та повна розкладка")),
    cssPractice({
      slug: "grid-named-article",
      title: L("Practice: An article on named lines", "Практика: Стаття на іменованих лініях"),
      html: `<article class="page">
  <h1>Title</h1>
  <p>Text in the content column.</p>
  <div class="wide">Full width</div>
  <div class="half">From the edge to the end of the content</div>
</article>
`,
      starter: `body { margin: 0; }
.wide { background: steelblue; height: 80px; }
.half { background: plum; height: 80px; }
`,
      solution: `body { margin: 0; }
.wide { background: steelblue; height: 80px; }
.half { background: plum; height: 80px; }
.page {
  display: grid;
  grid-template-columns: [full-start] minmax(16px, 1fr) [content-start] minmax(0, 600px) [content-end] minmax(16px, 1fr) [full-end];
}
.page > * { grid-column: content; }
.page > .wide { grid-column: full; }
.page > .half { grid-column: full-start / content-end; }
`,
      checks: [
        check("content", L("Text is 600px wide and centered", "Текст завширшки 600px і по центру"), "width(.page p) = 600", "cx(.page p) * 2 = vw"),
        check("wide", L("`.wide` takes the full width", "`.wide` на всю ширину"), "width(.wide) = vw"),
        check("half", L("`.half` goes from the edge to the end of the content", "`.half` від краю до кінця вмісту"), "left(.half) = 0", "right(.half) = right(.page p)"),
        check("phone", L("400px: 16px on each side", "400px: по 16px з боків"), "@400 left(.page p) = 16", "@400 width(.page p) = 368"),
        check("names", L("Named lines are used", "Використано іменовані лінії"), "css /\\[\\s*content-start/", "css /grid-column:\\s*content\\b/"),
      ],
    }),
    cssPractice({
      slug: "grid-columns-first",
      title: L("Practice: Fill columns first", "Практика: Спершу колонки"),
      html: `<nav class="map"><a href="#">Home</a><a href="#">About</a><a href="#">Team</a><a href="#">Jobs</a><a href="#">Shop</a><a href="#">Tents</a><a href="#">Backpacks</a><a href="#">Stoves</a><a href="#">Help</a><a href="#">Delivery</a><a href="#">Returns</a><a href="#">Contacts</a></nav>
`,
      solution: `.map {
  display: grid;
  grid-template-rows: repeat(4, auto);
  grid-auto-flow: column;
  grid-auto-columns: max-content;
  column-gap: 32px;
}
`,
      checks: [
        check("rows", L("Four rows, three columns", "Чотири рядки, три колонки"), "rows(.map a) = 4", "cols(.map a) = 3"),
        check("down", L("Columns fill from top to bottom", "Колонки заповнюються згори вниз"), "left(.map a:nth-child(4)) = left(.map a:nth-child(1))", "left(.map a:nth-child(5)) > left(.map a:nth-child(1))"),
        check("narrow", L("Columns are as wide as their content, 32px apart", "Колонки завширшки за вмістом, проміжок 32px"), "left(.map a:nth-child(5)) - right(.map a:nth-child(4)) = 32", "width(.map a:nth-child(1)) < 80"),
      ],
    }),
    cssPractice({
      slug: "grid-fit-content",
      title: L("Practice: A sidebar that fits its menu", "Практика: Бічна панель за розміром меню"),
      html: `<div class="app short"><nav><a href="#">Home</a><a href="#">Mail</a></nav><main>Content</main></div>
<div class="app long"><nav><a href="#">A very long menu item that would never fit</a><a href="#">Mail</a></nav><main>Content</main></div>
`,
      starter: `nav a { display: block; padding: 8px; }
main { background: honeydew; }
`,
      solution: `.app { display: grid; grid-template-columns: fit-content(220px) 1fr; margin-bottom: 16px; }
nav { background: lavender; }
nav a { display: block; padding: 8px; }
main { background: honeydew; }
`,
      checks: [
        check("short", L("With short links the sidebar is narrow", "Із короткими посиланнями панель вузька"), "width(.short nav) < 80"),
        check("long", L("With a long link it stops at 220px", "З довгим посиланням зупиняється на 220px"), "width(.long nav) = 220"),
        check("rest", L("The content takes the rest", "Вміст займає решту"), "right(.long main) = right(.long)", "left(.short main) = right(.short nav)"),
        check("fit", L("Made with `fit-content()`", "Зроблено через `fit-content()`"), "css /fit-content\\(/"),
      ],
    }),
    quiz("grid-deep-quiz", L("Quiz: Grid in depth", "Квіз: Grid глибше"), [
      q(
        "names",
        L("Lines `[content-start]` and `[content-end]` exist. What does `grid-column: content` do?", "Є лінії `[content-start]` і `[content-end]`. Що робить `grid-column: content`?"),
        [
          L("Places the item between them", "Ставить елемент між ними"),
          L("Stretches it over everything", "Розтягує на все"),
          L("Nothing: there's no area called `content`", "Нічого: області `content` немає"),
          L("An error", "Помилка"),
        ],
        "a",
      ),
      q(
        "flow",
        L("What does `grid-auto-flow: column` change?", "Що змінює `grid-auto-flow: column`?"),
        [
          L("It reverses the order", "Перевертає порядок"),
          L("All items are in one column", "Усі елементи в одній колонці"),
          L("Columns become rows", "Колонки стають рядками"),
          L("Items fill columns first", "Елементи спершу заповнюють колонки"),
        ],
        "d",
      ),
      q(
        "fit",
        L("What is `fit-content(200px)` as a column size?", "Що таке `fit-content(200px)` як розмір колонки?"),
        [
          L("At least 200px", "Щонайменше 200px"),
          L("By content, but at most 200px", "За вмістом, але щонайбільше 200px"),
          L("200px plus the content", "200px плюс вміст"),
          L("Exactly 200px", "Рівно 200px"),
        ],
        "b",
      ),
      q(
        "mincontent",
        L("What is `min-content` for a column of text?", "Що таке `min-content` для колонки з текстом?"),
        [
          L("100px", "100px"),
          L("The width of the longest word", "Ширина найдовшого слова"),
          L("The whole text on one line", "Увесь текст в одному рядку"),
          L("Zero", "Нуль"),
        ],
        "b",
      ),
      q(
        "template",
        L("In `grid-template: \"a b\" 50px / 1fr 2fr`, what is `1fr 2fr`?", "Що таке `1fr 2fr` у `grid-template: \"a b\" 50px / 1fr 2fr`?"),
        [
          L("The gaps", "Проміжки"),
          L("The row heights", "Висота рядків"),
          L("The area names", "Назви областей"),
          L("The column widths", "Ширина колонок"),
        ],
        "d",
      ),
    ]),
  ],
};
