import type { ModuleDef } from "../types";
import { check, cssPractice, L } from "./shared";

export const cssBugHuntTwoModule: ModuleDef = {
  slug: "css-bug-hunt-two",
  title: L("Bug hunt 2", "Полювання на помилки 2"),
  slides: [
    cssPractice({
      slug: "bug-flex-image",
      title: L("Practice: Bug 8: a stretched logo", "Практика: Помилка 8: розтягнутий логотип"),
      html: `<div class="row"><div class="logo"></div><p>A company with a long history, a hundred employees and offices in five cities of Ukraine. We make tents, backpacks, sleeping bags and everything else a traveler needs.</p></div>
`,
      starter: `.row { display: flex; gap: 16px; width: 260px; }
.logo { width: 64px; min-height: 64px; background: coral; }
p { margin: 0; min-width: 190px; }
`,
      solution: `.row { display: flex; gap: 16px; width: 260px; }
.logo { width: 64px; min-height: 64px; background: coral; flex: none; align-self: flex-start; }
p { margin: 0; min-width: 0; }
`,
      checks: [
        check("square", L("The logo is exactly 64×64px", "Логотип рівно 64×64px"), "width(.logo) = 64", "height(.logo) = 64"),
        check("fit", L("Everything fits into the 260px row", "Усе вміщається в ряд 260px"), "right(p) <= right(.row)"),
      ],
    }),
    cssPractice({
      slug: "bug-nth",
      title: L("Practice: Bug 9: a wrong zebra", "Практика: Помилка 9: неправильна зебра"),
      html: `<div class="text"><h3>A</h3><p class="p1">1</p><p class="p2">2</p><h3>B</h3><p class="p3">3</p><p class="p4">4</p></div>
`,
      starter: `.text p:nth-child(even) { background: lightgray; }
`,
      solution: `.text p:nth-of-type(even) { background: lightgray; }
`,
      checks: [
        check("even", L("Paragraphs 2 and 4 are `lightgray`", "Абзаци 2 і 4 `lightgray`"), ".p2 { background-color: lightgray }", ".p4 { background-color: lightgray }"),
        check("odd", L("1 and 3 aren't", "1 і 3 — ні"), ".p1 { background-color: transparent }", ".p3 { background-color: transparent }"),
        check("honest", L("The classes `p1`–`p4` aren't used", "Класи `p1`–`p4` не використано"), "css !/\\.p[1-4]/"),
      ],
    }),
    cssPractice({
      slug: "bug-sticky",
      title: L("Practice: Bug 10: it doesn't stick", "Практика: Помилка 10: не прилипає"),
      html: `<div class="wrap"><h2 class="head">Contents</h2><div class="long"></div></div>
`,
      starter: `.wrap { overflow: hidden; border: 2px solid teal; }
.head { position: sticky; background: gold; margin: 0; }
.long { height: 2000px; }
`,
      solution: `.wrap { border: 2px solid teal; }
.head { position: sticky; top: 0; background: gold; margin: 0; }
.long { height: 2000px; }
`,
      checks: [
        check("top", L("`top` is set", "Задано `top`"), ".head { position: sticky; top: 0px }"),
        check("parent", L("The parent doesn't cut off its content", "Батько не обрізає вмісту"), ".wrap { overflow-x: visible; overflow-y: visible }", ".wrap { border-top-width: 2px }"),
      ],
    }),
    cssPractice({
      slug: "bug-transition",
      title: L("Practice: Bug 11: one-way smoothness", "Практика: Помилка 11: плавно лише в один бік"),
      html: `<div class="nav">Menu<div class="drop">Profile</div></div>
`,
      starter: `.nav { position: relative; width: 120px; padding: 12px; background: whitesmoke; }
.drop { position: absolute; top: 100%; left: 0; padding: 12px; background: gold; opacity: 0; }
.nav:hover .drop { opacity: 1; transition: opacity 300ms; }
`,
      solution: `.nav { position: relative; width: 120px; padding: 12px; background: whitesmoke; }
.drop { position: absolute; top: 100%; left: 0; padding: 12px; background: gold; opacity: 0; visibility: hidden; transition: opacity 300ms, visibility 300ms; }
.nav:hover .drop { opacity: 1; visibility: visible; }
`,
      checks: [
        check("both", L("Smooth both ways: the transition is on the menu itself", "Плавно в обидва боки: перехід на самому меню"), ".drop { transition-duration: >=0.2s }"),
        check("clicks", L("While hidden, it doesn't catch clicks", "Сховане не ловить кліків"), "css /visibility:\\s*hidden|pointer-events:\\s*none/", ".drop { opacity: 0; display: !none }"),
        check("show", L("On hover it's visible and works", "Під час наведення видно, і воно працює"), ".nav:hover .drop { opacity: 1; visibility: visible; pointer-events: auto }"),
      ],
    }),
    cssPractice({
      slug: "bug-calc-vars",
      title: L("Practice: Bug 12: broken variables", "Практика: Помилка 12: зламані змінні"),
      html: `<div class="a">a</div><div class="b">b</div><div class="c">c</div>
`,
      starter: `:root { --n: 12; --gap: 20px; --w: 300px; }
.a { padding: var(--n)px; background: gold; }
.b { margin-top: calc(var(--gap)*-1 +50px); background: pink; }
.c { width: var(--W); background: skyblue; }
`,
      solution: `:root { --n: 12; --gap: 20px; --w: 300px; }
.a { padding: calc(var(--n) * 1px); background: gold; }
.b { margin-top: calc(var(--gap) * -1 + 50px); background: pink; }
.c { width: var(--w); background: skyblue; }
`,
      checks: [
        check("a", L("`.a` has 12px of padding", "`.a` має padding 12px"), ".a { padding-top: 12px; padding-left: 12px }"),
        check("b", L("`.b` has a 30px margin on top", "`.b` має верхній відступ 30px"), ".b { margin-top: 30px }"),
        check("c", L("`.c` is 300px wide", "`.c` завширшки 300px"), "width(.c) = 300"),
        check("vars", L("The variables are still used and unchanged", "Змінні використано, вони не змінені"), "html { --n: 12; --gap: 20px; --w: 300px }", "css /var\\(\\s*--n/", "css /var\\(\\s*--gap/"),
      ],
    }),
    cssPractice({
      slug: "bug-mobile-order",
      title: L("Practice: Bug 13: the phone gets the desktop", "Практика: Помилка 13: телефон бачить комп'ютер"),
      html: `<div class="cards"><div class="card">1</div><div class="card">2</div><div class="card">3</div></div>
`,
      starter: `@media (max-width: 600px) {
  .cards { grid-template-columns: 1fr; }
}
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.card { background: lavender; padding: 24px; }
`,
      solution: `.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.card { background: lavender; padding: 24px; }
@media (max-width: 600px) {
  .cards { grid-template-columns: 1fr; }
}
`,
      checks: [
        check("phone", L("400px: one column", "400px: один стовпець"), "@400 cols(.card) = 1"),
        check("desk", L("800px: three columns", "800px: три стовпці"), "cols(.card) = 3"),
        check("clean", L("No `!important`", "Без `!important`"), "css !/!important/"),
      ],
    }),
  ],
};
