import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const frameworksCssModule: ModuleDef = {
  slug: "frameworks-css",
  title: L("Tailwind and Bootstrap", "Tailwind і Bootstrap"),
  slides: [
    lecture("tailwind-basics", L("Tailwind CSS", "Tailwind CSS")),
    lecture("bootstrap-basics", L("Bootstrap, for Power Pages too", "Bootstrap, зокрема для Power Pages")),
    cssPractice({
      slug: "tailwind-decode",
      title: L("Practice: Decode Tailwind: a card", "Практика: Розшифруйте Tailwind: картка"),
      html: `<div class="card"><div class="pic"></div><div class="name">Olena Koval</div></div>
`,
      starter: `* { box-sizing: border-box; }
.pic { width: 48px; height: 48px; flex: none; background: plum; }
/* 1 = 4px; max-w-sm = 384px; rounded-xl = 12px; text-xl = 20px */
`,
      solution: `* { box-sizing: border-box; }
.pic { width: 48px; height: 48px; flex: none; background: plum; }
/* 1 = 4px; max-w-sm = 384px; rounded-xl = 12px; text-xl = 20px */
.card {
  display: flex;
  align-items: center;
  gap: 16px;
  max-width: 384px;
  margin-inline: auto;
  padding: 24px;
  border-radius: 12px;
  border: 1px solid black;
}
.name { font-size: 20px; font-weight: bold; text-align: center; width: 100%; }
`,
      checks: [
        check("flex", L("`flex items-center gap-4`", "`flex items-center gap-4`"), ".card { display: flex; align-items: center; column-gap: 16px }"),
        check("size", L("`max-w-sm mx-auto p-6`", "`max-w-sm mx-auto p-6`"), "width(.card) = 384", "cx(.card) = cx(body)", ".card { padding-top: 24px; padding-left: 24px }"),
        check("border", L("`rounded-xl border border-black`", "`rounded-xl border border-black`"), ".card { border-top-left-radius: 12px; border-top-width: 1px; border-top-style: solid; border-top-color: black }"),
        check("name", L("`text-xl font-bold text-center w-full`", "`text-xl font-bold text-center w-full`"), ".name { font-size: 20px; font-weight: 700; text-align: center }", "right(.name) = right(.card) - 25"),
      ],
    }),
    cssPractice({
      slug: "tailwind-responsive",
      title: L("Practice: Decode Tailwind: conditions", "Практика: Розшифруйте Tailwind: умови"),
      html: `<div class="grid"><div class="item">1</div><div class="item">2</div><div class="item">3</div><div class="item">4</div></div>
<p class="more">More</p>
`,
      starter: `/* md = 768px, lg = 1024px */
`,
      solution: `/* md = 768px, lg = 1024px */
.grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
.item { padding: 16px; background: white; transition: transform 150ms; }
.item:hover { transform: translateY(-4px); }
.more { display: none; }
@media (min-width: 768px) {
  .grid { grid-template-columns: 1fr 1fr; }
  .more { display: block; }
}
@media (min-width: 1024px) {
  .grid { grid-template-columns: repeat(4, 1fr); }
}
@media (prefers-color-scheme: dark) {
  .item { background: black; }
}
`,
      checks: [
        check("cols", L("Columns: 1, 2 from 768px, 4 from 1024px", "Колонки: 1, від 768px 2, від 1024px 4"), "@767 cols(.item) = 1", "@768 cols(.item) = 2", "@1024 cols(.item) = 4"),
        check("gap", L("`gap-6` and `p-4`", "`gap-6` і `p-4`"), ".grid { column-gap: 24px; row-gap: 24px }", ".item { padding-top: 16px }"),
        check("dark", L("`bg-white dark:bg-black`", "`bg-white dark:bg-black`"), ".item { background-color: white }", "@dark .item { background-color: black }"),
        check("hover", L("`hover:-translate-y-1`, smoothly", "`hover:-translate-y-1`, плавно"), "top(.item:hover) = top(.item) - 4", ".item { transition-duration: >=0.1s }"),
        check("more", L("`hidden md:block`", "`hidden md:block`"), "@767 .more { display: none }", "@768 .more { display: block }"),
      ],
    }),
    cssPractice({
      slug: "bootstrap-grid",
      title: L("Practice: Your own Bootstrap grid", "Практика: Власна сітка Bootstrap"),
      html: `<div class="container"><div class="row">
  <div class="col-12 col-md-4"><div class="box a">4 of 12</div></div>
  <div class="col-12 col-md-8"><div class="box b">8 of 12</div></div>
</div></div>
`,
      starter: `* { box-sizing: border-box; }
body { margin: 0; }
.container { max-width: 720px; margin: 0 auto; padding: 0 12px; }
.box { background: lavender; padding: 16px; }
`,
      solution: `* { box-sizing: border-box; }
body { margin: 0; }
.container { max-width: 720px; margin: 0 auto; padding: 0 12px; }
.box { background: lavender; padding: 16px; }
.row { display: flex; flex-wrap: wrap; margin-inline: -12px; }
.row > * { padding-inline: 12px; flex: none; }
.col-12 { width: 100%; }
@media (min-width: 768px) {
  .col-md-4 { width: 33.333%; }
  .col-md-8 { width: 66.667%; }
}
`,
      checks: [
        check("row", L("The row is wider than its container's content by 12px on each side", "Ряд ширший за вміст контейнера на 12px з кожного боку"), "width(.row) = 720"),
        check("md", L("From 768px: 4/12 and 8/12 of the row, side by side", "Від 768px: 4/12 і 8/12 ряду, поруч"), "@768 top(.a) = top(.b)", "@768 width(.col-md-4) * 3 = width(.row)", "@768 width(.col-md-8) = width(.col-md-4) * 2"),
        check("gap", L("There are 24px between the boxes", "Між блоками 24px"), "left(.b) - right(.a) = 24"),
        check("phone", L("Below 768px: one under another", "До 768px: одне під одним"), "@767 bottom(.a) <= top(.b)", "@400 width(.a) = width(.b)"),
      ],
    }),
    cssPractice({
      slug: "bootstrap-theme",
      title: L("Practice: Retheme Bootstrap with variables", "Практика: Змініть тему Bootstrap через змінні"),
      html: `<button class="btn btn-primary">Submit</button> <button class="btn btn-danger">Delete</button> <button class="btn">Cancel</button>
`,
      starter: `/* bootstrap: don't change */
.btn { --bs-btn-bg: transparent; --bs-btn-color: black; --bs-btn-hover-bg: lightgray; background-color: var(--bs-btn-bg); color: var(--bs-btn-color); border: 0; padding: 8px 16px; }
.btn:hover { background-color: var(--bs-btn-hover-bg); }
.btn-primary { --bs-btn-bg: #0d6efd; --bs-btn-color: white; --bs-btn-hover-bg: #0b5ed7; }
.btn-danger { --bs-btn-bg: #dc3545; --bs-btn-color: white; --bs-btn-hover-bg: #bb2d3b; }

/* your theme */
`,
      solution: `/* bootstrap: don't change */
.btn { --bs-btn-bg: transparent; --bs-btn-color: black; --bs-btn-hover-bg: lightgray; background-color: var(--bs-btn-bg); color: var(--bs-btn-color); border: 0; padding: 8px 16px; }
.btn:hover { background-color: var(--bs-btn-hover-bg); }
.btn-primary { --bs-btn-bg: #0d6efd; --bs-btn-color: white; --bs-btn-hover-bg: #0b5ed7; }
.btn-danger { --bs-btn-bg: #dc3545; --bs-btn-color: white; --bs-btn-hover-bg: #bb2d3b; }

/* your theme */
.btn-primary { --bs-btn-bg: #742774; --bs-btn-hover-bg: #5a1e5a; }
.btn-danger { --bs-btn-bg: crimson; }
`,
      checks: [
        check("primary", L("Primary is `#742774`, on hover `#5a1e5a`", "Головна `#742774`, під час наведення `#5a1e5a`"), ".btn-primary { background-color: #742774; color: white }", ".btn-primary:hover { background-color: #5a1e5a }"),
        check("danger", L("Danger is `crimson`", "Небезпечна `crimson`"), ".btn-danger { background-color: crimson }"),
        check("plain", L("The plain one is unchanged", "Звичайна не змінилася"), ".btn:not(.btn-primary):not(.btn-danger):hover { background-color: lightgray }"),
        check("vars", L("Only variables are changed: no `background` and no `!important`", "Змінено лише змінні: без `background` і `!important`"), "css !/\\.btn-(primary|danger)(:hover)?\\s*\\{[^}]*(?<![\\w-])background/", "css !/!important/"),
      ],
    }),
    quiz("frameworks-quiz", L("Quiz: Tailwind and Bootstrap", "Квіз: Tailwind і Bootstrap"), [
      q(
        "p4",
        L("How much is `p-4` in Tailwind?", "Скільки це — `p-4` у Tailwind?"),
        [
          L("8px", "8px"),
          L("4px", "4px"),
          L("40px", "40px"),
          L("16px", "16px"),
        ],
        "d",
      ),
      q(
        "md",
        L("What does `md:flex` mean?", "Що означає `md:flex`?"),
        [
          L("`display: flex` from 768px up", "`display: flex` від 768px"),
          L("Flex only on Macs", "Flex лише на Mac"),
          L("`display: flex` up to 768px", "`display: flex` до 768px"),
          L("Flex of medium size", "Flex середнього розміру"),
        ],
        "a",
      ),
      q(
        "dynamic",
        L("Why doesn't it work?\n\n```html\n<div className={\"bg-\" + color + \"-500\"}>\n```", "Чому це не працює?\n\n```html\n<div className={\"bg-\" + color + \"-500\"}>\n```"),
        [
          L("There's no number 500", "Немає числа 500"),
          L("Tailwind can't find the name", "Tailwind не бачить повного імені"),
          L("React forbids it", "React це забороняє"),
          L("`className` must be `class`", "`className` має бути `class`"),
        ],
        "b",
        L("Tailwind doesn't find the complete class name in the code", "Tailwind не знаходить у коді повного імені класу"),
      ),
      q(
        "theme",
        L("Where do you add a color in Tailwind 4?", "Де додають колір у Tailwind 4?"),
        [
          L("In the HTML", "В HTML"),
          L("In CSS, in `@theme`", "У CSS, в `@theme`"),
          L("It's impossible", "Це неможливо"),
          L("In `package.json`", "У `package.json`"),
        ],
        "b",
      ),
      q(
        "bs",
        L("How wide is `col-md-3` in Bootstrap from 768px up?", "Яка ширина `col-md-3` у Bootstrap від 768px?"),
        [
          L("A quarter", "Чверть"),
          L("3%", "3%"),
          L("A third", "Третина"),
          L("300px", "300px"),
        ],
        "a",
        L("A quarter of the row", "Чверть ряду"),
      ),
      q(
        "restyle",
        L("What's the best way to recolor a Bootstrap 5 button?", "Як найкраще перефарбувати кнопку Bootstrap 5?"),
        [
          L("Edit `bootstrap.css`", "Відредагувати `bootstrap.css`"),
          L("Change its `--bs-btn-*` variables", "Змінити її змінні `--bs-btn-*`"),
          L("Set `style` on each button", "Задати `style` кожній кнопці"),
          L("Add `!important`", "Додати `!important`"),
        ],
        "b",
      ),
      q(
        "bs3",
        L("An old portal uses Bootstrap 3. What is `col-md-6` there?", "Старий портал на Bootstrap 3. Що там `col-md-6`?"),
        [
          L("Half of the row from 768px up", "Половина ряду від 768px"),
          L("Six pixels", "Шість пікселів"),
          L("Half of the row from 992px up", "Половина ряду від 992px"),
          L("Doesn't exist", "Не існує"),
        ],
        "c",
      ),
    ]),
  ],
};
