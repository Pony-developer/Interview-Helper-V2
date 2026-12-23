import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const svgCssModule: ModuleDef = {
  slug: "svg-css",
  title: L("SVG and CSS", "SVG і CSS"),
  slides: [
    lecture("svg-styling", L("Icons and drawings in SVG", "Іконки й малюнки в SVG")),
    cssPractice({
      slug: "svg-icon-button",
      title: L("Practice: A button with an icon", "Практика: Кнопка з іконкою"),
      html: `<button class="btn"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/></svg>Favorite</button>
`,
      starter: `.btn { font-size: 16px; padding: 10px 16px; background: midnightblue; color: white; border: 0; }
`,
      solution: `.btn {
  font-size: 16px; padding: 10px 16px; background: midnightblue; color: white; border: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.btn:hover { color: gold; }
.icon { width: 1.25em; height: 1.25em; fill: currentColor; }
`,
      checks: [
        check("size", L("The icon is 20×20px (1.25em)", "Іконка 20×20px (1.25em)"), "width(.icon) = 20", "height(.icon) = 20", "css /1\\.25em/"),
        check("color", L("The icon is the color of the text", "Іконка кольору тексту"), ".icon path { fill: white }", "css /currentcolor/"),
        check("hover", L("On hover the text and the icon are `gold`", "Під час наведення текст та іконка `gold`"), ".btn:hover { color: gold }", ".btn:hover .icon path { fill: gold }"),
        check("align", L("The icon is vertically centered, 8px from the text", "Іконка по центру вертикалі, за 8px від тексту"), "cy(.icon) = cy(.btn)", ".btn { column-gap: 8px }"),
      ],
    }),
    cssPractice({
      slug: "svg-draw-line",
      title: L("Practice: A line that draws itself", "Практика: Лінія, що малює себе"),
      html: `<svg class="ok" viewBox="0 0 100 100"><path class="line" pathLength="100" d="M20 55 L42 75 L80 30"/></svg>
`,
      starter: `.ok { width: 160px; }
`,
      solution: `.ok { width: 160px; }
.line {
  fill: none;
  stroke: seagreen;
  stroke-width: 10;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 100;
  animation: draw 1s ease-out both;
}
@keyframes draw { from { stroke-dashoffset: 100; } }
@media (prefers-reduced-motion: reduce) {
  .line { animation: none; }
}
`,
      checks: [
        check("look", L("No fill; a `seagreen` line 10 units thick with round ends", "Без заливки; лінія `seagreen` завтовшки 10 з округлими кінцями"), ".line { fill: none; stroke: seagreen; stroke-width: 10px; stroke-linecap: round }"),
        check("dash", L("One dash as long as the whole line (100)", "Один штрих завдовжки з усю лінію (100)"), ".line { stroke-dasharray: ~^100 }"),
        check("anim", L("A one-second animation of `stroke-dashoffset`", "Анімація `stroke-dashoffset` на одну секунду"), ".line { animation-duration: 1s; animation-name: !none }", "css /@keyframes[\\s\\S]*stroke-dashoffset/"),
        check("end", L("In the end the line is visible", "Наприкінці лінію видно"), "css /forwards|both|from\\s*\\{\\s*stroke-dashoffset:\\s*100/"),
        check("calm", L("With \"reduce motion\" there's no animation and the line is visible", "За «зменшити рух» анімації немає, а лінію видно"), "@reduce .line { animation-name: none; stroke-dashoffset: 0px }"),
      ],
    }),
    cssPractice({
      slug: "svg-donut",
      title: L("Practice: A donut chart", "Практика: Кільцева діаграма"),
      html: `<svg class="donut" viewBox="0 0 100 100" style="--v: 65"><circle class="track" cx="50" cy="50" r="40"/><circle class="bar" cx="50" cy="50" r="40" pathLength="100"/></svg>
`,
      solution: `.donut { width: 160px; transform: rotate(-90deg); }
circle { fill: none; stroke-width: 12; }
.track { stroke: lightgray; }
.bar { stroke: teal; stroke-dasharray: calc(var(--v) * 1px) 100px; }
`,
      checks: [
        check("size", L("The drawing is 160px wide", "Малюнок завширшки 160px"), ".donut { width: 160px }"),
        check("rings", L("Both circles have no fill and are 12 units thick: `lightgray` and `teal`", "Обидва кола без заливки, завтовшки 12: `lightgray` і `teal`"), "circle { fill: none; stroke-width: 12px }", ".track { stroke: lightgray }", ".bar { stroke: teal }"),
        check("value", L("The dash is as long as `--v`, the gap is at least 100", "Штрих завдовжки `--v`, проміжок щонайменше 100"), ".bar { stroke-dasharray: ~^65(px)?,? \\d{3} }", "css /var\\(\\s*--v/"),
        check("top", L("It starts at the top (turned by −90°)", "Починається згори (повернуто на −90°)"), "css /-90deg|-0?\\.25turn/"),
      ],
    }),
    quiz("svg-quiz", L("Quiz: SVG and CSS", "Квіз: SVG і CSS"), [
      q(
        "fill",
        L("Which property colors a shape in SVG?", "Яка властивість фарбує фігуру в SVG?"),
        [
          L("`fill`", "`fill`"),
          L("`border-color`", "`border-color`"),
          L("`background`", "`background`"),
          L("`color`", "`color`"),
        ],
        "a",
      ),
      q(
        "current",
        L("What does `fill: currentColor` do?", "Що робить `fill: currentColor`?"),
        [
          L("Takes the color of the text", "Бере колір тексту"),
          L("Takes the background color", "Бере колір тла"),
          L("Keeps the color from the file", "Лишає колір із файлу"),
          L("Takes the parent's `fill`", "Бере `fill` батька"),
        ],
        "a",
      ),
      q(
        "img",
        L("Why doesn't `img.icon { fill: red }` work for `<img src=\"a.svg\">`?", "Чому `img.icon { fill: red }` не діє на `<img src=\"a.svg\">`?"),
        [
          L("`.icon` must be an id", "`.icon` має бути id"),
          L("You need `color: red`", "Потрібен `color: red`"),
          L("SVG doesn't support red", "SVG не підтримує червоного"),
          L("CSS can't get inside it", "CSS не потрапляє всередину"),
        ],
        "d",
        L("The page's CSS can't get inside an `<img>`", "CSS сторінки не потрапляє всередину `<img>`"),
      ),
      q(
        "viewbox",
        L("What does `viewBox=\"0 0 24 24\"` set?", "Що задає `viewBox=\"0 0 24 24\"`?"),
        [
          L("The margins", "Відступи"),
          L("The size on the screen in pixels", "Розмір на екрані в пікселях"),
          L("The number of shapes", "Кількість фігур"),
          L("The drawing's inner coordinates", "Внутрішні координати малюнка"),
        ],
        "d",
      ),
      q(
        "draw",
        L("Which property is animated to \"draw\" a line?", "Яку властивість анімують, щоб «намалювати» лінію?"),
        [
          L("`stroke-width`", "`stroke-width`"),
          L("`stroke-dashoffset`", "`stroke-dashoffset`"),
          L("`path-length`", "`path-length`"),
          L("`width`", "`width`"),
        ],
        "b",
      ),
    ]),
  ],
};
