import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlSvgMathModule: ModuleDef = {
  slug: "html-svg-math",
  title: L("SVG and formulas", "SVG і формули"),
  slides: [
    lecture("svg-in-html", L("SVG in a page", "SVG у сторінці")),
    htmlPractice({
      slug: "svg-shapes",
      title: L("Practice: Draw a traffic light", "Практика: Намалюйте світлофор"),
      starter: `<svg viewBox="0 0 100 220" width="100">

</svg>
`,
      solution: `<svg viewBox="0 0 100 220" width="100" role="img">
  <title>Traffic light</title>
  <rect width="100" height="220" rx="20" fill="black" />
  <circle cx="50" cy="45" r="25" fill="red" />
  <circle cx="50" cy="110" r="25" fill="yellow" />
  <circle cx="50" cy="175" r="25" fill="green" />
</svg>
`,
      checks: [
        check("1", L("A case 100×220 with rounded corners", "Корпус 100×220 із закругленими кутами"), "rect[width=\"100\"][height=\"220\"][rx=\"20\"]"),
        check("2", L("Three circles of radius 25 in the middle", "Три кола радіусом 25 посередині"), "3 circle[cx=\"50\"][r=\"25\"]"),
        check("3", L("Red, yellow and green at their heights", "Червоне, жовте й зелене на своїх висотах"), "circle[fill=red][cy=\"45\"]", "circle[fill=yellow][cy=\"110\"]", "circle[fill=green][cy=\"175\"]"),
        check("4", L("The name `Traffic light` for a screen reader", "Назва `Traffic light` для екранного читача"), "svg[role=img]", "name(svg) ~ /^traffic light$/i"),
      ],
    }),
    htmlPractice({
      slug: "svg-sprite",
      title: L("Practice: A sprite of icons", "Практика: Спрайт піктограм"),
      starter: `<button type="button">
  <svg viewBox="0 0 24 24" width="24"><path d="M12 21 3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6z"/></svg>
  Like
</button>
<button type="button">
  <svg viewBox="0 0 24 24" width="24"><path d="M12 21 3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6z"/></svg>
  Favorites
</button>
`,
      solution: `<svg hidden>
  <symbol id="heart" viewBox="0 0 24 24">
    <path d="M12 21 3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6z" />
  </symbol>
</svg>

<button type="button">
  <svg width="24" height="24" aria-hidden="true"><use href="#heart" /></svg>
  Like
</button>
<button type="button">
  <svg width="24" height="24" aria-hidden="true"><use href="#heart" /></svg>
  Favorites
</button>
`,
      checks: [
        check("1", L("The drawing is in a `symbol` of a hidden `svg`", "Малюнок — у `symbol` прихованого `svg`"), "svg:is([hidden], [style*=\"display\"], [width=\"0\"]) > symbol#heart[viewBox] > path"),
        check("2", L("The path is written only once", "Контур записано лише раз"), "1 path"),
        check("3", L("Both buttons show it through `use`", "Обидві кнопки показують його через `use`"), "2 button svg > use[href=\"#heart\"]"),
        check("4", L("The icons are hidden from a screen reader", "Піктограми приховано від екранного читача"), "2 button > svg[aria-hidden=true]"),
      ],
    }),
    htmlPractice({
      slug: "svg-chart",
      title: L("Practice: A chart", "Практика: Діаграма"),
      starter: `<svg viewBox="0 0 300 100" width="300">

</svg>
`,
      solution: `<figure>
  <svg viewBox="0 0 300 100" width="300" role="img" aria-label="Sales grew from 20 to 100">
    <rect x="20" y="80" width="60" height="20" fill="teal" />
    <rect x="120" y="50" width="60" height="50" fill="teal" />
    <rect x="220" y="0" width="60" height="100" fill="teal" />
  </svg>
  <figcaption>Sales, 2024–2026</figcaption>
</figure>
`,
      checks: [
        check("1", L("Three bars 60 wide", "Три стовпчики завширшки 60"), "3 rect[width=\"60\"]"),
        check("2", L("They stand on the bottom edge at the right places", "Вони стоять на нижньому краю в потрібних місцях"), "rect[x=\"20\"][y=\"80\"][height=\"20\"]", "rect[x=\"120\"][y=\"50\"][height=\"50\"]", "rect[x=\"220\"][height=\"100\"]:is([y=\"0\"], :not([y]))"),
        check("3", L("A figure with a caption", "Figure з підписом"), "figure:has(svg) > figcaption ~ /sales, 2024.2026/i"),
        check("4", L("The chart says its point", "Діаграма каже свою суть"), "svg[role=img]", "name(svg) ~ /sales grew from 20 to 100/i"),
      ],
    }),
    htmlPractice({
      slug: "mathml-formula",
      title: L("Practice: A formula", "Практика: Формула"),
      solution: `<p>
  <math>
    <mi>E</mi>
    <mo>=</mo>
    <mi>m</mi>
    <msup>
      <mi>c</mi>
      <mn>2</mn>
    </msup>
  </math>
</p>
<p>
  <math>
    <mfrac>
      <mi>a</mi>
      <mi>b</mi>
    </mfrac>
  </math>
</p>
`,
      checks: [
        check("1", L("Two formulas", "Дві формули"), "2 math"),
        check("2", L("E = mc², the square is a power", "E = mc², квадрат — степінь"), "math ~ /^E ?= ?m ?c ?2$/", "math msup > mi:first-child ~ /^c$/", "math msup > mn:last-child ~ /^2$/"),
        check("3", L("The fraction: `a` above, `b` below", "Дріб: `a` вгорі, `b` внизу"), "math mfrac > mi:first-child ~ /^a$/", "math mfrac > mi:last-child ~ /^b$/"),
      ],
    }),
    quiz("svg-quiz", L("Quiz: SVG and formulas", "Квіз: SVG і формули"), [
      q(
        "1",
        L("What does `viewBox` set?", "Що задає `viewBox`?"),
        [
          L("The size on the page", "Розмір на сторінці"),
          L("The inner coordinates", "Внутрішні координати"),
          L("The background", "Тло"),
          L("The place on the page", "Місце на сторінці"),
        ],
        "b",
        L("The coordinates inside the picture", "Координати всередині картинки"),
      ),
      q(
        "2",
        L("Where's the point (0, 0) in SVG?", "Де в SVG точка (0, 0)?"),
        [
          L("In the bottom left corner", "У лівому нижньому куті"),
          L("In the top right corner", "У правому верхньому куті"),
          L("In the top left corner", "У лівому верхньому куті"),
          L("In the center", "У центрі"),
        ],
        "c",
      ),
      q(
        "3",
        L("An icon must take the color of a button's text. What do you write?", "Піктограма має брати колір тексту кнопки. Що напишете?"),
        [
          L("`fill=\"inherit-color\"`", "`fill=\"inherit-color\"`"),
          L("`fill=\"currentColor\"`", "`fill=\"currentColor\"`"),
          L("`fill=\"text\"`", "`fill=\"text\"`"),
          L("`fill=\"auto\"`", "`fill=\"auto\"`"),
        ],
        "b",
      ),
      q(
        "4",
        L("Can CSS recolor an SVG inserted with `<img>`?", "Чи може CSS перефарбувати SVG, вставлений через `<img>`?"),
        [
          L("Yes, with `color`", "Так, через `color`"),
          L("Yes, with `fill`", "Так, через `fill`"),
          L("No", "Ні"),
          L("Only in Chrome", "Лише в Chrome"),
        ],
        "c",
      ),
      q(
        "5",
        L("How do you hide a decorative SVG from a screen reader?", "Як сховати декоративний SVG від екранного читача?"),
        [
          L("`hidden`", "`hidden`"),
          L("`aria-hidden=\"true\"`", "`aria-hidden=\"true\"`"),
          L("`alt=\"\"`", "`alt=\"\"`"),
          L("`<title></title>`", "`<title></title>`"),
        ],
        "b",
      ),
    ]),
  ],
};
