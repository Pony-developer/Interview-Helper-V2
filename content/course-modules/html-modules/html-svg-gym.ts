import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlSvgGymModule: ModuleDef = {
  slug: "html-svg-gym",
  title: L("Gym: drawing with SVG", "Тренажер: малюємо в SVG"),
  slides: [
    htmlPractice({
      slug: "svg-flag",
      title: L("Practice: A flag", "Практика: Прапор"),
      starter: `<svg viewBox="0 0 30 20" width="300">

</svg>
`,
      solution: `<svg viewBox="0 0 30 20" width="300" role="img" aria-label="Flag of Ukraine">
  <rect width="30" height="10" fill="#0057b7" />
  <rect y="10" width="30" height="10" fill="#ffd700" />
</svg>
`,
      checks: [
        check("1", L("The upper band is blue", "Верхня смуга синя"), "rect[width=\"30\"][height=\"10\"][fill=\"#0057b7\" i]:not([y]), rect[width=\"30\"][height=\"10\"][fill=\"#0057b7\" i][y=\"0\"]"),
        check("2", L("The lower band is yellow", "Нижня смуга жовта"), "rect[y=\"10\"][width=\"30\"][height=\"10\"][fill=\"#ffd700\" i]"),
        check("3", L("The name", "Назва"), "svg[role=img]", "name(svg) ~ /^flag of ukraine$/i"),
      ],
    }),
    htmlPractice({
      slug: "svg-smile",
      title: L("Practice: A smile", "Практика: Усмішка"),
      starter: `<svg viewBox="0 0 100 100" width="200">

</svg>
`,
      solution: `<svg viewBox="0 0 100 100" width="200" aria-hidden="true">
  <circle cx="50" cy="50" r="45" fill="gold" />
  <circle cx="35" cy="40" r="5" />
  <circle cx="65" cy="40" r="5" />
  <path d="M 30 60 Q 50 85 70 60" fill="none" stroke="black" stroke-width="4" />
</svg>
`,
      checks: [
        check("1", L("The face", "Обличчя"), "circle[cx=\"50\"][cy=\"50\"][r=\"45\"][fill=gold]"),
        check("2", L("The eyes", "Очі"), "circle[cx=\"35\"][cy=\"40\"][r=\"5\"]", "circle[cx=\"65\"][cy=\"40\"][r=\"5\"]"),
        check("3", L("The smile is a line", "Усмішка — лінія"), "path[d*=\"Q\"][fill=none][stroke][stroke-width=\"4\"]", "source /M\\s*30[ ,]+60\\s*Q\\s*50[ ,]+85[ ,]+70[ ,]+60/i"),
        check("4", L("Hidden from a screen reader", "Сховано від екранного читача"), "svg[aria-hidden=true]"),
      ],
    }),
    htmlPractice({
      slug: "svg-line-chart",
      title: L("Practice: A line chart", "Практика: Лінійний графік"),
      starter: `<svg viewBox="0 0 300 100" width="600">

</svg>
`,
      solution: `<svg viewBox="0 0 300 100" width="600" role="img" aria-label="Sales grew to 80">
  <polyline points="0,80 100,60 200,70 300,20" fill="none" stroke="teal" stroke-width="3" />
  <circle cx="0" cy="80" r="4"><title>20</title></circle>
  <circle cx="100" cy="60" r="4"><title>40</title></circle>
  <circle cx="200" cy="70" r="4"><title>30</title></circle>
  <circle cx="300" cy="20" r="4"><title>80</title></circle>
</svg>
`,
      checks: [
        check("1", L("The line goes through all the points", "Лінія проходить через усі точки"), "polyline[fill=none][stroke=teal][stroke-width=\"3\"]", "source /points=\"\\s*0[ ,]+80[ ,]+100[ ,]+60[ ,]+200[ ,]+70[ ,]+300[ ,]+20\\s*\"/"),
        check("2", L("Four circles on the points", "Чотири кола на точках"), "4 circle[r=\"4\"]", "circle[cx=\"100\"][cy=\"60\"]", "circle[cx=\"300\"][cy=\"20\"]"),
        check("3", L("Each has a tip", "Кожне має підказку"), "4 circle > title", "circle[cx=\"200\"] > title ~ /^30$/"),
        check("4", L("The name of the chart", "Назва графіка"), "svg[role=img][aria-label=\"Sales grew to 80\" i]"),
      ],
    }),
    htmlPractice({
      slug: "svg-progress-ring",
      title: L("Practice: A ring of progress", "Практика: Кільце прогресу"),
      starter: `<svg viewBox="0 0 100 100" width="150">

</svg>
`,
      solution: `<svg viewBox="0 0 100 100" width="150" role="img" aria-label="75% done">
  <circle cx="50" cy="50" r="40" fill="none" stroke="silver" stroke-width="10" />
  <circle cx="50" cy="50" r="40" fill="none" stroke="teal" stroke-width="10" pathLength="100" stroke-dasharray="75 100" />
  <text x="50" y="50" text-anchor="middle">75%</text>
</svg>
`,
      checks: [
        check("1", L("Two rings of radius 40, 10 thick", "Два кільця радіусом 40, завтовшки 10"), "2 circle[cx=\"50\"][cy=\"50\"][r=\"40\"][fill=none][stroke-width=\"10\"]"),
        check("2", L("The gray one is below", "Сіре — знизу"), "circle[stroke=silver] >> circle[stroke=teal]"),
        check("3", L("75% of the upper one is seen", "Верхнього видно 75%"), "circle[stroke=teal][stroke-dasharray^=\"75\"]", "source /pathLength=\"100\"/"),
        check("4", L("The text in the middle and the name", "Текст посередині й назва"), "text[x=\"50\"][y=\"50\"][text-anchor=middle] ~ /^75%$/", "svg[role=img][aria-label=\"75% done\" i]"),
      ],
    }),
    htmlPractice({
      slug: "svg-logo",
      title: L("Practice: A logo", "Практика: Логотип"),
      solution: `<a href="/" aria-label="Space Club, home page">
  <svg viewBox="0 0 120 40" width="120" aria-hidden="true">
    <circle cx="20" cy="20" r="16" fill="currentColor" />
    <text x="44" y="26">Space</text>
  </svg>
</a>
`,
      checks: [
        check("1", L("A link with a name", "Посилання з назвою"), "a[href=\"/\"]", "name(a) ~ /^space club, home page$/i"),
        check("2", L("The picture is silent", "Картинка мовчить"), "a svg[viewBox=\"0 0 120 40\"][aria-hidden=true]"),
        check("3", L("A circle of the text's color", "Коло кольору тексту"), "circle[cx=\"20\"][cy=\"20\"][r=\"16\"][fill=currentColor i]"),
        check("4", L("The text", "Текст"), "svg text[x=\"44\"][y=\"26\"] ~ /^space$/i"),
      ],
    }),
  ],
};
