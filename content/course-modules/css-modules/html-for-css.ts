import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const htmlForCssModule: ModuleDef = {
  slug: "html-for-css",
  title: L("HTML that's easy to style", "HTML, який легко оформити"),
  slides: [
    lecture("semantic-html", L("Meaningful tags and good structure", "Змістовні теги й добра структура")),
    lecture("native-widgets", L("Details, dialog and popover", "Details, dialog і popover")),
    cssPractice({
      slug: "details-faq",
      title: L("Practice: An FAQ with details", "Практика: FAQ на details"),
      html: `<div class="faq">
  <details><summary>Do you deliver abroad?</summary><p>Yes, to all countries of Europe.</p></details>
  <details open><summary>Can I pay in cash?</summary><p>Yes, to the courier.</p></details>
</div>
`,
      solution: `details { border-bottom: 1px solid silver; }
summary {
  list-style: none;
  cursor: pointer;
  padding: 16px 0;
  font-weight: bold;
  display: flex;
  justify-content: space-between;
}
summary::after { content: "+"; }
details[open] summary::after { content: "−"; }
summary:focus-visible { outline: 2px solid teal; }
`,
      checks: [
        check("marker", L("No triangle, the cursor is a pointer, bold text", "Без трикутника, курсор — «рука», жирний текст"), "summary { list-style-type: none; cursor: pointer; font-weight: 700 }"),
        check("pad", L("16px above and below each question, a 1px solid `silver` line under each `details`", "16px над і під кожним питанням, лінія 1px solid `silver` під кожним `details`"), "summary { padding-top: 16px; padding-bottom: 16px }", "details { border-bottom-width: 1px; border-bottom-style: solid; border-bottom-color: silver }"),
        check("plus", L("A closed one has `+`, an open one `−` (or `-`)", "У закритого `+`, у відкритого `−` (або `-`)"), "details:not([open]) summary::after { content: \"+\" }", "details[open] summary::after { content: ~[−–-] }"),
        check("right", L("The sign is at the right edge", "Знак біля правого краю"), "css /space-between|margin-(left|inline-start):\\s*auto|float:\\s*right|right:/"),
        check("focus", L("A visible focus", "Видимий фокус"), "summary:focus-visible { outline-style: solid }"),
      ],
    }),
    cssPractice({
      slug: "dialog-look",
      title: L("Practice: Style a dialog", "Практика: Оформіть dialog"),
      html: `<p>The page</p>
<dialog class="dlg" open>
  <h2>Delete the record?</h2>
  <p>This can't be undone.</p>
  <div class="actions"><button>Cancel</button><button class="danger">Delete</button></div>
</dialog>
`,
      solution: `.dlg {
  box-sizing: border-box;
  width: 360px;
  max-width: 90vw;
  border: 0;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 16px 48px rgb(0 0 0 / 30%);
}
.dlg::backdrop { background: rgb(0 0 0 / 60%); }
.dlg h2 { margin: 0 0 8px; }
.actions { display: flex; justify-content: flex-end; gap: 8px; }
.danger { background: crimson; color: white; }
`,
      checks: [
        check("box", L("360px wide in total, 24px padding, 16px corners, no border, a shadow", "Разом 360px завширшки, padding 24px, кути 16px, без рамки, з тінню"), "width(.dlg) = 360", ".dlg { padding-top: 24px; border-top-left-radius: 16px; border-top-width: 0; box-shadow: !none }"),
        check("small", L("It fits on a 320px screen", "Вміщається на екрані 320px"), "@320 width(.dlg) <= 320"),
        check("actions", L("The buttons are on the right, 8px apart", "Кнопки праворуч, проміжок 8px"), "right(.dlg) - right(.danger) = 24", "left(.danger) - right(.actions button:first-child) = 8"),
        check("danger", L("The delete button is white on `crimson`", "Кнопка видалення: біле на `crimson`"), ".danger { background-color: crimson; color: white }"),
        check("backdrop", L("`::backdrop` darkens the page", "`::backdrop` затемнює сторінку"), "css /::backdrop\\s*\\{[^}]*background/"),
        check("nodisplay", L("`display` isn't set on the dialog itself", "`display` не задано самому діалогу"), "css !/\\.dlg\\s*\\{[^}]*display/"),
      ],
    }),
    quiz("html-quiz", L("Quiz: HTML for CSS", "Квіз: HTML для CSS"), [
      q(
        "button",
        L("A click opens a menu on the same page. Which tag?", "Клік відкриває меню на тій самій сторінці. Який тег?"),
        [
          L("`<button>`", "`<button>`"),
          L("`<div onclick>`", "`<div onclick>`"),
          L("`<a href=\"#\">`", "`<a href=\"#\">`"),
          L("`<span role=\"menu\">`", "`<span role=\"menu\">`"),
        ],
        "a",
      ),
      q(
        "heading",
        L("A section heading looks too big. What do you do?", "Заголовок розділу завеликий. Що робите?"),
        [
          L("Replace it with `<b>`", "Замінюю на `<b>`"),
          L("Resize `h2` in CSS", "Змінюю розмір у CSS"),
          L("Add `<small>`", "Додаю `<small>`"),
          L("Replace it with `h5`", "Замінюю на `h5`"),
        ],
        "b",
        L("Keep `h2` and change its size in CSS", "Лишаю `h2` і змінюю розмір у CSS"),
      ),
      q(
        "details",
        L("How do you style an open `details`?", "Як оформити відкритий `details`?"),
        [
          L("`details:checked`", "`details:checked`"),
          L("`details:active`", "`details:active`"),
          L("`details.open`", "`details.open`"),
          L("`details[open]`", "`details[open]`"),
        ],
        "d",
      ),
      q(
        "dialog",
        L("Why is `dialog { display: flex }` a mistake?", "Чому `dialog { display: flex }` — помилка?"),
        [
          L("It'll be visible even when closed", "Його буде видно й закритим"),
          L("It can't be closed with Esc", "Не закриється через Esc"),
          L("Flex doesn't work in a dialog", "Flex не працює в діалозі"),
          L("It isn't centered any more", "Він більше не по центру"),
        ],
        "a",
      ),
      q(
        "popover",
        L("What closes a `popover` by itself?", "Що саме по собі закриває `popover`?"),
        [
          L("Five seconds of waiting", "П'ять секунд очікування"),
          L("A click outside", "Клік поза ним"),
          L("Moving the mouse away", "Відведення миші"),
          L("The Esc key", "Клавіша Esc"),
        ],
        ["b", "d"],
      ),
      q(
        "wrapper",
        L("In a flex row, all three items suddenly became one column. What's likely?", "У flex-ряді три елементи раптом стали одним стовпцем. Що ймовірно?"),
        [
          L("Flex doesn't support three items", "Flex не підтримує трьох елементів"),
          L("There's no `gap`", "Немає `gap`"),
          L("Someone wrapped them in an extra `div`", "Хтось обгорнув їх зайвим `div`"),
          L("The items have different widths", "Елементи різної ширини"),
        ],
        "c",
      ),
    ]),
  ],
};
