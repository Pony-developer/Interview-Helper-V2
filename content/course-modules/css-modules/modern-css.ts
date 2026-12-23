import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const modernCssModule: ModuleDef = {
  slug: "modern-css",
  title: L("Modern CSS", "Сучасний CSS"),
  slides: [
    lecture("nesting-scope", L("Nesting and @scope", "Вкладеність і @scope")),
    lecture("logical-modern", L("Logical properties and new features", "Логічні властивості та новинки")),
    cssPractice({
      slug: "nesting-card",
      title: L("Practice: Rewrite with nesting", "Практика: Перепишіть із вкладеністю"),
      html: `<article class="card active"><h3>Title</h3><p>Text <a href="#">link</a></p></article>
<article class="card"><h3>Title</h3><p>Text <a href="#">link</a></p></article>
`,
      starter: `.card { padding: 16px; border: 2px solid silver; margin-bottom: 8px; }
.card h3 { color: teal; margin: 0; }
.card p a { color: crimson; }
.card:hover { background: lavender; }
.card.active { border-color: teal; }
`,
      solution: `.card {
  padding: 16px;
  border: 2px solid silver;
  margin-bottom: 8px;

  h3 { color: teal; margin: 0; }
  p a { color: crimson; }
  &:hover { background: lavender; }
  &.active { border-color: teal; }
}
`,
      checks: [
        check("look", L("The card, the heading and the link look the same", "Картка, заголовок і посилання мають той самий вигляд"), ".card { padding-top: 16px; border-top-width: 2px }", ".card h3 { color: teal; margin-top: 0 }", ".card p a { color: crimson }"),
        check("active", L("Only the active card has a `teal` border", "Лише активна картка має рамку `teal`"), ".card.active { border-top-color: teal }", ".card:not(.active) { border-top-color: silver }"),
        check("hover", L("Hover makes the card `lavender`", "Наведення робить картку `lavender`"), ".card:hover { background-color: lavender }"),
        check("once", L("`.card` is written once, and `&` is used", "`.card` написано раз, використано `&`"), "css !/\\.card[\\s\\S]*\\.card/", "css /&/"),
      ],
    }),
    cssPractice({
      slug: "logical-rtl",
      title: L("Practice: Ready for right-to-left", "Практика: Готово до письма справа наліво"),
      html: `<blockquote class="q ltr">Simplicity is the ultimate sophistication.</blockquote>
<blockquote class="q rtl" dir="rtl">שלום עולם</blockquote>
`,
      starter: `.q { margin: 0 0 16px; background: whitesmoke; border-left: 4px solid teal; padding-left: 20px; text-align: left; }
`,
      solution: `.q { margin: 0 0 16px; background: whitesmoke; border-inline-start: 4px solid teal; padding-inline-start: 20px; padding-block: 12px; text-align: start; }
`,
      checks: [
        check("ltr", L("English: the bar and 20px of padding on the left", "Англійська: смужка й padding 20px ліворуч"), ".ltr { border-left-width: 4px; border-left-color: teal; padding-left: 20px; border-right-width: 0 }"),
        check("rtl", L("Hebrew: on the right", "Іврит: праворуч"), ".rtl { border-right-width: 4px; border-right-color: teal; padding-right: 20px; border-left-width: 0; padding-left: 0 }"),
        check("align", L("The text is aligned to the start", "Текст вирівняно до початку"), ".q { text-align: start }"),
        check("block", L("12px of padding above and below, with `padding-block`", "padding 12px зверху й знизу, через `padding-block`"), ".q { padding-top: 12px; padding-bottom: 12px }", "css /padding-block/"),
        check("clean", L("No `left` or `right` in the code", "У коді немає `left` і `right`"), "css !/left|right/"),
      ],
    }),
    cssPractice({
      slug: "supports-fallback",
      title: L("Practice: A fallback for old browsers", "Практика: Запасний варіант для старих браузерів"),
      html: `<div class="box">Hello</div>
<p class="old">Your browser has no holograms.</p>
`,
      starter: `.box { padding: 32px; }
`,
      solution: `.box { padding: 32px; background: tomato; }
.old { display: none; }
@supports (color: oklch(0 0 0)) {
  .box { background: oklch(0.7 0.15 200); }
}
@supports not (display: hologram) {
  .old { display: block; }
}
`,
      checks: [
        check("base", L("A plain `tomato` background comes first", "Спершу звичайне тло `tomato`"), "css /tomato[\\s\\S]*@supports/"),
        check("better", L("With `@supports` the background is `oklch(0.7 0.15 200)`", "Через `@supports` тло `oklch(0.7 0.15 200)`"), ".box { background-color: oklch(0.7 0.15 200) }", "css /@supports\\s*\\(\\s*(background(-color)?|color)\\s*:\\s*oklch/"),
        check("note", L("The note is hidden by default and shown by `@supports not`", "Примітка типово схована, а показує її `@supports not`"), "css /\\.old\\s*\\{[^}]*display:\\s*none/", "css /@supports\\s+not/", ".old { display: block }"),
      ],
    }),
    quiz("modern-quiz", L("Quiz: Modern CSS", "Квіз: Сучасний CSS"), [
      q(
        "amp",
        L("What does `&.active` mean inside `.btn { … }`?", "Що означає `&.active` усередині `.btn { … }`?"),
        [
          L("`.btn.active`", "`.btn.active`"),
          L("`.active .btn`", "`.active .btn`"),
          L("`.btn .active`", "`.btn .active`"),
          L("`.btn > .active`", "`.btn > .active`"),
        ],
        "a",
      ),
      q(
        "noamp",
        L("And `.icon` without `&` inside `.btn { … }`?", "А `.icon` без `&` усередині `.btn { … }`?"),
        [
          L("An error", "Помилка"),
          L("`.btn.icon`", "`.btn.icon`"),
          L("`.icon`", "`.icon`"),
          L("`.btn .icon`", "`.btn .icon`"),
        ],
        "d",
      ),
      q(
        "bem",
        L("Does `.card { &__title { … } }` work in plain CSS?", "Чи працює `.card { &__title { … } }` у звичайному CSS?"),
        [
          L("Only in Chrome", "Лише в Chrome"),
          L("Yes", "Так"),
          L("Only with `@nest`", "Лише з `@nest`"),
          L("No, only in Sass", "Ні, лише в Sass"),
        ],
        "d",
      ),
      q(
        "inline",
        L("What does `margin-inline: auto` do in English text?", "Що робить `margin-inline: auto` в англійському тексті?"),
        [
          L("Sets the left and right margins to `auto`", "Задає `auto` лівому й правому відступам"),
          L("Makes the element inline", "Робить елемент рядковим"),
          L("Sets the top and bottom margins", "Задає верхній і нижній"),
          L("Sets all four", "Задає всі чотири"),
        ],
        "a",
      ),
      q(
        "supports",
        L("When does the block work?\n\n```css\n@supports (display: grid) { … }\n```", "Коли спрацює блок?\n\n```css\n@supports (display: grid) { … }\n```"),
        [
          L("Always", "Завжди"),
          L("If the browser knows grid", "Якщо браузер розуміє grid"),
          L("If JavaScript allows it", "Якщо дозволить JavaScript"),
          L("If the page has a grid", "Якщо на сторінці є grid"),
        ],
        "b",
        L("If the browser understands `display: grid`", "Якщо браузер розуміє `display: grid`"),
      ),
      q(
        "scrollmargin",
        L("After clicking `<a href=\"#news\">` a sticky header covers the heading. What helps?", "Після кліка на `<a href=\"#news\">` липка шапка закриває заголовок. Що допоможе?"),
        [
          L("`overflow: hidden` on the header", "`overflow: hidden` у шапки"),
          L("`scroll-margin-top` on the heading", "`scroll-margin-top` у заголовка"),
          L("`position: relative` on the heading", "`position: relative` у заголовка"),
          L("`z-index` on the heading", "`z-index` у заголовка"),
        ],
        "b",
      ),
      q(
        "startingstyle",
        L("What is `@starting-style` for?", "Для чого `@starting-style`?"),
        [
          L("To animate an appearance", "Анімувати появу елемента"),
          L("To set the default theme", "Задати типову тему"),
          L("To load styles first", "Завантажити стилі першими"),
          L("To reset styles", "Скинути стилі"),
        ],
        "a",
        L("To animate an element as it appears from `display: none`", "Анімувати появу елемента з `display: none`"),
      ),
    ]),
  ],
};
