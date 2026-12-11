import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const valuesUnitsModule: ModuleDef = {
  slug: "values-units",
  title: L("Units and colors", "Одиниці та кольори"),
  slides: [
    lecture("css-units", L("Units: px, rem, % and friends", "Одиниці: px, rem, % та інші")),
    lecture("css-colors", L("Colors", "Кольори")),
    cssPractice({
      slug: "rem-scale",
      title: L("Practice: A scale in rem", "Практика: Шкала в rem"),
      html: `<article>
  <h1>Coffee guide</h1>
  <h2>Espresso</h2>
  <p>Strong and short.</p>
  <button>Order</button>
</article>
`,
      solution: `h1 {
  font-size: 2.5rem;
}
h2 {
  font-size: 1.5rem;
}
p {
  font-size: 1.125rem;
}
button {
  font-size: 1.25rem;
  padding: 0.5em 1em;
}
`,
      checks: [
        check("h1", L("`h1` is 40px", "`h1` має 40px"), "h1 { font-size: 40px }"),
        check("h2", L("`h2` is 24px", "`h2` має 24px"), "h2 { font-size: 24px }"),
        check("p", L("`p` is 18px", "`p` має 18px"), "p { font-size: 18px }"),
        check("btn", L("The button's text is 20px; its padding in `em` gives 10px top and bottom, 20px on the sides", "Текст кнопки 20px; padding в `em` дає 10px зверху й знизу, 20px з боків"), "button { font-size: 20px; padding-top: 10px; padding-bottom: 10px; padding-left: 20px; padding-right: 20px }", "css /\\dem\\b/"),
        check("nopx", L("No `px` at all", "Жодного `px`"), "css !/\\dpx/", "css /\\drem/"),
      ],
    }),
    cssPractice({
      slug: "calc-clamp",
      title: L("Practice: calc, min and clamp", "Практика: calc, min і clamp"),
      html: `<h1 class="title">Fluid title</h1>
<div class="sidebar-free">Full width minus 200px</div>
<div class="page">90%, at most 500px</div>
`,
      starter: `body { margin: 0; }
.sidebar-free { background: lightblue; }
.page { background: lightgreen; }
`,
      solution: `body { margin: 0; }
.sidebar-free { background: lightblue; width: calc(100% - 200px); }
.page { background: lightgreen; width: min(90%, 500px); }
.title { font-size: clamp(20px, 5vw, 48px); }
`,
      checks: [
        check("calc", L("`.sidebar-free` is 200px narrower than the page", "`.sidebar-free` на 200px вужчий за сторінку"), "width(.sidebar-free) = vw - 200", "@500 width(.sidebar-free) = vw - 200"),
        check("min", L("`.page` is 90% wide, at most 500px", "`.page` має 90% ширини, щонайбільше 500px"), "width(.page) = 500", "@400 width(.page) = 360"),
        check("clamp", L("The title: 40px at 800px, 20px at 300px, 48px at 1400px", "Заголовок: 40px за ширини 800px, 20px за 300px, 48px за 1400px"), ".title { font-size: 40px }", "@300 .title { font-size: 20px }", "@1400 .title { font-size: 48px }"),
        check("funcs", L("You used all three functions", "Використано всі три функції"), "css /calc\\(/", "css /min\\(/", "css /clamp\\(/"),
      ],
    }),
    cssPractice({
      slug: "color-palette",
      title: L("Practice: A palette", "Практика: Палітра"),
      html: `<div class="sw hex">hex</div>
<div class="sw rgb">rgb</div>
<div class="sw hsl">hsl</div>
<div class="sw half">half transparent</div>
<div class="sw line">currentColor</div>
`,
      starter: `.sw { padding: 16px; margin-bottom: 8px; }
`,
      solution: `.sw { padding: 16px; margin-bottom: 8px; }
.hex { background-color: #336699; }
.rgb { background-color: rgb(255 140 0); }
.hsl { background-color: hsl(120 100% 25%); }
.half { background-color: rgb(0 0 0 / 50%); }
.line { color: crimson; border: 2px solid currentColor; }
`,
      checks: [
        check("hex", L("`.hex`: the hex color `#336699`", "`.hex`: hex-колір `#336699`"), ".hex { background-color: #336699 }", "css /#369\\b|#336699/"),
        check("rgb", L("`.rgb`: red 255, green 140, blue 0", "`.rgb`: червоний 255, зелений 140, синій 0"), ".rgb { background-color: rgb(255, 140, 0) }", "css /rgba?\\(/"),
        check("hsl", L("`.hsl`: hue 120, saturation 100%, lightness 25%", "`.hsl`: відтінок 120, насиченість 100%, світлість 25%"), ".hsl { background-color: hsl(120, 100%, 25%) }", "css /hsla?\\(/"),
        check("half", L("`.half`: half-transparent black; the text stays opaque", "`.half`: напівпрозорий чорний; текст непрозорий"), ".half { background-color: rgba(0, 0, 0, 0.5); opacity: 1 }"),
        check("line", L("`.line`: `crimson` text and a 2px solid border that takes its color from the text", "`.line`: текст `crimson` і рамка 2px solid, що бере колір із тексту"), ".line { color: crimson; border-top-color: crimson; border-top-width: 2px; border-top-style: solid }"),
      ],
    }),
    quiz("values-quiz", L("Quiz: Units and colors", "Квіз: Одиниці та кольори"), [
      q(
        "rem",
        L("`html` has `font-size: 16px`, the parent has 20px. How much is `1.5rem`?", "У `html` `font-size: 16px`, у батька 20px. Скільки буде `1.5rem`?"),
        [
          L("20px", "20px"),
          L("30px", "30px"),
          L("16px", "16px"),
          L("24px", "24px"),
        ],
        "d",
      ),
      q(
        "em",
        L("The parent's font is 20px. What is the child's font size and padding?\n\n```css\n.child { font-size: 2em; padding: 1em; }\n```", "Шрифт батька 20px. Які в дитини розмір шрифту та padding?\n\n```css\n.child { font-size: 2em; padding: 1em; }\n```"),
        [
          L("32px and 16px", "32px і 16px"),
          L("40px and 20px", "40px і 20px"),
          L("20px and 20px", "20px і 20px"),
          L("40px and 40px", "40px і 40px"),
        ],
        "d",
      ),
      q(
        "padding",
        L("A block is inside a parent 400px wide and 200px tall. How much is its `padding-top: 10%`?", "Блок лежить у батькові завширшки 400px і заввишки 200px. Скільки буде його `padding-top: 10%`?"),
        [
          L("10px", "10px"),
          L("40px", "40px"),
          L("0", "0"),
          L("20px", "20px"),
        ],
        "b",
      ),
      q(
        "min",
        L("What does `width: min(100%, 600px)` do?", "Що робить `width: min(100%, 600px)`?"),
        [
          L("At least 600px", "Щонайменше 600px"),
          L("The narrower of the parent's children", "Найвужча з дітей батька"),
          L("Full width, but at most 600px", "Уся ширина, але не більше 600px"),
          L("Always 600px", "Завжди 600px"),
        ],
        "c",
      ),
      q(
        "calc",
        L("Which line works?", "Який рядок працює?"),
        [
          L("`width: calc(100% - 20px)`", "`width: calc(100% - 20px)`"),
          L("`width: calc(100% -20px)`", "`width: calc(100% -20px)`"),
          L("`width: calc(100%-20px)`", "`width: calc(100%-20px)`"),
          L("`width: 100% - 20px`", "`width: 100% - 20px`"),
        ],
        "a",
      ),
      q(
        "alpha",
        L("How do you make only the background half-transparent and keep the text readable?", "Як зробити напівпрозорим лише тло, лишивши текст читабельним?"),
        [
          L("`opacity: 0.5`", "`opacity: 0.5`"),
          L("`background-opacity: 0.5`", "`background-opacity: 0.5`"),
          L("`background: rgb(0 0 0 / 50%)`", "`background: rgb(0 0 0 / 50%)`"),
          L("`visibility: 50%`", "`visibility: 50%`"),
        ],
        "c",
      ),
      q(
        "contrast",
        L("What contrast does WCAG AA require for normal text?", "Який контраст вимагає WCAG AA для звичайного тексту?"),
        [
          L("10:1", "10:1"),
          L("4.5:1", "4.5:1"),
          L("3:1", "3:1"),
          L("2:1", "2:1"),
        ],
        "b",
      ),
      q(
        "vh",
        L("Which unit fits a full-height block on a phone, where the address bar hides and shows?", "Яка одиниця підійде для блока на всю висоту телефона, де рядок адреси то ховається, то з'являється?"),
        [
          L("`100%`", "`100%`"),
          L("`100vw`", "`100vw`"),
          L("`100rem`", "`100rem`"),
          L("`100dvh`", "`100dvh`"),
        ],
        "d",
      ),
    ]),
  ],
};
