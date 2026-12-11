import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const flexboxModule: ModuleDef = {
  slug: "flexbox",
  title: L("Flexbox", "Flexbox"),
  slides: [
    lecture("flex-basics", L("Flexbox: rows and columns", "Flexbox: рядки та стовпці")),
    lecture("flex-sizing", L("Growing, shrinking and wrapping", "Ріст, стискання та перенесення")),
    cssPractice({
      slug: "flex-center",
      title: L("Practice: Dead center", "Практика: Точно по центру"),
      html: `<div class="stage">
  <div class="card">
    <span class="icon">🎉</span>
    <strong>Done!</strong>
    <small>Your order is on its way</small>
  </div>
</div>
`,
      starter: `.stage { height: 300px; background: lavender; }
.card { width: 220px; height: 160px; background: white; }
`,
      solution: `.stage {
  height: 300px; background: lavender;
  display: flex;
  justify-content: center;
  align-items: center;
}
.card {
  width: 220px; height: 160px; background: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
}
`,
      checks: [
        check("stage", L("The card is in the exact center of the stage", "Картка точно по центру сцени"), "cx(.card) = cx(.stage)", "cy(.card) = cy(.stage)"),
        check("column", L("The card's content goes in a column", "Вміст картки йде стовпчиком"), ".card { display: flex; flex-direction: column }", "rows(.card > *) = 3"),
        check("inner", L("…and is centered in the card both ways", "…і стоїть по центру картки в обох напрямках"), "cx(.card strong) = cx(.card)", "top(.icon) - top(.card) = bottom(.card) - bottom(.card small)"),
        check("gap", L("8px between the lines", "Між рядками 8px"), "top(.card strong) - bottom(.icon) = 8"),
      ],
    }),
    cssPractice({
      slug: "flex-navbar",
      title: L("Practice: A navigation bar", "Практика: Панель навігації"),
      html: `<header class="bar">
  <strong class="logo">Trail</strong>
  <nav class="links"><a href="#">Routes</a><a href="#">Gear</a><a href="#">Blog</a></nav>
  <div class="actions"><button>Log in</button><button>Sign up</button></div>
</header>
`,
      starter: `.bar { background: honeydew; padding: 12px 24px; }
.logo { font-size: 28px; }
`,
      solution: `.bar {
  background: honeydew; padding: 12px 24px;
  display: flex;
  align-items: center;
  gap: 24px;
}
.logo { font-size: 28px; }
.links {
  display: flex;
  gap: 16px;
}
.actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}
`,
      checks: [
        check("row", L("Everything is in one row and vertically centered", "Усе в одному ряду й вирівняно по вертикалі"), "cy(.logo) = cy(.links)", "cy(.links) = cy(.actions)"),
        check("gap", L("24px between the logo and the links", "Між логотипом і посиланнями 24px"), "left(.links) - right(.logo) = 24"),
        check("links", L("16px between the links", "Між посиланнями 16px"), "left(.links a:nth-child(2)) - right(.links a:nth-child(1)) = 16"),
        check("end", L("The buttons are at the right edge (24px padding)", "Кнопки біля правого краю (padding 24px)"), "right(.bar) - right(.actions) = 24"),
        check("buttons", L("8px between the buttons", "Між кнопками 8px"), "left(.actions button:last-child) - right(.actions button:first-child) = 8"),
      ],
    }),
    cssPractice({
      slug: "flex-shares",
      title: L("Practice: Sharing space", "Практика: Розподіл місця"),
      html: `<div class="row equal"><div>A</div><div>A much longer text here</div><div>B</div></div>
<div class="row fixed"><aside>Side</aside><main>Main</main></div>
<div class="row ratio"><div class="one">1</div><div class="three">3</div></div>
`,
      starter: `.row { margin-bottom: 16px; background: whitesmoke; }
.row > * { outline: 1px solid teal; }
`,
      solution: `.row { margin-bottom: 16px; background: whitesmoke; display: flex; }
.row > * { outline: 1px solid teal; }
.equal > * { flex: 1; }
.fixed aside { flex: 0 0 200px; }
.fixed main { flex: 1; }
.one { flex: 1; }
.three { flex: 3; }
`,
      checks: [
        check("equal", L("`.equal`: three equal columns in one row", "`.equal`: три рівні колонки в одному ряду"), "rows(.equal > *) = 1", "width(.equal > :nth-child(1)) = width(.equal > :nth-child(2))", "width(.equal > :nth-child(1)) * 3 = width(.equal)"),
        check("fixed", L("`.fixed`: the side is 200px at any screen size", "`.fixed`: бічна колонка 200px на будь-якому екрані"), "width(aside) = 200", "@300 width(aside) = 200"),
        check("rest", L("`.fixed`: the main column takes the rest", "`.fixed`: головна колонка займає решту"), "width(main) = width(.fixed) - 200"),
        check("ratio", L("`.ratio`: the widths are exactly 1:3", "`.ratio`: ширини рівно 1:3"), "width(.one) * 3 = width(.three)", "rows(.ratio > *) = 1"),
      ],
    }),
    cssPractice({
      slug: "flex-ellipsis",
      title: L("Practice: The min-width trap", "Практика: Пастка min-width"),
      html: `<div class="msg">
  <div class="ava"></div>
  <div class="body">
    <strong>Iryna</strong>
    <p class="text">Hi! Did you see the new layout that we have been working on since last Monday? It is almost ready.</p>
  </div>
  <time>12:40</time>
</div>
`,
      starter: `.msg { display: flex; gap: 12px; align-items: center; width: 320px; background: aliceblue; }
.ava { width: 48px; height: 48px; border-radius: 50%; background: coral; }
.text { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
`,
      solution: `.msg { display: flex; gap: 12px; align-items: center; width: 320px; background: aliceblue; }
.ava { width: 48px; height: 48px; border-radius: 50%; background: coral; flex: none; }
.body { flex: 1; min-width: 0; }
.text { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
`,
      checks: [
        check("fit", L("Everything fits in 320px", "Усе вміщається у 320px"), "right(time) <= right(.msg)", "sw(.msg) <= 320"),
        check("ava", L("The avatar is still 48×48", "Аватар досі 48×48"), "width(.ava) = 48", "height(.ava) = 48"),
        check("cut", L("The text is cut off on one line", "Текст обрізано в одному рядку"), "sw(.text) > cw(.text)"),
        check("end", L("The time is at the right edge", "Час біля правого краю"), "right(time) = right(.msg)"),
      ],
    }),
    cssPractice({
      slug: "flex-wrap-cards",
      title: L("Practice: Cards that wrap", "Практика: Картки з перенесенням"),
      html: `<div class="cards">
  <article><h3>Basic</h3><p>One project.</p><button>Buy</button></article>
  <article><h3>Team</h3><p>Ten projects, shared folders, chat with support and a monthly report for the manager.</p><button>Buy</button></article>
  <article><h3>Pro</h3><p>Everything.</p><button>Buy</button></article>
</div>
`,
      starter: `article { border: 1px solid silver; padding: 16px; box-sizing: border-box; }
`,
      solution: `.cards { display: flex; flex-wrap: wrap; gap: 16px; }
article {
  border: 1px solid silver; padding: 16px; box-sizing: border-box;
  flex: 1 1 200px;
  display: flex;
  flex-direction: column;
}
article button { margin-top: auto; }
`,
      checks: [
        check("three", L("800px: three cards in a row, 16px apart", "800px: три картки в ряд, проміжок 16px"), "rows(article) = 1", "left(article:nth-child(2)) - right(article:nth-child(1)) = 16"),
        check("one", L("400px: one card per row, full width", "400px: по одній картці в ряд, на всю ширину"), "@400 rows(article) = 3", "@400 width(article) = width(.cards)"),
        check("equal", L("Cards in a row are of equal height", "Картки в ряду однакової висоти"), "height(article:nth-child(1)) = height(article:nth-child(2))"),
        check("button", L("All buttons are on one level at the bottom", "Усі кнопки внизу на одному рівні"), "rows(button) = 1", "bottom(article) - bottom(article button) = 17"),
        check("nomedia", L("Without media queries", "Без медіазапитів"), "css !/@media/"),
      ],
    }),
    cssPractice({
      slug: "sticky-footer",
      title: L("Practice: A footer at the bottom", "Практика: Підвал унизу"),
      html: `<div class="page">
  <header>Header</header>
  <main>Very little content</main>
  <footer>Footer</footer>
</div>
`,
      starter: `body { margin: 0; }
header, footer { background: teal; color: white; padding: 16px; }
`,
      solution: `body { margin: 0; }
header, footer { background: teal; color: white; padding: 16px; }
.page {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}
main { flex: 1; }
`,
      checks: [
        check("tall", L("`.page` is at least as tall as the window", "`.page` заввишки щонайменше як вікно"), "height(.page) = vh"),
        check("bottom", L("The footer is at the very bottom", "Підвал у самому низу"), "bottom(footer) = vh"),
        check("main", L("`main` takes all the free space", "`main` займає все вільне місце"), "top(footer) = bottom(main)", "height(main) > 500"),
        check("grow", L("The page can still grow (`min-height`, not `height`)", "Сторінка може рости (`min-height`, а не `height`)"), "css /min-height/", "css !/[^-]height:\\s*100/"),
      ],
    }),
    quiz("flexbox-quiz", L("Quiz: Flexbox", "Квіз: Flexbox"), [
      q(
        "axis",
        L("The container has `flex-direction: column`. What centers items horizontally?", "У контейнера `flex-direction: column`. Що центрує елементи по горизонталі?"),
        [
          L("`justify-content: center`", "`justify-content: center`"),
          L("`justify-items: center`", "`justify-items: center`"),
          L("`align-items: center`", "`align-items: center`"),
          L("`text-align: center`", "`text-align: center`"),
        ],
        "c",
      ),
      q(
        "grow",
        L("The container is 500px. Item A: `flex: 1 1 100px`, item B: `flex: 3 1 100px`. How wide is B?", "Контейнер 500px. Елемент A: `flex: 1 1 100px`, елемент B: `flex: 3 1 100px`. Яка ширина B?"),
        [
          L("325px", "325px"),
          L("400px", "400px"),
          L("375px", "375px"),
          L("300px", "300px"),
        ],
        "a",
      ),
      q(
        "flex1",
        L("What does `flex: 1` mean?", "Що означає `flex: 1`?"),
        [
          L("`flex: 1 1 0%`", "`flex: 1 1 0%`"),
          L("`flex: 1 1 auto`", "`flex: 1 1 auto`"),
          L("`flex: 1 0 auto`", "`flex: 1 0 auto`"),
          L("`flex: 0 1 100%`", "`flex: 0 1 100%`"),
        ],
        "a",
      ),
      q(
        "minwidth",
        L("A long word in a flex item breaks the layout. What's the fix?", "Довге слово у flex-елементі ламає сторінку. Як виправити?"),
        [
          L("`max-width: 100%` on the container", "`max-width: 100%` у контейнера"),
          L("`flex-grow: 0` on the item", "`flex-grow: 0` в елемента"),
          L("`min-width: 0` on the item", "`min-width: 0` в елемента"),
          L("`gap: 0` on the container", "`gap: 0` у контейнера"),
        ],
        "c",
      ),
      q(
        "last",
        L("How do you push only the last item of a row to the right edge?", "Як відсунути до правого краю лише останній елемент ряду?"),
        [
          L("`float: right` on it", "`float: right` на ньому"),
          L("`justify-self: end` on it", "`justify-self: end` на ньому"),
          L("`align-self: end` on it", "`align-self: end` на ньому"),
          L("`margin-left: auto` on it", "`margin-left: auto` на ньому"),
        ],
        "d",
      ),
      q(
        "stretch",
        L("Why are flex items in a row equally tall by default?", "Чому flex-елементи ряду типово однакової висоти?"),
        [
          L("`justify-content` is `stretch`", "`justify-content` дорівнює `stretch`"),
          L("`align-items` is `stretch`", "`align-items` дорівнює `stretch`"),
          L("The browser copies the tallest one", "Браузер копіює найвищий"),
          L("`flex-grow` is 1", "`flex-grow` дорівнює 1"),
        ],
        "b",
      ),
      q(
        "order",
        L("What doesn't `order` change?", "Чого не змінює `order`?"),
        [
          L("The order of Tab and screen readers", "Порядку для Tab та екранних читачів"),
          L("The position in the row", "Місця в ряду"),
          L("The visual order", "Видимого порядку"),
          L("The position in the column", "Місця у стовпці"),
        ],
        "a",
      ),
      q(
        "nowrap",
        L("Five items of 300px are in a 600px flex container. What happens by default?", "П'ять елементів по 300px у flex-контейнері 600px. Що станеться типово?"),
        [
          L("The extra ones disappear", "Зайві зникнуть"),
          L("They wrap to new rows", "Перейдуть на нові ряди"),
          L("They overflow the container", "Вилізуть за контейнер"),
          L("They shrink to fit one row", "Стиснуться в один ряд"),
        ],
        "d",
      ),
    ]),
  ],
};
