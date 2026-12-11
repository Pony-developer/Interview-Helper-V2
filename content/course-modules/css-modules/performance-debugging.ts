import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const performanceDebuggingModule: ModuleDef = {
  slug: "performance-debugging",
  title: L("Performance and debugging", "Швидкодія та пошук помилок"),
  slides: [
    lecture("rendering", L("How the browser draws a page", "Як браузер малює сторінку")),
    lecture("css-debugging", L("A debugging method", "Метод пошуку помилок")),
    cssPractice({
      slug: "debug-scrollbar",
      title: L("Practice: Find what's too wide", "Практика: Знайдіть завелике"),
      html: `<header class="top">Full-width header</header>
<img class="pic" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='200'%3E%3Crect width='600' height='200' fill='teal'/%3E%3C/svg%3E">
<div class="box">Some text in a box</div>
<p class="link">https://example.com/averyveryveryverylongaddresswithoutanyspaces/andanotherpart</p>
`,
      starter: `body { margin: 16px; }
.top { width: 100vw; background: gold; }
.box { width: 400px; padding: 16px; background: lavender; box-sizing: border-box; }
.link { overflow-wrap: anywhere; }
`,
      solution: `body { margin: 16px; }
.top { background: gold; }
.pic { max-width: 100%; height: auto; }
.box { max-width: 400px; padding: 16px; background: lavender; box-sizing: border-box; }
.link { overflow-wrap: anywhere; }
`,
      checks: [
        check("scroll", L("360px: no sideways scrolling", "360px: без прокрутки вбік"), "@360 sw(html) <= 360"),
        check("top", L("The header is as wide as the content", "Шапка завширшки як вміст"), "@360 width(.top) = 328"),
        check("pic", L("The picture shrinks in proportion", "Картинка стискається пропорційно"), "@360 width(.pic) = 328", "@360 width(.pic) = height(.pic) * 3"),
        check("box", L("The box is at most 400px, but can be narrower", "Блок щонайбільше 400px, але може бути вужчим"), "@360 width(.box) = 328", "width(.box) = 400"),
        check("honest", L("No `overflow: hidden`", "Без `overflow: hidden`"), "css !/overflow(-x)?:\\s*(hidden|clip)/"),
      ],
    }),
    cssPractice({
      slug: "debug-five",
      title: L("Practice: Five small bugs", "Практика: П'ять дрібних помилок"),
      html: `<p><span class="one">200px wide, please</span></p>
<div class="two"><div class="two-in">I should be in the center</div></div>
<div class="three"><button>A</button><button>B</button></div>
<div class="four">I should be in front</div><div class="four-b">And I'm in the way</div>
<p class="five">I should end with three dots because I am much too long</p>
`,
      starter: `.one { width: 200px; background: gold; }
.two { background: lavender; }
.two-in { margin: 0 auto; background: plum; }
.three button { gap: 20px; }
.four { z-index: 5; background: skyblue; margin-bottom: -10px; }
.four-b { position: relative; background: pink; padding: 10px; }
.five { width: 150px; text-overflow: ellipsis; }
`,
      solution: `.one { width: 200px; background: gold; display: inline-block; }
.two { background: lavender; }
.two-in { margin: 0 auto; background: plum; width: fit-content; }
.three { display: flex; gap: 20px; }
.four { z-index: 5; position: relative; background: skyblue; margin-bottom: -10px; }
.four-b { position: relative; background: pink; padding: 10px; }
.five { width: 150px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }
`,
      checks: [
        check("one", L("1. The `span` is 200px wide", "1. `span` завширшки 200px"), "width(.one) = 200"),
        check("two", L("2. The inner block is centered and narrower than the outer one", "2. Внутрішній блок по центру й вужчий за зовнішній"), "cx(.two-in) = cx(.two)", "width(.two-in) < 500"),
        check("three", L("3. 20px between the buttons", "3. Між кнопками 20px"), "left(.three button:last-child) - right(.three button:first-child) = 20"),
        check("four", L("4. `.four` is positioned and is above its neighbor", "4. `.four` позиціонований і лежить над сусідом"), ".four { position: !static; z-index: 5 }"),
        check("five", L("5. One line with an ellipsis", "5. Один рядок із трьома крапками"), ".five { overflow-x: hidden; white-space: nowrap; text-overflow: ellipsis }"),
      ],
    }),
    quiz("performance-quiz", L("Quiz: Performance and debugging", "Квіз: Швидкодія та пошук помилок"), [
      q(
        "blocking",
        L("Why does heavy CSS slow down the first display?", "Чому важкий CSS сповільнює перший показ?"),
        [
          L("CSS stops the HTML from loading", "CSS зупиняє завантаження HTML"),
          L("It doesn't", "Не сповільнює"),
          L("The browser shows nothing until it loads the CSS", "Браузер нічого не показує, доки не завантажить CSS"),
          L("CSS is executed more slowly than JavaScript", "CSS виконується повільніше за JavaScript"),
        ],
        "c",
      ),
      q(
        "import",
        L("Why is `@import` in a CSS file bad?", "Чим поганий `@import` у файлі CSS?"),
        [
          L("It raises specificity", "Він підвищує специфічність"),
          L("The files load one after another", "Файли вантажаться один за одним"),
          L("It loads everything twice", "Він вантажить усе двічі"),
          L("It isn't supported", "Він не підтримується"),
        ],
        "b",
      ),
      q(
        "cls",
        L("What is CLS?", "Що таке CLS?"),
        [
          L("The time of the first click", "Час першого кліка"),
          L("The size of the CSS", "Розмір CSS"),
          L("How much the page shifts while loading", "Наскільки сторінка зсувається під час завантаження"),
          L("The number of layers", "Кількість шарів"),
        ],
        "c",
      ),
      q(
        "cv",
        L("What does `content-visibility: auto` do?", "Що робить `content-visibility: auto`?"),
        [
          L("Shows content smoothly", "Плавно показує вміст"),
          L("Hides empty elements", "Ховає порожні елементи"),
          L("Loads images lazily", "Відкладає завантаження зображень"),
          L("Doesn't draw what's off the screen", "Не малює того, що поза екраном"),
        ],
        "d",
      ),
      q(
        "outline",
        L("Why `outline` and not `border` to show all boxes?", "Чому для показу коробок беруть `outline`, а не `border`?"),
        [
          L("`border` doesn't work on `*`", "`border` не діє на `*`"),
          L("It's brighter", "Він яскравіший"),
          L("It's shorter to write", "Його коротше писати"),
          L("It doesn't change the sizes", "Він не змінює розмірів"),
        ],
        "d",
      ),
      q(
        "h100",
        L("Why doesn't it work?\n\n```css\n.child { height: 100%; }\n```", "Чому не працює?\n\n```css\n.child { height: 100%; }\n```"),
        [
          L("You need `100vh` only", "Можна лише `100vh`"),
          L("The element must be inline", "Елемент має бути рядковим"),
          L("The parent's height isn't set", "Висоту батька не задано"),
          L("`height` doesn't accept %", "`height` не приймає %"),
        ],
        "c",
      ),
    ]),
  ],
};
