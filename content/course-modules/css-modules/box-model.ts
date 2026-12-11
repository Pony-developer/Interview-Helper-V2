import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const boxModelModule: ModuleDef = {
  slug: "box-model",
  title: L("The box model", "Модель коробки"),
  slides: [
    lecture("boxes", L("Every element is a box", "Кожен елемент — коробка")),
    lecture("margin-collapse", L("Collapsing margins", "Схлопування відступів")),
    lecture("sizing-overflow", L("Sizes and overflow", "Розміри та переповнення")),
    cssPractice({
      slug: "profile-card",
      title: L("Practice: A profile card", "Практика: Картка профілю"),
      html: `<div class="card">
  <h2>Olena Koval</h2>
  <p>Frontend developer</p>
  <button>Follow</button>
</div>
`,
      solution: `.card {
  box-sizing: border-box;
  width: 320px;
  padding: 24px;
  border: 2px solid silver;
  margin: 40px auto;
}
.card h2 {
  margin: 0 0 8px;
}
`,
      checks: [
        check("size", L("`.card` is exactly 320px wide", "`.card` завширшки рівно 320px"), "width(.card) = 320"),
        check("pad", L("24px of padding on all sides", "padding 24px з усіх боків"), ".card { padding-top: 24px; padding-right: 24px; padding-bottom: 24px; padding-left: 24px }"),
        check("border", L("A 2px solid `silver` border", "Рамка 2px solid `silver`"), ".card { border-top-width: 2px; border-left-style: solid; border-bottom-color: silver }"),
        check("center", L("Centered on the page, 40px from the top", "По центру сторінки, 40px від верху"), "cx(.card) = cx(body)", ".card { margin-top: 40px }"),
        check("h2", L("The heading's margin: 0 on top, 8px at the bottom", "Відступ заголовка: 0 зверху, 8px знизу"), ".card h2 { margin-top: 0; margin-bottom: 8px }"),
      ],
    }),
    cssPractice({
      slug: "two-halves",
      title: L("Practice: Two halves that fit", "Практика: Дві половини, що вміщаються"),
      html: `<div class="row"><div class="half">Left</div><div class="half">Right</div></div>
`,
      starter: `.half {
  float: left;
  width: 50%;
  padding: 20px;
  border: 3px solid teal;
}
`,
      solution: `.half {
  float: left;
  width: 50%;
  padding: 20px;
  border: 3px solid teal;
  box-sizing: border-box;
}
`,
      checks: [
        check("row", L("Both halves are on one line", "Обидві половини в одному рядку"), "rows(.half) = 1"),
        check("half", L("Each is exactly half of the row", "Кожна — рівно половина рядка"), "width(.half) * 2 = width(.row)"),
        check("same", L("The padding is still 20px and the border 3px", "padding досі 20px, рамка 3px"), ".half { padding-left: 20px; border-left-width: 3px }"),
      ],
    }),
    cssPractice({
      slug: "collapse-fix",
      title: L("Practice: Stop the collapse", "Практика: Зупиніть схлопування"),
      html: `<div class="hero"><h1>Golden hour</h1></div>
<div class="text">
  <p class="one">First paragraph.</p>
  <p class="two">Second paragraph.</p>
</div>
`,
      starter: `.hero { background-color: gold; }
h1 { margin: 40px 0; }
.one { margin-bottom: 30px; }
.two { margin-top: 20px; }
`,
      solution: `.hero { background-color: gold; display: flow-root; }
h1 { margin: 40px 0; }
.one { margin-bottom: 50px; }
.two { margin-top: 20px; }
`,
      checks: [
        check("hero", L("There are 40px of gold above and below the heading", "Над і під заголовком по 40px золотого"), "top(h1) - top(.hero) = 40", "bottom(.hero) - bottom(h1) = 40"),
        check("keep", L("The heading's margin is still 40px", "Відступ заголовка досі 40px"), "h1 { margin-top: 40px }"),
        check("gap", L("The gap between the paragraphs is 50px", "Проміжок між абзацами 50px"), "top(.two) - bottom(.one) = 50"),
      ],
    }),
    cssPractice({
      slug: "container-limits",
      title: L("Practice: A container with limits", "Практика: Контейнер із межами"),
      html: `<div class="container">
  <div class="video">16:9 video</div>
  <p class="url">https://example.com/a-very-long-address-without-any-spaces-at-all-that-never-ends-and-keeps-going-and-going-until-it-breaks</p>
  <pre class="code">const answer = await fetch("/api/very/long/endpoint?with=parameters&and=more&and=evenmore&andmore=1");</pre>
  <div class="note">Tiny note</div>
</div>
`,
      starter: `.video { background: black; color: white; }
.code { background: whitesmoke; }
.note { background: khaki; }
`,
      solution: `.container {
  max-width: 600px;
  margin-inline: auto;
  padding-inline: 16px;
}
.video { background: black; color: white; aspect-ratio: 16 / 9; }
.url { overflow-wrap: anywhere; }
.code { background: whitesmoke; overflow-x: auto; }
.note { background: khaki; width: fit-content; }
`,
      checks: [
        check("container", L("The container: at most 600px of content (or 600px in total), centered, 16px side padding", "Контейнер: щонайбільше 600px вмісту (або 600px загалом), по центру, бокові padding 16px"), ".container { max-width: 600px; padding-left: 16px; padding-right: 16px }", "cx(.container) = cx(body)"),
        check("small", L("It shrinks on a 400px screen: no horizontal scrolling", "Стискається на екрані 400px: без горизонтальної прокрутки"), "@400 sw(html) <= 400"),
        check("video", L("The video keeps 16:9", "Відео тримає 16:9"), "width(.video) * 9 = height(.video) * 16", "@400 width(.video) * 9 = height(.video) * 16"),
        check("url", L("The long address breaks and stays inside", "Довга адреса переноситься й не вилазить"), "@400 sw(.url) <= cw(.url)"),
        check("code", L("The code scrolls sideways inside its block", "Код прокручується вбік у своєму блоці"), ".code { overflow-x: auto }"),
        check("note", L("The note is as wide as its text", "Нотатка завширшки як її текст"), "width(.note) < 150"),
      ],
    }),
    quiz("box-quiz", L("Quiz: The box model", "Квіз: Модель коробки"), [
      q(
        "width",
        L("How much space does the box take across?\n\n```css\n.box { width: 200px; padding: 10px; border: 5px solid; }\n```", "Скільки місця по горизонталі займає коробка?\n\n```css\n.box { width: 200px; padding: 10px; border: 5px solid; }\n```"),
        [
          L("215px", "215px"),
          L("230px", "230px"),
          L("220px", "220px"),
          L("200px", "200px"),
        ],
        "b",
      ),
      q(
        "borderbox",
        L("And with `box-sizing: border-box`?\n\n```css\n.box { box-sizing: border-box; width: 200px; padding: 10px; border: 5px solid; }\n```", "А з `box-sizing: border-box`?\n\n```css\n.box { box-sizing: border-box; width: 200px; padding: 10px; border: 5px solid; }\n```"),
        [
          L("200px", "200px"),
          L("215px", "215px"),
          L("230px", "230px"),
          L("170px", "170px"),
        ],
        "a",
      ),
      q(
        "collapse",
        L("A `p` with `margin: 20px 0` is followed by one with `margin: 30px 0`. What's the gap?", "Після `p` з `margin: 20px 0` іде `p` з `margin: 30px 0`. Який проміжок?"),
        [
          L("25px", "25px"),
          L("50px", "50px"),
          L("20px", "20px"),
          L("30px", "30px"),
        ],
        "d",
      ),
      q(
        "escape",
        L("The first child's top margin pushes the whole parent down. How do you fix it?", "Верхній відступ першої дитини зсуває вниз усього батька. Як виправити?"),
        [
          L("`box-sizing: border-box` on the parent", "`box-sizing: border-box` у батька"),
          L("`padding-top: 1px` on the parent", "`padding-top: 1px` у батька"),
          L("`margin: 0 auto` on the child", "`margin: 0 auto` у дитини"),
          L("`display: flow-root` on the parent", "`display: flow-root` у батька"),
        ],
        ["b", "d"],
      ),
      q(
        "shorthand",
        L("What is the left padding?\n\n```css\npadding: 10px 20px 30px;\n```", "Який padding зліва?\n\n```css\npadding: 10px 20px 30px;\n```"),
        [
          L("20px", "20px"),
          L("0", "0"),
          L("10px", "10px"),
          L("30px", "30px"),
        ],
        "a",
      ),
      q(
        "bg",
        L("Which layer does the background NOT cover?", "Який шар тло НЕ покриває?"),
        [
          L("None of them", "Жоден"),
          L("padding", "padding"),
          L("content", "content"),
          L("margin", "margin"),
        ],
        "d",
      ),
      q(
        "maxwidth",
        L("What is better for a text block on all screens?", "Що краще для текстового блока на всіх екранах?"),
        [
          L("`min-width: 600px`", "`min-width: 600px`"),
          L("`width: 600px`", "`width: 600px`"),
          L("`width: 100vw`", "`width: 100vw`"),
          L("`max-width: 600px`", "`max-width: 600px`"),
        ],
        "d",
      ),
      q(
        "conflict",
        L("How wide is it?\n\n```css\n.x { width: 300px; max-width: 200px; min-width: 250px; }\n```", "Яка в нього ширина?\n\n```css\n.x { width: 300px; max-width: 200px; min-width: 250px; }\n```"),
        [
          L("225px", "225px"),
          L("250px", "250px"),
          L("200px", "200px"),
          L("300px", "300px"),
        ],
        "b",
      ),
    ]),
  ],
};
