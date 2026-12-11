import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const displayFlowModule: ModuleDef = {
  slug: "display-flow",
  title: L("Display and page flow", "Display і потік сторінки"),
  slides: [
    lecture("display", L("Block, inline and friends", "Block, inline та інші")),
    lecture("float-bfc", L("Floats and formatting contexts", "Float і контексти форматування")),
    cssPractice({
      slug: "inline-tags",
      title: L("Practice: Tags and an image gap", "Практика: Теги й щілина під зображенням"),
      html: `<div class="frame"><img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='150'%3E%3Crect width='300' height='150' fill='teal'/%3E%3C/svg%3E"></div>
<p><span class="tag">HTML</span> <span class="tag">CSS</span> <span class="tag">JS</span></p>
<p class="hidden">You shouldn't see me</p>
`,
      starter: `.frame { background: gold; width: 300px; }
.tag { width: 90px; height: 32px; background: lavender; text-align: center; }
`,
      solution: `.frame { background: gold; width: 300px; }
.frame img { display: block; }
.tag { width: 90px; height: 32px; background: lavender; text-align: center; display: inline-block; }
.hidden { display: none; }
`,
      checks: [
        check("gap", L("No gap under the picture", "Під картинкою немає щілини"), "height(.frame) = 150"),
        check("tags", L("The tags are 90×32px", "Теги мають 90×32px"), "width(.tag) = 90", "height(.tag) = 32"),
        check("line", L("All tags are on one line", "Усі теги в одному рядку"), "rows(.tag) = 1"),
        check("hidden", L("The last paragraph is hidden and takes no space", "Останній абзац сховано, місця він не займає"), ".hidden { display: none }"),
      ],
    }),
    cssPractice({
      slug: "float-article",
      title: L("Practice: A photo in an article", "Практика: Фото в статті"),
      html: `<div class="story">
  <div class="photo">Photo</div>
  <p>A short text next to a tall photo.</p>
</div>
<div class="end">The end</div>
`,
      starter: `.story { border: 2px solid teal; }
.photo { width: 150px; height: 200px; background: plum; }
.end { background: khaki; }
`,
      solution: `.story { border: 2px solid teal; display: flow-root; }
.photo { width: 150px; height: 200px; background: plum; float: left; margin-right: 16px; }
.end { background: khaki; }
`,
      checks: [
        check("float", L("The photo is floated to the left", "Фото притиснуто ліворуч (float)"), ".photo { float: left }"),
        check("gap", L("16px between the photo and the text", "Між фото й текстом 16px"), ".photo { margin-right: 16px }"),
        check("contain", L("The photo stays inside the frame", "Фото лишається в рамці"), "bottom(.story) >= bottom(.photo)"),
        check("bfc", L("The frame uses `flow-root`", "Рамка має `flow-root`"), ".story { display: flow-root }"),
      ],
    }),
    cssPractice({
      slug: "sr-only",
      title: L("Practice: Hide, but not from everyone", "Практика: Сховати, але не від усіх"),
      html: `<p class="gone">Gone</p>
<p class="ghost">Ghost</p>
<button>🔍<span class="visually-hidden">Search</span></button>
`,
      solution: `.gone { display: none; }
.ghost { visibility: hidden; }
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`,
      checks: [
        check("gone", L("`.gone` takes no space", "`.gone` не займає місця"), ".gone { display: none }"),
        check("ghost", L("`.ghost` is invisible, but takes up space", "`.ghost` невидимий, але займає місце"), ".ghost { visibility: hidden; display: block }", "height(.ghost) > 10"),
        check("sr", L("`.visually-hidden` is 1×1px, clipped and out of the flow", "`.visually-hidden` має 1×1px, обрізаний і поза потоком"), ".visually-hidden { position: absolute; overflow-x: ~hidden|clip }", "width(.visually-hidden) <= 1", "height(.visually-hidden) <= 1"),
        check("reader", L("…and isn't hidden from screen readers", "…і не схований від екранних читачів"), ".visually-hidden { display: !none; visibility: visible }"),
      ],
    }),
    quiz("display-quiz", L("Quiz: Display and flow", "Квіз: Display і потік"), [
      q(
        "inlinew",
        L("Why doesn't the width work?\n\n```css\na { width: 200px; }\n```", "Чому ширина не працює?\n\n```css\na { width: 200px; }\n```"),
        [
          L("The parent is too narrow", "Батько завузький"),
          L("A link is inline", "Посилання — рядкове"),
          L("Width is set in %", "Ширину задають у %"),
          L("A link needs `href`", "Посиланню потрібен `href`"),
        ],
        "b",
      ),
      q(
        "hidden",
        L("Which one hides an element but leaves its space empty and not clickable?", "Що сховає елемент, але лишить його місце порожнім і неклікабельним?"),
        [
          L("`display: none`", "`display: none`"),
          L("`height: 0`", "`height: 0`"),
          L("`visibility: hidden`", "`visibility: hidden`"),
          L("`opacity: 0`", "`opacity: 0`"),
        ],
        "c",
      ),
      q(
        "opacity",
        L("A button has `opacity: 0`. Can it be clicked?", "Кнопка має `opacity: 0`. Чи можна її натиснути?"),
        [
          L("No", "Ні"),
          L("Only with JavaScript", "Лише через JavaScript"),
          L("Yes", "Так"),
          L("Only from the keyboard", "Лише з клавіатури"),
        ],
        "c",
      ),
      q(
        "imggap",
        L("Where does the gap under an image come from?", "Звідки щілина під зображенням?"),
        [
          L("The file has transparent pixels", "У файлі прозорі пікселі"),
          L("It's inline and stands on the text baseline", "Воно рядкове й стоїть на базовій лінії тексту"),
          L("It's the `alt` text", "Це текст `alt`"),
          L("The browser adds `margin-bottom`", "Браузер додає `margin-bottom`"),
        ],
        "b",
      ),
      q(
        "collapse",
        L("All of a block's children are floated. What is its height?", "Усі діти блока плаваючі (float). Яка його висота?"),
        [
          L("The height of the tallest child", "Висота найвищої дитини"),
          L("100% of the window", "100% вікна"),
          L("0, if it isn't a BFC", "0, якщо він не BFC"),
          L("The sum of all heights", "Сума всіх висот"),
        ],
        "c",
      ),
      q(
        "bfc",
        L("What creates a block formatting context?", "Що створює блоковий контекст форматування?"),
        [
          L("`overflow: auto`", "`overflow: auto`"),
          L("`position: relative`", "`position: relative`"),
          L("`display: flow-root`", "`display: flow-root`"),
          L("`display: block`", "`display: block`"),
        ],
        ["a", "c"],
      ),
    ]),
  ],
};
