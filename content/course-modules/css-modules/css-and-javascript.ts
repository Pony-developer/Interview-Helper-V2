import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const cssAndJavascriptModule: ModuleDef = {
  slug: "css-and-javascript",
  title: L("CSS and JavaScript", "CSS і JavaScript"),
  slides: [
    lecture("css-js-states", L("States: classes, attributes, variables", "Стани: класи, атрибути, змінні")),
    lecture("css-js-measure", L("Measuring, events and media queries in JS", "Вимірювання, події та медіазапити в JS")),
    cssPractice({
      slug: "aria-states",
      title: L("Practice: Style ARIA states", "Практика: Оформіть стани ARIA"),
      html: `<button aria-expanded="true">Open <span class="arrow">▼</span></button>
<button aria-expanded="false">Closed <span class="arrow">▼</span></button>
<div role="tablist"><button role="tab" aria-selected="true">One</button><button role="tab" aria-selected="false">Two</button></div>
<input aria-invalid="true" value="wrong"> <input value="fine">
<section aria-busy="true">Loading…</section>
`,
      starter: `.arrow { display: inline-block; }
`,
      solution: `.arrow { display: inline-block; transition: transform 200ms; }
[aria-expanded="true"] .arrow { transform: rotate(180deg); }
[aria-selected="true"] { font-weight: bold; border-bottom: 3px solid teal; }
[aria-invalid="true"] { border: 2px solid crimson; }
[aria-busy="true"] { opacity: 0.5; pointer-events: none; }
`,
      checks: [
        check("arrow", L("The arrow of the open button is turned by 180° with `transform`", "Стрілку відкритої кнопки повернуто на 180° через `transform`"), "[aria-expanded=\"true\"] .arrow { transform: rotate(180deg) }", "[aria-expanded=\"false\"] .arrow { transform: none }"),
        check("tab", L("The selected tab is bold with a 3px solid `teal` line below", "Обрана вкладка жирна, з лінією 3px solid `teal` знизу"), "[aria-selected=\"true\"] { font-weight: 700; border-bottom-width: 3px; border-bottom-color: teal; border-bottom-style: solid }", "[aria-selected=\"false\"] { font-weight: 400 }"),
        check("invalid", L("The invalid field has a 2px `crimson` border", "Хибне поле має рамку 2px `crimson`"), "[aria-invalid] { border-top-width: 2px; border-top-color: crimson }", "input:not([aria-invalid]) { border-top-color: !crimson }"),
        check("busy", L("The busy section is half-transparent and can't be clicked", "Зайнята секція напівпрозора й не клікається"), "[aria-busy] { opacity: 0.5; pointer-events: none }"),
      ],
    }),
    cssPractice({
      slug: "data-status",
      title: L("Practice: Data attributes", "Практика: Атрибути data"),
      html: `<ul>
  <li class="order" data-status="new">Order 1 <span class="badge" data-count="2">2</span></li>
  <li class="order" data-status="paid">Order 2 <span class="badge" data-count="0">0</span></li>
  <li class="order" data-status="cancelled">Order 3 <span class="badge" data-count="5">5</span></li>
</ul>
`,
      starter: `.order { list-style: none; padding: 12px; margin-bottom: 8px; background: whitesmoke; }
`,
      solution: `.order { list-style: none; padding: 12px; margin-bottom: 8px; background: whitesmoke; border-left: 6px solid gray; }
.order[data-status="new"] { border-left-color: steelblue; }
.order[data-status="paid"] { border-left-color: seagreen; }
.order[data-status="cancelled"] { border-left-color: crimson; text-decoration: line-through; }
.order::after { content: attr(data-status); float: right; text-transform: uppercase; }
.badge[data-count="0"] { display: none; }
`,
      checks: [
        check("borders", L("A 6px left border: new `steelblue`, paid `seagreen`, cancelled `crimson`", "Ліва рамка 6px: new `steelblue`, paid `seagreen`, cancelled `crimson`"), "[data-status=\"new\"] { border-left-width: 6px; border-left-style: solid; border-left-color: steelblue }", "[data-status=\"paid\"] { border-left-color: seagreen }", "[data-status=\"cancelled\"] { border-left-color: crimson }"),
        check("strike", L("Only the cancelled order is crossed out", "Закреслене лише скасоване замовлення"), "[data-status=\"cancelled\"] { text-decoration-line: line-through }", "[data-status=\"new\"] { text-decoration-line: none }"),
        check("text", L("`::after` shows the status from the attribute in capitals", "`::after` показує статус з атрибута великими літерами"), "[data-status=\"paid\"]::after { content: \"paid\"; text-transform: uppercase }", "css /attr\\(\\s*data-status/"),
        check("badge", L("A badge with zero is hidden, the others aren't", "Лічильник із нулем сховано, інші ні"), "[data-count=\"0\"] { display: none }", "[data-count=\"2\"] { display: !none }"),
      ],
    }),
    quiz("css-js-quiz", L("Quiz: CSS and JavaScript", "Квіз: CSS і JavaScript"), [
      q(
        "best",
        L("What's the best way to open a menu from a script?", "Як найкраще відкрити меню зі скрипту?"),
        [
          L("`menu.innerHTML += \"<style>…\"`", "`menu.innerHTML += \"<style>…\"`"),
          L("`menu.classList.add(\"is-open\")`", "`menu.classList.add(\"is-open\")`"),
          L("`document.styleSheets[0].insertRule(…)`", "`document.styleSheets[0].insertRule(…)`"),
          L("`menu.style.display = \"block\"`", "`menu.style.display = \"block\"`"),
        ],
        "b",
      ),
      q(
        "computed",
        L("`.box { color: red }` is in a CSS file. What does `box.style.color` return?", "`.box { color: red }` у файлі CSS. Що поверне `box.style.color`?"),
        [
          L("An empty string", "Порожній рядок"),
          L("`\"rgb(255, 0, 0)\"`", "`\"rgb(255, 0, 0)\"`"),
          L("`\"red\"`", "`\"red\"`"),
          L("`undefined`", "`undefined`"),
        ],
        "a",
      ),
      q(
        "setvar",
        L("How do you set the variable `--x` from JavaScript?", "Як задати змінну `--x` з JavaScript?"),
        [
          L("`el.setVar(\"--x\", 10)`", "`el.setVar(\"--x\", 10)`"),
          L("`el.style.--x = \"10px\"`", "`el.style.--x = \"10px\"`"),
          L("`el.style.x = \"10px\"`", "`el.style.x = \"10px\"`"),
          L("`el.style.setProperty(…)`", "`el.style.setProperty(…)`"),
        ],
        "d",
        L("`el.style.setProperty(\"--x\", \"10px\")`", "`el.style.setProperty(\"--x\", \"10px\")`"),
      ),
      q(
        "thrash",
        L("What is layout thrashing?", "Що таке layout thrashing?"),
        [
          L("Too many CSS files", "Забагато файлів CSS"),
          L("An animation that's too fast", "Надто швидка анімація"),
          L("Mixing style writes and reads", "Чергування запису й читання"),
          L("A broken grid", "Зламана сітка"),
        ],
        "c",
        L("Alternating writes of styles and reads of sizes in a loop", "Почергові запис стилів і читання розмірів у циклі"),
      ),
      q(
        "cut",
        L("How do you find out that text is cut off by an ellipsis?", "Як дізнатися, що текст обрізано трьома крапками?"),
        [
          L("`el.isTruncated`", "`el.isTruncated`"),
          L("`el.scrollWidth > el.clientWidth`", "`el.scrollWidth > el.clientWidth`"),
          L("`el.offsetWidth > window.innerWidth`", "`el.offsetWidth > window.innerWidth`"),
          L("`el.textContent.endsWith(\"…\")`", "`el.textContent.endsWith(\"…\")`"),
        ],
        "b",
      ),
      q(
        "end",
        L("Why is it risky to remove an element only in `transitionend`?", "Чому ризиковано видаляти елемент лише в `transitionend`?"),
        [
          L("It works only in Chrome", "Працює лише в Chrome"),
          L("The event may never come", "Події може не бути"),
          L("It's deprecated", "Вона застаріла"),
          L("It comes too early", "Вона надходить зарано"),
        ],
        "b",
        L("If the transition is off, the event never comes", "Якщо перехід вимкнено, події не буде"),
      ),
    ]),
  ],
};
