import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const typographyModule: ModuleDef = {
  slug: "typography",
  title: L("Typography", "Типографіка"),
  slides: [
    lecture("fonts", L("Fonts", "Шрифти")),
    lecture("readable-text", L("Readable text", "Читабельний текст")),
    lecture("long-text", L("Text that doesn't fit", "Текст, що не вміщається")),
    cssPractice({
      slug: "article-type",
      title: L("Practice: A pleasant article", "Практика: Приємна стаття"),
      html: `<article>
  <p class="kicker">Travel</p>
  <h1>Three days in the Carpathians on a small budget</h1>
  <p class="lead">You need good boots, a warm jacket and a train ticket.</p>
  <p>The night train leaves Kyiv at ten and arrives early in the morning. Take the first bus from the station, because the second one leaves only after lunch. <a href="#">See the timetable</a>.</p>
</article>
`,
      solution: `article {
  font-family: Georgia, serif;
  font-size: 18px;
  line-height: 1.6;
  max-width: 60ch;
}
h1 {
  font-size: 40px;
  line-height: 1.1;
  text-wrap: balance;
}
.kicker {
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 14px;
}
.lead {
  font-style: italic;
}
a {
  text-underline-offset: 4px;
}
`,
      checks: [
        check("base", L("The article: Georgia, 18px, line height 1.6", "Стаття: Georgia, 18px, висота рядка 1.6"), "article { font-family: ~^\"?Georgia; font-size: 18px; line-height: 1.6 }"),
        check("unitless", L("The line height has no unit, so it suits every element", "Висота рядка без одиниці, тож пасує кожному елементу"), ".kicker { line-height: 1.6 }"),
        check("measure", L("Lines are at most `60ch` long", "Рядки не довші за `60ch`"), "css /max-width:\\s*60ch/"),
        check("h1", L("The heading: 40px, line height 1.1, balanced lines", "Заголовок: 40px, висота рядка 1.1, рядки збалансовані"), "h1 { font-size: 40px; line-height: 1.1 }", "css /text-wrap(-style)?:\\s*balance/"),
        check("kicker", L("`.kicker`: 14px, capital letters, 2px between letters", "`.kicker`: 14px, великі літери, 2px між літерами"), ".kicker { font-size: 14px; text-transform: uppercase; letter-spacing: 2px }"),
        check("lead", L("`.lead` is italic", "`.lead` курсивом"), ".lead { font-style: italic }"),
        check("link", L("The link's underline is 4px below the text", "Підкреслення посилання на 4px нижче тексту"), "a { text-underline-offset: 4px; text-decoration-line: underline }"),
      ],
    }),
    cssPractice({
      slug: "ellipsis-clamp",
      title: L("Practice: Cut long text", "Практика: Обріжте довгий текст"),
      html: `<div class="product">
  <h3 class="name">Wireless noise-cancelling headphones with a very long name</h3>
  <p class="desc">Great sound, thirty hours of music on one charge, soft ear pads, a folding case, and a microphone that makes your voice clear even in a noisy cafe or on a busy street.</p>
</div>
`,
      starter: `.product {
  width: 240px;
  padding: 16px;
  border: 1px solid silver;
}
.desc {
  line-height: 20px;
}
`,
      solution: `.product {
  width: 240px;
  padding: 16px;
  border: 1px solid silver;
}
.name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.desc {
  line-height: 20px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
`,
      checks: [
        check("one", L("The name is on one line and cut off", "Назва в одному рядку й обрізана"), ".name { white-space: nowrap; overflow-x: hidden }", "width(.name) = 240"),
        check("dots", L("The cut ends with an ellipsis", "Обріз закінчується трьома крапками"), ".name { text-overflow: ellipsis }"),
        check("two", L("The description is two lines tall (40px)", "Опис заввишки у два рядки (40px)"), "height(.desc) = 40", ".desc { -webkit-line-clamp: 2 }"),
      ],
    }),
    quiz("typography-quiz", L("Quiz: Typography", "Квіз: Типографіка"), [
      q(
        "lh",
        L("Why write `line-height: 1.5` rather than `1.5em`?", "Чому краще писати `line-height: 1.5`, а не `1.5em`?"),
        [
          L("`em` doesn't work in `line-height`", "`em` не працює в `line-height`"),
          L("`1.5` means 1.5 pixels", "`1.5` означає 1.5 пікселя"),
          L("Every child multiplies it by its own font size", "Кожна дитина множить його на власний розмір шрифту"),
          L("It loads faster", "Так швидше завантажується"),
        ],
        "c",
      ),
      q(
        "ellipsis",
        L("What does `text-overflow: ellipsis` need to work?", "Що потрібно, щоб працював `text-overflow: ellipsis`?"),
        [
          L("`text-align: left`", "`text-align: left`"),
          L("`overflow: hidden`", "`overflow: hidden`"),
          L("`position: relative`", "`position: relative`"),
          L("`white-space: nowrap`", "`white-space: nowrap`"),
        ],
        ["b", "d"],
      ),
      q(
        "generic",
        L("Why end `font-family` with `sans-serif`?", "Навіщо завершувати `font-family` словом `sans-serif`?"),
        [
          L("It loads the font from Google", "Завантажує шрифт із Google"),
          L("It makes the font thinner", "Робить шрифт тоншим"),
          L("Without it the rule is an error", "Без нього правило помилкове"),
          L("It's a fallback font", "Це запасний варіант"),
        ],
        "d",
        L("It's a fallback if no listed font is available", "Це запасний варіант, коли жодного шрифту зі списку немає"),
      ),
      q(
        "swap",
        L("What does `font-display: swap` do?", "Що робить `font-display: swap`?"),
        [
          L("Shows a fallback font first", "Спершу показує запасний шрифт"),
          L("Hides text until the font loads", "Ховає текст до завантаження шрифту"),
          L("Swaps two fonts by turns", "Почергово міняє два шрифти"),
          L("Turns off custom fonts", "Вимикає власні шрифти"),
        ],
        "a",
        L("Shows text in a fallback font while the web font loads", "Показує текст запасним шрифтом, поки вантажиться вебшрифт"),
      ),
      q(
        "ch",
        L("What does `max-width: 65ch` limit?", "Що обмежує `max-width: 65ch`?"),
        [
          L("The font size", "Розмір шрифту"),
          L("The length of a line", "Довжину рядка"),
          L("The number of words", "Кількість слів"),
          L("The height of the block", "Висоту блока"),
        ],
        "b",
        L("The line length, to about 65 characters", "Довжину рядка, приблизно 65 символів"),
      ),
      q(
        "fontshort",
        L("After `font: 20px Arial` what is the font weight, if it was `bold` in an earlier rule?", "Якою буде товщина після `font: 20px Arial`, якщо раніше було `bold`?"),
        [
          L("`bolder`", "`bolder`"),
          L("`normal`", "`normal`"),
          L("The rule won't work", "Правило не спрацює"),
          L("`bold`", "`bold`"),
        ],
        "b",
      ),
      q(
        "comment",
        L("How do you show a user's comment with its line breaks?", "Як показати коментар користувача з його переносами рядків?"),
        [
          L("`text-wrap: balance`", "`text-wrap: balance`"),
          L("`white-space: nowrap`", "`white-space: nowrap`"),
          L("`word-break: break-all`", "`word-break: break-all`"),
          L("`white-space: pre-line`", "`white-space: pre-line`"),
        ],
        "d",
      ),
    ]),
  ],
};
