import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const typographyDeepModule: ModuleDef = {
  slug: "typography-deep",
  title: L("Typography in depth", "Типографіка глибше"),
  slides: [
    lecture("fine-typography", L("Fine typography", "Тонка типографіка")),
    cssPractice({
      slug: "drop-cap",
      title: L("Practice: A drop cap and a pull quote", "Практика: Буквиця й винесена цитата"),
      html: `<article class="article">
  <p>Once upon a time in the mountains there lived a shepherd who knew every path and every stream around his village.</p>
  <blockquote class="pull">The mountains are calling, and I must go.</blockquote>
  <p>Every morning he climbed to the meadows with his sheep.</p>
</article>
`,
      starter: `.article { font-size: 18px; line-height: 1.6; max-width: 600px; }
`,
      solution: `.article { font-size: 18px; line-height: 1.6; max-width: 600px; }
.article > p:first-of-type::first-letter {
  float: left;
  font-size: 3.2em;
  line-height: 1;
  margin: 4px 8px 0 0;
  color: teal;
}
.pull {
  margin: 24px 0;
  padding-block: 12px;
  border-block: 2px solid teal;
  font-size: 1.5em;
  font-style: italic;
  text-align: center;
}
`,
      checks: [
        check("cap", L("The first letter of the first paragraph floats left and is about three lines high (`teal`)", "Перша літера першого абзацу притиснута ліворуч і заввишки близько трьох рядків (`teal`)"), ".article > p:first-of-type::first-letter { float: left; color: teal; font-size: >=50px }"),
        check("only", L("The second paragraph has no drop cap", "У другому абзаці буквиці немає"), ".article > p:last-of-type::first-letter { float: none; font-size: 18px }"),
        check("pull", L("The quote: 27px, italic, centered, `teal` lines of 2px above and below", "Цитата: 27px, курсив, по центру, лінії 2px `teal` зверху й знизу"), ".pull { font-size: 27px; font-style: italic; text-align: center; border-top-width: 2px; border-bottom-width: 2px; border-top-color: teal; border-bottom-style: solid }"),
        check("space", L("24px around the quote, no side margin", "24px довкола цитати, без бокових відступів"), ".pull { margin-top: 24px; margin-bottom: 24px; margin-left: 0 }"),
      ],
    }),
    cssPractice({
      slug: "vertical-rhythm",
      title: L("Practice: Vertical rhythm", "Практика: Вертикальний ритм"),
      html: `<article class="rh"><p class="a">One line of text.</p><h2 class="h">A heading</h2><p class="b">Another line.</p><p class="c">And one more.</p></article>
`,
      starter: `.rh { font-size: 16px; }
.rh > * { margin: 20px 0; }
`,
      solution: `.rh { font-size: 16px; line-height: 24px; display: flow-root; }
.rh p { margin: 0 0 24px; }
.rh h2 { font-size: 28px; line-height: 48px; margin: 48px 0 0; }
.rh > :first-child { margin-top: 0; }
`,
      checks: [
        check("lines", L("Text lines are 24px, the heading 28px on a 48px line", "Рядки тексту по 24px, заголовок 28px на рядку 48px"), ".rh p { line-height: 24px }", ".h { font-size: 28px; line-height: 48px }"),
        check("grid", L("Each block starts on the grid: 0, 72, 120, 168", "Кожен блок починається на сітці: 0, 72, 120, 168"), "top(.a) - top(.rh) = 0", "top(.h) - top(.rh) = 72", "top(.b) - top(.rh) = 120", "top(.c) - top(.rh) = 168"),
      ],
    }),
    cssPractice({
      slug: "numbers-type",
      title: L("Practice: Numbers and underlines", "Практика: Числа й підкреслення"),
      html: `<table class="prices"><tr><th>Item</th><th>Price</th></tr><tr><td>Tea</td><td class="n">11.10</td></tr><tr><td>Coffee</td><td class="n">88.88</td></tr></table>
<p>See the <a href="#">full menu</a>.</p>
`,
      solution: `.prices th { font-variant-caps: small-caps; letter-spacing: 0.05em; }
.n { font-variant-numeric: tabular-nums; text-align: right; }
a { text-decoration-thickness: 2px; text-underline-offset: 4px; text-decoration-color: teal; }
`,
      checks: [
        check("nums", L("Prices: equal-width digits, aligned right", "Ціни: цифри однакової ширини, праворуч"), ".n { font-variant-numeric: tabular-nums; text-align: ~right|end }"),
        check("caps", L("The header is in small capitals", "Шапка — капітеллю"), "th { font-variant-caps: small-caps }"),
        check("link", L("The underline is 2px thick, `teal`, 4px below the text", "Підкреслення завтовшки 2px, `teal`, на 4px нижче тексту"), "a { text-decoration-thickness: 2px; text-underline-offset: 4px; text-decoration-color: teal }"),
      ],
    }),
    quiz("typography-deep-quiz", L("Quiz: Typography in depth", "Квіз: Типографіка глибше"), [
      q(
        "first",
        L("Which pseudo-element makes a drop cap?", "Який псевдоелемент робить буквицю?"),
        [
          L("`::first-line`", "`::first-line`"),
          L("`::marker`", "`::marker`"),
          L("`::first-letter`", "`::first-letter`"),
          L("`::before`", "`::before`"),
        ],
        "c",
      ),
      q(
        "tab",
        L("Prices jump when they change. What helps?", "Ціни стрибають, коли змінюються. Що допоможе?"),
        [
          L("`tabular-nums` digits", "Цифри `tabular-nums`"),
          L("`text-align: center`", "`text-align: center`"),
          L("`letter-spacing: 0`", "`letter-spacing: 0`"),
          L("`font-weight: bold`", "`font-weight: bold`"),
        ],
        "a",
        L("`font-variant-numeric: tabular-nums`", "`font-variant-numeric: tabular-nums`"),
      ),
      q(
        "rhythm",
        L("What is vertical rhythm?", "Що таке вертикальний ритм?"),
        [
          L("Distances in whole lines", "Відстані, кратні рядку"),
          L("An animation of lines", "Анімація рядків"),
          L("Text in two columns", "Текст у дві колонки"),
          L("Equal widths of paragraphs", "Однакова ширина абзаців"),
        ],
        "a",
        L("All vertical distances are multiples of one line height", "Усі вертикальні відстані кратні одній висоті рядка"),
      ),
      q(
        "variable",
        L("What's special about a variable font?", "Що особливого у варіативному шрифті?"),
        [
          L("One file has all weights", "Усі товщини в одному файлі"),
          L("It needs JavaScript", "Він потребує JavaScript"),
          L("It changes randomly", "Він змінюється випадково"),
          L("It has only one weight", "У нього лише одна товщина"),
        ],
        "a",
        L("One file contains all weights, including in-between ones", "Один файл містить усі товщини, зокрема проміжні"),
      ),
      q(
        "liga",
        L("How do you turn off ligatures such as `=>` in a code font?", "Як вимкнути лігатури на зразок `=>` у шрифті для коду?"),
        [
          L("`text-decoration: none`", "`text-decoration: none`"),
          L("`white-space: pre`", "`white-space: pre`"),
          L("`font-feature-settings`", "`font-feature-settings`"),
          L("`letter-spacing: 1px`", "`letter-spacing: 1px`"),
        ],
        "c",
        L("`font-feature-settings: \"liga\" 0` (or `font-variant-ligatures: none`)", "`font-feature-settings: \"liga\" 0` (або `font-variant-ligatures: none`)"),
      ),
    ]),
  ],
};
