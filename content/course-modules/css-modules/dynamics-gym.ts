import type { ModuleDef } from "../types";
import { check, cssPractice, L } from "./shared";

export const dynamicsGymModule: ModuleDef = {
  slug: "dynamics-gym",
  title: L("Gym 6: Dynamics 365 screens", "Тренажер 6: екрани Dynamics 365"),
  slides: [
    cssPractice({
      slug: "dyn-process-flow",
      title: L("Practice: A business process flow", "Практика: Business process flow"),
      html: `<ol class="bpf"><li class="done">Qualify</li><li class="active">Develop</li><li>Propose</li><li>Close</li></ol>
`,
      starter: `.bpf { list-style: none; padding: 0; margin: 0; }
`,
      solution: `.bpf { list-style: none; padding: 0; margin: 0; display: flex; gap: 4px; }
.bpf li {
  flex: 1;
  height: 40px;
  display: grid;
  place-items: center;
  background: #edebe9;
  clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 0 100%, 16px 50%);
}
.bpf .done { background: #107c10; color: white; }
.bpf .active { background: #0f6cbd; color: white; }
`,
      checks: [
        check("row", L("Four equal stages in a row, 40px tall, 4px apart", "Чотири рівні етапи в ряд, заввишки 40px, проміжок 4px"), "rows(.bpf li) = 1", "width(.bpf li:nth-child(1)) = width(.bpf li:nth-child(4))", "height(.bpf li) = 40", "left(.bpf li:nth-child(2)) - right(.bpf li:nth-child(1)) = 4"),
        check("arrow", L("Each is an arrow: a polygon of 5 or 6 points", "Кожен — стрілка: багатокутник із 5 або 6 точок"), ".bpf li { clip-path: ~^polygon\\([^,]+(,[^,]+){4,5}\\)$ }"),
        check("colors", L("`#edebe9`; done: white on `#107c10`; active: white on `#0f6cbd`", "`#edebe9`; завершені: біле на `#107c10`; активний: біле на `#0f6cbd`"), ".bpf li:last-child { background-color: #edebe9 }", ".done { background-color: #107c10; color: white }", ".active { background-color: #0f6cbd; color: white }"),
      ],
    }),
    cssPractice({
      slug: "dyn-activity-timeline",
      title: L("Practice: An activity timeline", "Практика: Стрічка активностей"),
      html: `<ul class="tl">
  <li data-type="call"><span class="ico">📞</span><div class="txt"><b>Call with Olena Koval about the renewal of the yearly contract</b><small>Completed</small></div><time>12 May</time></li>
  <li data-type="email"><span class="ico">✉</span><div class="txt"><b>Offer sent</b><small>Sent</small></div><time>10 May</time></li>
  <li data-type="task"><span class="ico">✔</span><div class="txt"><b>Prepare the documents</b><small>Open</small></div><time>2 May</time></li>
</ul>
`,
      starter: `body { margin: 0; font: 14px "Segoe UI", sans-serif; }
`,
      solution: `body { margin: 0; font: 14px "Segoe UI", sans-serif; }
.tl { list-style: none; margin: 0; padding: 0; }
.tl li { display: flex; gap: 12px; align-items: flex-start; padding: 12px; border-bottom: 1px solid #edebe9; }
.ico { flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--c, gray); color: white; }
[data-type="call"] { --c: #107c10; }
[data-type="email"] { --c: #0f6cbd; }
[data-type="task"] { --c: #8764b8; }
.txt { flex: 1; min-width: 0; }
.txt b { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
time { flex: none; }
`,
      checks: [
        check("row", L("Icon, text and date in a row, 12px apart; 12px padding", "Іконка, текст і дата в ряд, проміжок 12px; padding 12px"), "left(.txt) - right(.ico) = 12", ".tl li { padding-top: 12px; padding-left: 12px }"),
        check("icon", L("The icon: a 32px circle that never shrinks", "Іконка: коло 32px, що не стискається"), "@300 width(.ico) = 32", "@300 height(.ico) = 32", ".ico { border-top-left-radius: ~50%|(1[6-9]|[2-9]\\d)px }"),
        check("colors", L("Colors: call `#107c10`, email `#0f6cbd`, task `#8764b8`", "Кольори: call `#107c10`, email `#0f6cbd`, task `#8764b8`"), "[data-type=\"call\"] .ico { background-color: #107c10 }", "[data-type=\"email\"] .ico { background-color: #0f6cbd }", "[data-type=\"task\"] .ico { background-color: #8764b8 }"),
        check("cut", L("The long subject is on one line with \"…\"", "Довга тема в одному рядку з «…»"), "@300 sw(.txt b) > cw(.txt b)", ".txt b { text-overflow: ellipsis }"),
        check("under", L("The status is under the subject", "Статус під темою"), "bottom(.txt b) <= top(.txt small)"),
        check("narrow", L("300px: no sideways scrolling, the date is whole at the right", "300px: без прокрутки вбік, дата ціла праворуч"), "@300 sw(html) <= 300", "@300 rows(time) = 3"),
      ],
    }),
    cssPractice({
      slug: "dyn-readonly-control",
      title: L("Practice: States of a PCF field", "Практика: Стани поля PCF"),
      html: `<div class="contoso-slider"><input type="range"><output>50</output></div>
<div class="contoso-slider is-disabled"><input type="range" disabled><output>50</output></div>
<div class="contoso-slider has-error"><input type="range"><output>120</output><p class="msg">At most 100</p></div>
<p><input type="range" class="alien"> <output class="alien-out">Another control</output></p>
`,
      solution: `.contoso-slider { display: grid; grid-template-columns: 1fr 48px; align-items: center; gap: 8px; max-width: 320px; margin-bottom: 16px; }
.contoso-slider input { accent-color: #0f6cbd; width: 100%; margin: 0; }
.contoso-slider output { text-align: right; font-weight: bold; }
.contoso-slider .msg { grid-column: 1 / -1; margin: 0; color: #b10e1c; }
.contoso-slider.is-disabled { opacity: 0.5; pointer-events: none; }
.contoso-slider.has-error output { color: #b10e1c; }
.contoso-slider.has-error input { accent-color: #b10e1c; }
`,
      checks: [
        check("row", L("The slider and the number in a row; the number takes 48px on the right", "Повзунок і число в ряд; число займає 48px праворуч"), "width(.contoso-slider output) = 48", "right(.contoso-slider output) = right(.contoso-slider)", ".contoso-slider output { text-align: ~right|end; font-weight: 700 }"),
        check("max", L("At most 320px wide", "Завширшки щонайбільше 320px"), "width(.contoso-slider) = 320", "@300 sw(html) <= 300"),
        check("accent", L("The accent color is `#0f6cbd`", "Акцентний колір `#0f6cbd`"), ".contoso-slider:not(.has-error) input { accent-color: #0f6cbd }"),
        check("disabled", L("Read-only: half-transparent and doesn't react", "Лише для читання: напівпрозоре й не реагує"), ".is-disabled { opacity: 0.5; pointer-events: none }"),
        check("error", L("Error: the number and the message are `#b10e1c`, the message takes the whole row", "Помилка: число й повідомлення `#b10e1c`, повідомлення на весь ряд"), ".has-error output { color: #b10e1c }", ".msg { color: #b10e1c }", "width(.msg) = width(.has-error)"),
        check("alien", L("The other control isn't affected", "Чужий контрол не зачеплено"), ".alien { accent-color: auto }", ".alien-out { font-weight: 400; text-align: !right }"),
      ],
    }),
    cssPractice({
      slug: "dyn-portal-form",
      title: L("Practice: A Power Pages form", "Практика: Форма на Power Pages"),
      html: `<form class="case-form">
  <label class="f">First name <input></label>
  <label class="f">Last name <input></label>
  <label class="f">Email <input type="email"></label>
  <label class="f">Priority <select><option>Normal</option></select></label>
  <label class="f wide">Description <textarea rows="4"></textarea></label>
  <div class="wide buttons"><button type="button">Cancel</button><button class="main">Submit</button></div>
</form>
`,
      starter: `* { box-sizing: border-box; }
`,
      solution: `* { box-sizing: border-box; }
.case-form { display: grid; gap: 16px; max-width: 720px; margin-inline: auto; }
.f { display: grid; gap: 4px; align-content: start; }
.f :is(input, select, textarea) { width: 100%; min-height: 40px; font: inherit; padding: 8px; border: 1px solid #8a8886; border-radius: 4px; }
.f :focus-visible { outline: 2px solid #0f6cbd; outline-offset: 1px; }
.buttons { display: flex; justify-content: flex-end; gap: 8px; }
.buttons button { min-height: 40px; padding: 0 20px; }
.main { background: #0f6cbd; color: white; border: 0; }
@media (min-width: 600px) {
  .case-form { grid-template-columns: 1fr 1fr; }
  .wide { grid-column: 1 / -1; }
}
`,
      checks: [
        check("two", L("From 600px: two equal columns, 16px apart; the form is at most 720px and centered", "Від 600px: дві рівні колонки, проміжок 16px; форма щонайбільше 720px, по центру"), "top(.f:nth-child(1)) = top(.f:nth-child(2))", "width(.f:nth-child(1)) = width(.f:nth-child(2))", "left(.f:nth-child(2)) - right(.f:nth-child(1)) = 16", "width(.case-form) = 720", "cx(.case-form) = cx(body)"),
        check("wide", L("`.wide` takes the whole row", "`.wide` займає весь ряд"), "width(.f.wide) = width(.case-form)"),
        check("one", L("400px: one column, no sideways scrolling", "400px: один стовпець, без прокрутки вбік"), "@400 cols(.f) = 1", "@400 sw(html) <= 400"),
        check("fields", L("Labels above the fields; fields are full width and at least 40px tall", "Підписи над полями; поля на всю ширину й заввишки від 40px"), "width(.f input) = width(.f)", "width(.f select) = width(.f)", "height(.f input) >= 40", "height(.f select) >= 40"),
        check("focus", L("A visible focus on the fields", "Видимий фокус на полях"), ".f input:focus-visible { outline-style: solid; outline-width: >=2px }"),
        check("buttons", L("The buttons are on the right; the main one is white on `#0f6cbd`", "Кнопки праворуч; головна — біле на `#0f6cbd`"), "right(.main) = right(.case-form)", ".main { background-color: #0f6cbd; color: white }"),
      ],
    }),
    cssPractice({
      slug: "dyn-command-bar",
      title: L("Practice: A command bar", "Практика: Панель команд"),
      html: `<div class="cmd">
  <div class="list"><button>＋ New</button><button>💾 Save</button><i class="sep"></i><button>🗑 Delete</button><button>⟳ Refresh</button><i class="sep"></i><button>✉ Email a link</button><button>▶ Run report</button></div>
  <input class="find" placeholder="Search">
</div>
`,
      starter: `* { box-sizing: border-box; }
.cmd button { border: 0; background: none; padding: 0 12px; white-space: nowrap; }
`,
      solution: `* { box-sizing: border-box; }
.cmd { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 8px; border-bottom: 1px solid #e1dfdd; }
.list { display: flex; align-items: center; flex: 1; min-width: 0; height: 100%; overflow-x: auto; scrollbar-width: none; }
.cmd button { border: 0; background: none; padding: 0 12px; white-space: nowrap; height: 100%; }
.cmd button:hover { background: #f3f2f1; }
.sep { flex: none; width: 1px; height: 24px; background: #c8c6c4; }
.find { flex: none; width: 120px; }
`,
      checks: [
        check("bar", L("The bar is 44px tall; everything is in one row, vertically centered", "Панель заввишки 44px; усе в одному ряду, по центру вертикалі"), "height(.cmd) = 44", "rows(.list button) = 1", "cy(.find) = cy(.list)"),
        check("sep", L("Separators: 1×24px, `#c8c6c4`", "Роздільники: 1×24px, `#c8c6c4`"), "width(.sep) = 1", "height(.sep) = 24", ".sep { background-color: #c8c6c4 }"),
        check("hover", L("Buttons are as tall as the bar and turn `#f3f2f1` on hover", "Кнопки на всю висоту панелі, під час наведення `#f3f2f1`"), "height(.list button) >= 42", ".list button:hover { background-color: #f3f2f1 }"),
        check("find", L("The search is 120px at the right edge (8px padding)", "Пошук 120px біля правого краю (padding 8px)"), "width(.find) = 120", "right(.cmd) - right(.find) = 8"),
        check("narrow", L("400px: the commands scroll, the search is in place, the page doesn't move", "400px: команди прокручуються, пошук на місці, сторінка не рухається"), "@400 sw(.list) > cw(.list)", "@400 width(.find) = 120", "@400 sw(html) <= 400"),
      ],
    }),
    cssPractice({
      slug: "dyn-theme-tokens",
      title: L("Practice: Follow the form's theme", "Практика: За темою форми"),
      html: `<div class="host" style="--colorBrandBackground: #742774; --colorNeutralForeground1: #242424; --borderRadiusMedium: 4px">
  <div class="contoso-card"><b>With a theme</b><button>Open</button></div>
</div>
<div class="host-old">
  <div class="contoso-card"><b>Without a theme</b><button>Open</button></div>
</div>
`,
      solution: `.contoso-card {
  padding: 16px;
  margin-bottom: 16px;
  color: var(--colorNeutralForeground1, black);
  border: 1px solid silver;
  border-radius: var(--borderRadiusMedium, 8px);
}
.contoso-card button {
  background: var(--colorBrandBackground, #0f6cbd);
  color: white;
  border: 0;
  padding: 8px 16px;
  border-radius: var(--borderRadiusMedium, 8px);
}
`,
      checks: [
        check("theme", L("With a theme: the button is `#742774`, the text `#242424`, corners 4px", "З темою: кнопка `#742774`, текст `#242424`, кути 4px"), ".host button { background-color: #742774; border-top-left-radius: 4px }", ".host .contoso-card { color: #242424; border-top-left-radius: 4px }"),
        check("old", L("Without one: `#0f6cbd`, `black`, 8px", "Без теми: `#0f6cbd`, `black`, 8px"), ".host-old button { background-color: #0f6cbd; border-top-left-radius: 8px }", ".host-old .contoso-card { color: black; border-top-left-radius: 8px }"),
        check("vars", L("The colors come from variables with spare values", "Кольори беруться зі змінних із запасними значеннями"), "css /var\\(\\s*--colorBrandBackground\\s*,/", "css /var\\(\\s*--colorNeutralForeground1\\s*,/"),
        check("honest", L("`.host` and `.host-old` aren't mentioned", "`.host` і `.host-old` не згадано"), "css !/\\.host/"),
      ],
    }),
  ],
};
