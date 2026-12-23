import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const positioningModule: ModuleDef = {
  slug: "positioning",
  title: L("Positioning and layers", "Позиціонування та шари"),
  slides: [
    lecture("position", L("The position property", "Властивість position")),
    lecture("stacking", L("z-index and stacking contexts", "z-index і контексти накладання")),
    cssPractice({
      slug: "badge-corner",
      title: L("Practice: Badges in the corners", "Практика: Бейджі в кутах"),
      html: `<div class="card">
  <span class="sale">SALE</span>
  <span class="dot"></span>
  <p>Running shoes</p>
</div>
`,
      starter: `.card { width: 240px; height: 160px; margin: 40px; background: lavender; }
.card p { margin: 0; padding: 60px 16px; }
.sale { background: crimson; color: white; padding: 4px 8px; }
.dot { width: 20px; height: 20px; border-radius: 50%; background: red; }
`,
      solution: `.card { width: 240px; height: 160px; margin: 40px; background: lavender; position: relative; }
.card p { margin: 0; padding: 60px 16px; }
.sale { background: crimson; color: white; padding: 4px 8px; position: absolute; top: 0; left: 0; }
.dot { width: 20px; height: 20px; border-radius: 50%; background: red; position: absolute; top: -10px; right: -10px; }
`,
      checks: [
        check("parent", L("The card is the reference for its children", "Картка — точка відліку для дітей"), ".card { position: relative }"),
        check("sale", L("\"SALE\" is exactly in the top left corner", "«SALE» точно в лівому верхньому куті"), "left(.sale) = left(.card)", "top(.sale) = top(.card)"),
        check("dot", L("The dot's center is on the top right corner", "Центр крапки на правому верхньому куті"), "cx(.dot) = right(.card)", "cy(.dot) = top(.card)", "width(.dot) = 20"),
        check("text", L("The text doesn't move", "Текст не зсувається"), "top(.card p) = top(.card)"),
      ],
    }),
    cssPractice({
      slug: "modal-center",
      title: L("Practice: A modal window", "Практика: Модальне вікно"),
      html: `<p>Some page content.</p>
<div class="overlay"></div>
<div class="dialog">
  <button class="close">×</button>
  <h2>Delete the file?</h2>
  <button>Yes, delete</button>
</div>
`,
      starter: `.dialog { background: white; width: 300px; padding: 24px; }
`,
      solution: `.overlay {
  position: fixed;
  inset: 0;
  background: rgb(0 0 0 / 60%);
}
.dialog {
  background: white; width: 300px; padding: 24px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}
.close {
  position: absolute;
  top: 8px;
  right: 8px;
}
`,
      checks: [
        check("overlay", L("The overlay is fixed and covers the window", "Завіса фіксована й накриває вікно"), ".overlay { position: fixed }", "width(.overlay) = vw", "height(.overlay) = vh"),
        check("dark", L("It's half-transparent black", "Вона напівпрозора чорна"), ".overlay { background-color: ~rgba\\(0, 0, 0, 0\\.\\d+\\) }"),
        check("center", L("The dialog is in the center of the window", "Діалог по центру вікна"), ".dialog { position: fixed }", "cx(.dialog) * 2 = vw", "cy(.dialog) * 2 = vh"),
        check("close", L("The cross is 8px from the top right corner of the dialog", "Хрестик за 8px від правого верхнього кута діалогу"), "right(.dialog) - right(.close) = 8", "top(.close) - top(.dialog) = 8"),
      ],
    }),
    cssPractice({
      slug: "sticky-sidebar",
      title: L("Practice: Sticky elements", "Практика: Липкі елементи"),
      html: `<header>Header</header>
<div class="layout">
  <aside>Table of contents</aside>
  <main>A very long article</main>
</div>
`,
      starter: `body { margin: 0; }
header { height: 60px; background: teal; color: white; }
.layout { display: flex; gap: 20px; }
aside { width: 200px; background: lavender; }
main { flex: 1; height: 2000px; background: linear-gradient(white, plum); }
`,
      solution: `body { margin: 0; }
header { height: 60px; background: teal; color: white; position: sticky; top: 0; }
.layout { display: flex; gap: 20px; }
aside { width: 200px; background: lavender; position: sticky; top: 80px; align-self: start; }
main { flex: 1; height: 2000px; background: linear-gradient(white, plum); }
`,
      checks: [
        check("header", L("The header sticks to the top", "Шапка прилипає до верху"), "header { position: sticky; top: 0px }"),
        check("aside", L("The sidebar sticks 80px from the top (60 + 20)", "Панель прилипає за 80px від верху (60 + 20)"), "aside { position: sticky; top: 80px }"),
        check("short", L("The sidebar isn't stretched, so it has room to move", "Панель не розтягнута, тож їй є куди рухатися"), "height(aside) < 300"),
      ],
    }),
    cssPractice({
      slug: "zindex-fix",
      title: L("Practice: Get the menu on top", "Практика: Меню — нагору"),
      html: `<header class="top">
  Menu
  <ul class="drop"><li>Profile</li><li>Settings</li><li>Log out</li></ul>
</header>
<div class="card">I'm a card and I cover the menu</div>
`,
      starter: `.top { position: relative; opacity: 0.99; background: gold; padding: 16px; }
.drop { position: absolute; top: 40px; left: 16px; z-index: 999; background: white; border: 1px solid; margin: 0; padding: 8px 24px; }
.card { position: relative; z-index: 1; background: lightblue; padding: 60px 16px; }
`,
      solution: `.top { position: relative; z-index: 2; background: gold; padding: 16px; }
.drop { position: absolute; top: 40px; left: 16px; z-index: 999; background: white; border: 1px solid; margin: 0; padding: 8px 24px; }
.card { position: relative; z-index: 1; background: lightblue; padding: 60px 16px; }
`,
      checks: [
        check("top", L("The header's context is above the card's (or the header makes no context at all)", "Контекст шапки вище за контекст картки (або шапка взагалі не створює контексту)"), "css /\\.top\\s*\\{(?![^}]*opacity)|\\.top\\s*\\{[^}]*z-index:\\s*([2-9]|\\d\\d)/"),
        check("same", L("The menu is still 999 and the card 1", "У меню досі 999, у картки 1"), ".drop { z-index: 999; position: absolute }", ".card { z-index: 1; position: relative }"),
      ],
    }),
    cssPractice({
      slug: "tooltip-css",
      title: L("Practice: A tooltip", "Практика: Підказка"),
      html: `<p class="space">What does <span class="tip" tabindex="0" data-tip="Cascading Style Sheets">CSS</span> mean?</p>
`,
      starter: `.space { padding-top: 80px; }
.tip { border-bottom: 2px dotted; }
`,
      solution: `.space { padding-top: 80px; }
.tip { border-bottom: 2px dotted; position: relative; }
.tip::after {
  content: attr(data-tip);
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: black;
  color: white;
  padding: 4px 8px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
}
.tip:hover::after,
.tip:focus-visible::after {
  opacity: 1;
}
`,
      checks: [
        check("text", L("The tooltip takes its text from `data-tip`", "Текст підказки береться з `data-tip`"), "css /attr\\(\\s*data-tip\\s*\\)/", ".tip::after { content: \"Cascading Style Sheets\" }"),
        check("place", L("It's positioned relative to the word, black with white text, on one line", "Розміщена відносно слова, чорна з білим текстом, в один рядок"), ".tip { position: relative }", ".tip::after { position: absolute; background-color: black; color: white; white-space: nowrap }"),
        check("above", L("It's above the word (`bottom` is set) and centered", "Вона над словом (задано `bottom`) і по центру"), "css /bottom:/", "css /translate/"),
        check("hidden", L("Invisible at first (`opacity: 0`)", "Спершу невидима (`opacity: 0`)"), ".tip::after { opacity: 0 }"),
        check("hover", L("Visible on hover", "Видима під час наведення"), ".tip:hover::after { opacity: 1 }"),
        check("focus", L("Visible on keyboard focus", "Видима під час фокуса з клавіатури"), ".tip:focus-visible::after { opacity: 1 }"),
      ],
    }),
    quiz("positioning-quiz", L("Quiz: Positioning", "Квіз: Позиціонування"), [
      q(
        "absolute",
        L("What is an `absolute` element positioned against?", "Відносно чого розміщується елемент `absolute`?"),
        [
          L("The previous sibling", "Попереднього сусіда"),
          L("A positioned ancestor", "Позиціонованого предка"),
          L("Always the window", "Завжди вікна"),
          L("Always the parent", "Завжди батька"),
        ],
        "b",
        L("The nearest ancestor whose position isn't `static`", "Найближчого предка з позицією, відмінною від `static`"),
      ),
      q(
        "relative",
        L("An element with `position: relative; top: 20px` moves down. What happens to its old place?", "Елемент із `position: relative; top: 20px` з'їхав униз. Що з його старим місцем?"),
        [
          L("It becomes twice as tall", "Стає вдвічі вищим"),
          L("It stays empty", "Лишається порожнім"),
          L("The parent shrinks", "Батько зменшується"),
          L("The next element takes it", "Його займає наступний елемент"),
        ],
        "b",
      ),
      q(
        "sticky",
        L("`position: sticky` doesn't stick. What can be the reason?", "`position: sticky` не прилипає. Яка може бути причина?"),
        [
          L("`z-index` isn't set", "Не задано `z-index`"),
          L("`top` isn't set", "Не задано `top`"),
          L("The element is a block", "Елемент блоковий"),
          L("An ancestor has `overflow: hidden`", "У предка `overflow: hidden`"),
        ],
        ["b", "d"],
      ),
      q(
        "zstatic",
        L("Does `z-index` work on this block (its parent is an ordinary block)?\n\n```css\n.x { z-index: 10; }\n```", "Чи діє `z-index` на цей блок (його батько — звичайний блок)?\n\n```css\n.x { z-index: 10; }\n```"),
        [
          L("Only above text", "Лише над текстом"),
          L("No, it isn't positioned", "Ні, він не позиціонований"),
          L("Only with `!important`", "Лише з `!important`"),
          L("Yes", "Так"),
        ],
        "b",
      ),
      q(
        "context",
        L("What creates a new stacking context?", "Що створює новий контекст накладання?"),
        [
          L("`opacity: 0.9`", "`opacity: 0.9`"),
          L("`overflow: hidden`", "`overflow: hidden`"),
          L("`transform: scale(1)`", "`transform: scale(1)`"),
          L("`isolation: isolate`", "`isolation: isolate`"),
        ],
        ["a", "c", "d"],
      ),
      q(
        "fixed",
        L("A `fixed` element scrolls with a block. Why?", "Елемент `fixed` їде разом із блоком. Чому?"),
        [
          L("The block is a flex container", "Блок — flex-контейнер"),
          L("The block has `transform`", "У блока є `transform`"),
          L("`fixed` needs `z-index`", "`fixed` потребує `z-index`"),
          L("The block has `overflow: auto`", "У блока `overflow: auto`"),
        ],
        "b",
      ),
      q(
        "inset",
        L("What does it do?\n\n```css\n.x { position: absolute; inset: 0; }\n```", "Що це робить?\n\n```css\n.x { position: absolute; inset: 0; }\n```"),
        [
          L("Hides it", "Ховає його"),
          L("Stretches it over its parent", "Розтягує на всього батька"),
          L("Removes all margins", "Прибирає всі відступи"),
          L("Puts it in the top left corner", "Ставить у лівий верхній кут"),
        ],
        "b",
        L("Stretches the element over its whole positioned parent", "Розтягує елемент на всього позиціонованого батька"),
      ),
      q(
        "toplayer",
        L("What will be above an element with `z-index: 999999`?", "Що буде вище за елемент із `z-index: 999999`?"),
        [
          L("An element with `position: fixed`", "Елемент із `position: fixed`"),
          L("The last element in the HTML", "Останній елемент в HTML"),
          L("A `<dialog>` opened with `showModal()`", "`<dialog>`, відкритий через `showModal()`"),
          L("Nothing", "Ніщо"),
        ],
        "c",
      ),
    ]),
  ],
};
