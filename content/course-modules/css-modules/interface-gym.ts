import type { ModuleDef } from "../types";
import { check, cssPractice, L, q, quiz } from "./shared";

export const interfaceGymModule: ModuleDef = {
  slug: "interface-gym",
  title: L("Gym 4: more interface", "Тренажер 4: більше інтерфейсу"),
  slides: [
    cssPractice({
      slug: "ui-avatar-group",
      title: L("Practice: A group of avatars", "Практика: Група аватарів"),
      html: `<div class="team"><span class="ava">A</span><span class="ava">B</span><span class="ava">C</span><span class="ava more">+5</span></div>
`,
      starter: `.ava { background: plum; }
`,
      solution: `.team { display: flex; }
.ava {
  background: plum;
  box-sizing: border-box;
  width: 48px;
  height: 48px;
  border: 3px solid white;
  border-radius: 50%;
  display: grid;
  place-items: center;
  position: relative;
}
.ava + .ava { margin-left: -12px; }
.ava:hover { z-index: 1; }
.more { background: dimgray; color: white; }
`,
      checks: [
        check("round", L("48px circles with a 3px white ring", "Кола 48px із білим кільцем 3px"), "width(.ava) = 48", "height(.ava) = 48", ".ava { border-top-width: 3px; border-top-color: white; border-top-left-radius: ~50%|(2[4-9]|[3-9]\\d)px }"),
        check("overlap", L("Each one covers 12px of the previous", "Кожен накриває 12px попереднього"), "right(.ava:nth-child(1)) - left(.ava:nth-child(2)) = 12", "rows(.ava) = 1"),
        check("hover", L("On hover it's above the others", "Під час наведення — над іншими"), ".ava:hover { z-index: >=1; position: !static }"),
        check("more", L("\"+5\" is white on `dimgray`", "«+5» — біле на `dimgray`"), ".more { background-color: dimgray; color: white }"),
      ],
    }),
    cssPractice({
      slug: "ui-stepper",
      title: L("Practice: Order steps", "Практика: Кроки замовлення"),
      html: `<ol class="steps"><li class="done">Cart</li><li class="done">Delivery</li><li class="current">Payment</li><li>Done</li></ol>
`,
      starter: `.steps { list-style: none; padding: 0; counter-reset: s; }
`,
      solution: `.steps { list-style: none; padding: 0; counter-reset: s; display: flex; }
.steps li { flex: 1; position: relative; text-align: center; counter-increment: s; }
.steps li::before {
  content: counter(s);
  display: block;
  width: 32px;
  height: 32px;
  line-height: 32px;
  margin: 0 auto 8px;
  border-radius: 50%;
  background: lightgray;
  position: relative;
  z-index: 1;
}
.steps li + li::after {
  content: "";
  position: absolute;
  top: 15px;
  right: 50%;
  width: 100%;
  height: 2px;
  background: lightgray;
}
.steps .done::before { background: seagreen; color: white; }
.steps .current::before { background: white; outline: 3px solid seagreen; }
`,
      checks: [
        check("row", L("Four equal steps in a row", "Чотири рівні кроки в ряд"), "rows(.steps li) = 1", "width(.steps li:nth-child(1)) = width(.steps li:nth-child(4))"),
        check("num", L("Numbered 32px circles (a counter)", "Пронумеровані кола 32px (лічильник)"), ".steps li::before { content: ~counter; width: 32px; height: 32px; border-top-left-radius: ~50%|(1[6-9]|[2-9]\\d)px }"),
        check("states", L("Done: white on `seagreen`; the rest are `lightgray`", "Виконані: біле на `seagreen`; решта `lightgray`"), ".done::before { background-color: seagreen; color: white }", ".steps li:last-child::before { background-color: lightgray }"),
        check("current", L("The current one has a `seagreen` outline", "Поточний має контур `seagreen`"), ".current::before { outline-style: solid; outline-color: seagreen }"),
        check("line", L("A 2px line joins the steps, but there's none before the first", "Лінія 2px з'єднує кроки, але перед першим її немає"), ".steps li:nth-child(2)::after { height: 2px; position: absolute; content: \"\" }", ".steps li:first-child::after { content: none }"),
      ],
    }),
    cssPractice({
      slug: "ui-segmented",
      title: L("Practice: A segmented switch", "Практика: Сегментований перемикач"),
      html: `<div class="seg"><label><input type="radio" name="p">Day</label><label><input type="radio" name="p" checked>Week</label><label><input type="radio" name="p">Month</label></div>
`,
      solution: `.seg { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 4px; background: gainsboro; border-radius: 12px; }
.seg input { position: absolute; opacity: 0; }
.seg label { padding: 8px 20px; border-radius: 8px; text-align: center; cursor: pointer; }
.seg label:has(:checked) { background: white; box-shadow: 0 1px 4px rgb(0 0 0 / 25%); }
.seg label:has(:focus-visible) { outline: 2px solid teal; }
`,
      checks: [
        check("pill", L("A `gainsboro` pill: 4px padding, 12px corners, only as wide as needed", "«Пігулка» `gainsboro`: padding 4px, кути 12px, завширшки лише скільки треба"), ".seg { background-color: gainsboro; padding-top: 4px; border-top-left-radius: 12px }", "width(.seg) < 500"),
        check("equal", L("Three **equal** options in a row", "Три **рівні** варіанти в ряд"), "rows(.seg label) = 1", "width(.seg label:nth-child(1)) = width(.seg label:nth-child(3))"),
        check("chosen", L("The chosen one is white with a shadow", "Обраний — білий із тінню"), ".seg label:nth-child(2) { background-color: white; box-shadow: !none }", ".seg label:nth-child(1) { background-color: transparent }"),
        check("hidden", L("The dots aren't visible, but the keyboard works", "Крапок не видно, але клавіатура працює"), ".seg input { opacity: 0; display: !none; visibility: visible }"),
        check("focus", L("Focus is visible", "Фокус видно"), "css /:focus-(visible|within)/"),
      ],
    }),
    cssPractice({
      slug: "ui-search-bar",
      title: L("Practice: A search bar", "Практика: Рядок пошуку"),
      html: `<div class="bar empty"><span>🔍</span><input placeholder="Search"><button>×</button></div>
<br>
<div class="bar full"><span>🔍</span><input placeholder="Search" value="tent"><button>×</button></div>
`,
      starter: `.bar { display: flex; align-items: center; gap: 8px; width: 320px; box-sizing: border-box; }
`,
      solution: `.bar {
  display: flex; align-items: center; gap: 8px; width: 320px; box-sizing: border-box;
  padding: 8px 16px;
  border: 2px solid silver;
  border-radius: 999px;
}
.bar input { flex: 1; min-width: 0; border: 0; outline: 0; font: inherit; }
.bar:focus-within { border-color: teal; box-shadow: 0 0 0 3px lightcyan; }
.bar button { border: 0; background: none; }
.bar input:placeholder-shown + button { visibility: hidden; }
`,
      checks: [
        check("look", L("The bar: a pill with a 2px `silver` border; the field itself has no border", "Рядок: «пігулка» з рамкою 2px `silver`; саме поле без рамки"), ".bar { border-top-width: 2px; border-top-color: silver; border-top-left-radius: >=16px }", ".bar input { border-top-width: 0 }"),
        check("fill", L("The field takes all the free space", "Поле займає все вільне місце"), "width(.full input) > 180"),
        check("focus", L("When the field is in focus, the **bar** has a `teal` border", "Коли поле у фокусі, рамка **рядка** `teal`"), ".bar input:focus { outline-style: none }", ".bar:focus-within { border-top-color: teal }"),
        check("clear", L("Empty field: the button isn't visible; filled in: it is", "Порожнє поле: кнопки не видно; заповнене: видно"), "css /:placeholder-shown/", ".full button { visibility: visible; display: !none }", "css /visibility:\\s*hidden|display:\\s*none|opacity:\\s*0/"),
      ],
    }),
    cssPractice({
      slug: "ui-responsive-table",
      title: L("Practice: A table that becomes cards", "Практика: Таблиця, що стає картками"),
      html: `<table>
  <thead><tr><th>Name</th><th>City</th><th>Orders</th></tr></thead>
  <tbody>
    <tr><td data-label="Name">Olena</td><td data-label="City">Kyiv</td><td data-label="Orders">12</td></tr>
    <tr><td data-label="Name">Ivan</td><td data-label="City">Lviv</td><td data-label="Orders">7</td></tr>
  </tbody>
</table>
`,
      starter: `table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 8px; }
`,
      solution: `table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 8px; }
@media (max-width: 600px) {
  thead { display: none; }
  table, tbody { display: block; }
  tbody tr { display: block; border: 1px solid silver; border-radius: 8px; margin-bottom: 12px; }
  td { display: flex; justify-content: space-between; }
  td::before { content: attr(data-label); font-weight: bold; }
}
`,
      checks: [
        check("wide", L("Wide: an ordinary table", "Широко: звичайна таблиця"), "thead { display: table-header-group }", "rows(tbody tr:first-child td) = 1", "td::before { content: none }"),
        check("head", L("Narrow: there's no header", "Вузько: заголовка немає"), "@400 thead { display: none }"),
        check("cards", L("Narrow: each row is a card with a border, cells one under another", "Вузько: кожен рядок — картка з рамкою, клітинки одна під одною"), "@400 tbody tr { border-top-style: solid; border-top-width: 1px }", "@400 rows(tbody tr:first-child td) = 3"),
        check("label", L("Narrow: the bold column name is on the left", "Вузько: жирна назва колонки ліворуч"), "@400 td:first-child::before { content: \"Name\"; font-weight: 700 }"),
        check("space", L("Narrow: 12px between the cards", "Вузько: між картками 12px"), "@400 top(tbody tr:nth-child(2)) - bottom(tbody tr:nth-child(1)) = 12"),
      ],
    }),
    cssPractice({
      slug: "ui-kanban",
      title: L("Practice: A Kanban board", "Практика: Дошка канбан"),
      html: `<div class="board">
  <section class="col"><h4>To do</h4><article class="task high">Fix the login</article><article class="task">Write the docs</article></section>
  <section class="col"><h4>In progress</h4><article class="task">New dashboard</article></section>
  <section class="col"><h4>Done</h4><article class="task low">Update icons</article></section>
</div>
`,
      starter: `* { box-sizing: border-box; }
h4 { margin: 0; }
`,
      solution: `* { box-sizing: border-box; }
h4 { margin: 0; }
.board { display: flex; align-items: flex-start; gap: 16px; overflow-x: auto; }
.col { flex: 0 0 260px; background: whitesmoke; border-radius: 12px; padding: 12px; display: grid; gap: 8px; }
.task { --c: steelblue; background: white; border-radius: 8px; padding: 12px; border-left: 4px solid var(--c); }
.high { --c: crimson; }
.low { --c: seagreen; }
`,
      checks: [
        check("cols", L("Three columns of 260px, 16px apart", "Три колонки по 260px, проміжок 16px"), "width(.col:nth-child(1)) = 260", "width(.col:nth-child(3)) = 260", "left(.col:nth-child(2)) - right(.col:nth-child(1)) = 16"),
        check("height", L("A column is as tall as its tasks", "Колонка заввишки як її задачі"), "height(.col:nth-child(2)) < height(.col:nth-child(1))"),
        check("scroll", L("400px: the board scrolls, the page doesn't", "400px: прокручується дошка, а не сторінка"), "@400 sw(html) <= 400", "@400 sw(.board) > cw(.board)", "@400 width(.col) = 260"),
        check("tasks", L("Tasks: white, 12px padding, 8px apart", "Задачі: білі, padding 12px, проміжок 8px"), ".task { background-color: white; padding-top: 12px }", "top(.col:nth-child(1) .task:nth-of-type(2)) - bottom(.col:nth-child(1) .task:nth-of-type(1)) = 8"),
        check("priority", L("The left border: `steelblue`, high `crimson`, low `seagreen`", "Ліва рамка: `steelblue`, high `crimson`, low `seagreen`"), ".task:not(.high):not(.low) { border-left-color: steelblue; border-left-width: 4px; border-left-style: solid }", ".high { border-left-color: crimson }", ".low { border-left-color: seagreen }"),
      ],
    }),
    cssPractice({
      slug: "ui-drop-zone",
      title: L("Practice: A file upload area", "Практика: Зона завантаження файлів"),
      html: `<label class="drop"><input type="file"><b>Drop files here</b><small>or click to choose</small></label>
<label class="drop over"><input type="file"><b>Let go!</b><small>a file is above the area</small></label>
`,
      starter: `.drop { margin-bottom: 16px; }
`,
      solution: `.drop {
  margin-bottom: 16px;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 4px;
  min-height: 160px;
  border: 2px dashed gray;
  border-radius: 16px;
  cursor: pointer;
}
.drop input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.drop:hover, .drop.over { border-color: teal; background: azure; }
.drop:focus-within { outline: 3px solid teal; outline-offset: 2px; }
`,
      checks: [
        check("area", L("The area: full width, at least 160px tall, a 2px dashed `gray` border, 16px corners", "Зона: уся ширина, заввишки від 160px, рамка 2px dashed `gray`, кути 16px"), "width(.drop) = width(body)", "height(.drop) >= 160", ".drop:not(.over) { border-top-style: dashed; border-top-width: 2px; border-top-color: gray; border-top-left-radius: 16px }"),
        check("center", L("The text is centered both ways, in two lines", "Текст по центру в обох напрямках, у два рядки"), "cx(.drop b) = cx(.drop)", "top(.drop b) - top(.drop) = bottom(.drop) - bottom(.drop small)", "bottom(.drop b) <= top(.drop small)"),
        check("over", L("A file above (`.over`) and hover: `teal` on `azure`", "Файл над зоною (`.over`) і наведення: `teal` на `azure`"), ".over { border-top-color: teal; background-color: azure }", ".drop:not(.over):hover { border-top-color: teal }"),
        check("input", L("The field isn't visible, but gets the focus, which can be seen", "Поля не видно, але воно отримує фокус, і це помітно"), ".drop input { opacity: 0; display: !none }", ".drop:focus-within { outline-style: solid }"),
      ],
    }),
    cssPractice({
      slug: "ui-notification-bell",
      title: L("Practice: A bell with a counter", "Практика: Дзвіночок із лічильником"),
      html: `<button class="bell" aria-label="3 notifications">🔔<span class="count">3</span></button>
<button class="bell" aria-label="No notifications">🔔<span class="count" data-zero>0</span></button>
`,
      starter: `.bell { width: 48px; height: 48px; font-size: 24px; border: 0; background: whitesmoke; border-radius: 50%; margin: 16px; }
`,
      solution: `.bell { width: 48px; height: 48px; font-size: 24px; border: 0; background: whitesmoke; border-radius: 50%; margin: 16px; position: relative; }
.count {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  box-sizing: border-box;
  padding: 0 5px;
  border-radius: 999px;
  background: crimson;
  color: white;
  font-size: 12px;
  line-height: 20px;
  animation: pulse 2s infinite;
}
.count[data-zero] { display: none; }
@keyframes pulse { 50% { transform: scale(1.15); } }
@media (prefers-reduced-motion: reduce) { .count { animation: none; } }
`,
      checks: [
        check("place", L("4px outside the top right corner", "На 4px за правим верхнім кутом"), "right(.count) - right(.bell) = 4", "top(.bell) - top(.count) = 4"),
        check("look", L("White on `crimson`, 12px, 20px tall, a pill", "Біле на `crimson`, 12px, заввишки 20px, «пігулка»"), ".count { background-color: crimson; color: white; font-size: 12px; border-top-left-radius: >=10px }", "height(.count) = 20"),
        check("zero", L("Zero is hidden", "Нуль сховано"), "[data-zero] { display: none }"),
        check("pulse", L("It pulses forever, but not with \"reduce motion\"", "Пульсує нескінченно, але не за «зменшити рух»"), ".count:not([data-zero]) { animation-iteration-count: infinite; animation-name: !none }", "@reduce .count:not([data-zero]) { animation-name: none }"),
      ],
    }),
    cssPractice({
      slug: "ui-image-card",
      title: L("Practice: A card with a caption on hover", "Практика: Картка з підписом під час наведення"),
      html: `<a class="card" href="#"><div class="pic"></div><div class="cap">Carpathians</div></a>
`,
      starter: `.card { width: 300px; height: 200px; }
.pic { background: linear-gradient(45deg, seagreen, skyblue); }
.cap { background: rgb(0 0 0 / 70%); color: white; padding: 12px; }
`,
      solution: `.card { width: 300px; height: 200px; display: block; position: relative; overflow: hidden; border-radius: 12px; }
.pic { background: linear-gradient(45deg, seagreen, skyblue); height: 100%; transition: transform 300ms; }
.cap { background: rgb(0 0 0 / 70%); color: white; padding: 12px; position: absolute; left: 0; right: 0; bottom: 0; transform: translateY(100%); transition: transform 300ms; }
.card:hover .pic, .card:focus-visible .pic { transform: scale(1.1); }
.card:hover .cap, .card:focus-visible .cap { transform: none; }
`,
      checks: [
        check("frame", L("The frame: 300×200px, the extra is cut off", "Рамка: 300×200px, зайве обрізається"), "width(.card) = 300", "height(.card) = 200", ".card { overflow-x: ~hidden|clip }"),
        check("pic", L("The picture fills the frame", "Картинка заповнює рамку"), "width(.pic) = 300", "height(.pic) = 200"),
        check("hidden", L("The caption is below the frame at first", "Підпис спершу під рамкою"), "top(.cap) >= bottom(.card)"),
        check("zoom", L("On hover the picture is 10% larger", "Під час наведення картинка на 10% більша"), "width(.card:hover .pic) = 330"),
        check("slide", L("…and the caption is at the bottom inside the frame", "…а підпис унизу всередині рамки"), "bottom(.card:hover .cap) = bottom(.card)"),
        check("keys", L("The same with keyboard focus", "Те саме з фокусом клавіатури"), "bottom(.card:focus-visible .cap) = bottom(.card)"),
        check("smooth", L("Smoothly", "Плавно"), ".pic { transition-duration: >=0.1s }", ".cap { transition-duration: >=0.1s }"),
      ],
    }),
    cssPractice({
      slug: "ui-comments",
      title: L("Practice: A comment thread", "Практика: Гілка коментарів"),
      html: `<ul class="thread"><li><p>First comment</p>
  <ul><li><p>A reply</p>
    <ul><li><p class="deep">A reply to a reply: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</p></li></ul>
  </li></ul>
</li><li><p>Second comment</p></li></ul>
`,
      solution: `.thread, .thread ul { list-style: none; margin: 0; padding: 0; }
.thread ul { margin-left: 8px; padding-left: 14px; border-left: 2px solid silver; }
.thread p { margin: 0 0 12px; padding: 12px; background: whitesmoke; border-radius: 12px; overflow-wrap: anywhere; }
`,
      checks: [
        check("list", L("No bullets; the first level has no indent", "Без маркерів; перший рівень без відступу"), ".thread { list-style-type: none }", "left(.thread > li > p) = left(.thread)"),
        check("shift", L("Each level is 24px to the right of the previous", "Кожен рівень на 24px правіше за попередній"), "left(.thread ul p) - left(.thread > li > p) = 24", "left(.deep) - left(.thread ul p) = 24"),
        check("line", L("A 2px solid `silver` line on the left of replies", "Лінія 2px solid `silver` ліворуч від відповідей"), ".thread ul { border-left-width: 2px; border-left-style: solid; border-left-color: silver }"),
        check("word", L("The long word wraps", "Довге слово переноситься"), "@400 sw(html) <= 400"),
        check("bubble", L("Comments: on `whitesmoke`, 12px corners, 12px apart", "Коментарі: на `whitesmoke`, кути 12px, проміжок 12px"), ".thread p { background-color: whitesmoke; border-top-left-radius: 12px }", "top(.thread ul p) - bottom(.thread > li > p) = 12"),
      ],
    }),
    cssPractice({
      slug: "ui-footer",
      title: L("Practice: A site footer", "Практика: Підвал сайту"),
      html: `<footer class="foot">
  <div class="cols"><div>Shop</div><div>Help</div><div>Company</div><div>Contacts</div></div>
  <div class="bottom"><small>© 2026 Trail</small><div class="icons"><a href="#">F</a><a href="#">I</a><a href="#">Y</a></div></div>
</footer>
`,
      starter: `body { margin: 0; }
* { box-sizing: border-box; }
`,
      solution: `body { margin: 0; }
* { box-sizing: border-box; }
.foot { background: #222222; color: white; padding: 32px; }
.foot a { color: inherit; }
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 24px; }
.bottom { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; margin-top: 32px; padding-top: 16px; border-top: 1px solid dimgray; }
.icons { display: flex; gap: 12px; }
`,
      checks: [
        check("look", L("White on `#222222`, 32px padding; links are white as well", "Біле на `#222222`, padding 32px; посилання теж білі"), ".foot { background-color: #222222; color: white; padding-top: 32px; padding-left: 32px }", ".foot a { color: white }"),
        check("cols", L("Columns from 150px: four at 800px, two at 450px, one at 300px", "Колонки від 150px: чотири за 800px, дві за 450px, одна за 300px"), "cols(.cols > *) = 4", "@450 cols(.cols > *) = 2", "@300 cols(.cols > *) = 1"),
        check("bottom", L("The copyright is on the left, the icons on the right, 12px apart", "Копірайт ліворуч, іконки праворуч, проміжок 12px"), "left(.bottom small) = left(.cols)", "right(.icons) = right(.cols)", "cy(.bottom small) = cy(.icons)", "left(.icons a:nth-child(2)) - right(.icons a:nth-child(1)) = 12"),
        check("line", L("A 1px `dimgray` line above, 32px below the columns", "Над ними лінія 1px `dimgray`, за 32px під колонками"), ".bottom { border-top-width: 1px; border-top-style: solid; border-top-color: dimgray }", "top(.bottom) - bottom(.cols) = 32"),
        check("nomedia", L("Without media queries", "Без медіазапитів"), "css !/@media/"),
      ],
    }),
    cssPractice({
      slug: "ui-ticket",
      title: L("Practice: A train ticket", "Практика: Квиток на потяг"),
      html: `<div class="ticket"><div class="main">Kyiv → Lviv</div><div class="stub">Seat 14</div></div>
`,
      starter: `body { background: lightblue; padding: 24px; }
`,
      solution: `body { background: lightblue; padding: 24px; }
.ticket { display: flex; width: 400px; height: 140px; background: white; border-radius: 16px; position: relative; }
.main { flex: 1; padding: 24px; }
.stub { width: 120px; padding: 24px; box-sizing: border-box; border-left: 2px dashed gray; position: relative; }
.stub::before, .stub::after {
  content: "";
  position: absolute;
  left: -13px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: lightblue;
}
.stub::before { top: -12px; }
.stub::after { bottom: -12px; }
`,
      checks: [
        check("size", L("The ticket: 400×140px, white, 16px corners", "Квиток: 400×140px, білий, кути 16px"), "width(.ticket) = 400", "height(.ticket) = 140", ".ticket { background-color: white; border-top-left-radius: 16px }"),
        check("stub", L("The stub: 120px on the right, a 2px dashed `gray` line on its left", "Корінець: 120px праворуч, зліва лінія 2px dashed `gray`"), "width(.stub) = 120", "right(.stub) = right(.ticket)", ".stub { border-left-width: 2px; border-left-style: dashed; border-left-color: gray }"),
        check("bites", L("Two 24px circles of the background's color", "Два кола 24px кольору тла"), ".stub::before { width: 24px; height: 24px; background-color: lightblue; position: absolute; top: -12px }", ".stub::after { width: 24px; height: 24px; background-color: lightblue; position: absolute; bottom: -12px }"),
      ],
    }),
    quiz("ui-quiz", L("Quiz: Interface decisions", "Квіз: Рішення для інтерфейсу"), [
      q(
        "1",
        L("A dropdown is cut off by a card with `overflow: hidden`. What's the cleanest fix?", "Випадне меню обрізає картка з `overflow: hidden`. Як виправити найчистіше?"),
        [
          L("`position: relative` on the card", "`position: relative` у картки"),
          L("`z-index: 9999` on the menu", "`z-index: 9999` у меню"),
          L("`!important` on `overflow`", "`!important` в `overflow`"),
          L("Show the menu with `popover`", "Показати меню через `popover`"),
        ],
        "d",
        L("Show the menu in the top layer with `popover`", "Показати меню у верхньому шарі через `popover`"),
      ),
      q(
        "2",
        L("How do you hide a radio button but keep the keyboard working?", "Як сховати перемикач, щоб працювала клавіатура?"),
        [
          L("`position: absolute; opacity: 0`", "`position: absolute; opacity: 0`"),
          L("Delete the `input`", "Видалити `input`"),
          L("`display: none`", "`display: none`"),
          L("`visibility: hidden`", "`visibility: hidden`"),
        ],
        "a",
      ),
      q(
        "3",
        L("A table has 12 columns. What do you do on a phone?", "У таблиці 12 колонок. Що робите на телефоні?"),
        [
          L("`overflow: hidden` on `body`", "`overflow: hidden` на `body`"),
          L("Turn the rows into cards", "Перетворюю рядки на картки"),
          L("Make the font 6px", "Роблю шрифт 6px"),
          L("Let it scroll in its own block", "Даю прокручуватися у власному блоці"),
        ],
        ["b", "d"],
      ),
      q(
        "4",
        L("A picture zooms on hover and sticks out of its card. What's missing?", "Картинка збільшується під час наведення й вилазить із картки. Чого бракує?"),
        [
          L("`overflow: hidden` on the card", "`overflow: hidden` у картки"),
          L("`max-width` on the picture", "`max-width` у картинки"),
          L("`z-index` on the picture", "`z-index` у картинки"),
          L("`position: fixed`", "`position: fixed`"),
        ],
        "a",
      ),
      q(
        "5",
        L("What should be visible while the data is loading?", "Що має бути видно, поки вантажаться дані?"),
        [
          L("A skeleton of the content", "Скелетон майбутнього вмісту"),
          L("An error", "Помилка"),
          L("An empty page", "Порожня сторінка"),
          L("The previous user's data", "Дані попереднього користувача"),
        ],
        "a",
        L("A skeleton of the future content's size", "Скелетон розміром із майбутній вміст"),
      ),
      q(
        "6",
        L("Why do tooltips on hover alone fit badly?", "Чому підказки лише за наведенням — погана ідея?"),
        [
          L("They're slow", "Вони повільні"),
          L("They need JavaScript", "Вони потребують JavaScript"),
          L("Phones have no hover", "На телефонах немає hover"),
          L("They can't be colored", "Їх не пофарбувати"),
        ],
        "c",
        L("They don't work on phones and from the keyboard", "Не працюють на телефонах і з клавіатури"),
      ),
    ]),
  ],
};
