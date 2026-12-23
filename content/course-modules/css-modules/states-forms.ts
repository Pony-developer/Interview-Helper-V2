import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const statesFormsModule: ModuleDef = {
  slug: "states-forms",
  title: L("States and forms", "Стани та форми"),
  slides: [
    lecture("interactive-states", L("Hover, focus and others", "Hover, focus та інші")),
    lecture("styling-forms", L("Styling forms", "Оформлення форм")),
    cssPractice({
      slug: "button-states",
      title: L("Practice: All button states", "Практика: Усі стани кнопки"),
      html: `<button class="btn">Save</button>
<button class="btn" disabled>Unavailable</button>
`,
      starter: `.btn { background: seagreen; color: white; border: 0; padding: 12px 24px; }
`,
      solution: `.btn { background: seagreen; color: white; border: 0; padding: 12px 24px; cursor: pointer; }
.btn:hover { background: darkgreen; }
.btn:focus-visible { outline: 3px solid gold; outline-offset: 2px; }
.btn:active { transform: translateY(2px); }
.btn:disabled { background: silver; cursor: not-allowed; }
`,
      checks: [
        check("hover", L("Hover: `darkgreen` background", "Наведення: тло `darkgreen`"), ".btn:not([disabled]):hover { background-color: darkgreen }", ".btn:not([disabled]) { background-color: seagreen }"),
        check("pointer", L("The cursor is a pointer", "Курсор — «рука»"), ".btn:not([disabled]) { cursor: pointer }"),
        check("focus", L("Keyboard focus: a 3px solid `gold` outline, 2px away", "Фокус із клавіатури: обведення 3px solid `gold` на відстані 2px"), ".btn:not([disabled]):focus-visible { outline-width: 3px; outline-style: solid; outline-color: gold; outline-offset: 2px }"),
        check("active", L("Pressed: moves down 2px with `transform`", "Натискання: зсув униз на 2px через `transform`"), ".btn:not([disabled]):active { transform: translateY(2px) }"),
        check("disabled", L("Disabled: `silver`, `not-allowed` cursor, even on hover", "Вимкнена: `silver`, курсор `not-allowed`, навіть під час наведення"), ".btn[disabled] { background-color: silver; cursor: not-allowed }", ".btn[disabled]:hover { background-color: silver }"),
        check("size", L("The size doesn't change on hover", "Розмір під час наведення не змінюється"), "num(.btn:hover, width) = num(.btn, width)", "num(.btn:hover, height) = num(.btn, height)"),
      ],
    }),
    cssPractice({
      slug: "form-field",
      title: L("Practice: A form that helps", "Практика: Форма, що допомагає"),
      html: `<form class="form">
  <p class="field"><label for="n">Name</label><input id="n" required></p>
  <p class="field"><label for="e">Email</label><input id="e" type="email" required></p>
  <p class="field"><label for="c">Comment</label><textarea id="c"></textarea></p>
  <button>Send</button>
</form>
`,
      starter: `.form { width: 320px; font-size: 16px; }
`,
      solution: `.form { width: 320px; font-size: 16px; }
.field { display: grid; gap: 4px; margin: 0 0 16px; }
.field input, .field textarea, .form button { font: inherit; }
.field input, .field textarea {
  padding: 10px 12px;
  border: 2px solid silver;
  border-radius: 8px;
}
.field :is(input, textarea):focus-visible {
  outline: none;
  border-color: teal;
}
.field:has(:required) label::after {
  content: " *";
  color: crimson;
}
.form button { width: 100%; padding: 12px; }
`,
      checks: [
        check("field", L("The label is above the field, the field is full width", "Підпис над полем, поле на всю ширину"), "bottom(.field label) <= top(#n)", "width(#n) = 320", "width(#c) = 320"),
        check("look", L("Fields: 2px `silver` border, 8px corners, the form's 16px font", "Поля: рамка 2px `silver`, кути 8px, шрифт форми 16px"), ".field input { border-top-width: 2px; border-top-color: silver; border-top-left-radius: 8px; font-size: 16px }", ".field textarea { border-top-color: silver; font-size: 16px }"),
        check("focus", L("On focus the border becomes `teal`", "Під час фокуса рамка стає `teal`"), "#n:focus-visible { border-top-color: teal }", "#c:focus-visible { border-top-color: teal }"),
        check("star", L("Required labels end with a `crimson` ` *`", "Підписи обов'язкових полів закінчуються `crimson` ` *`"), ".field:has([required]) label::after { content: \" *\"; color: crimson }"),
        check("nostar", L("Comment has no star", "Comment без зірочки"), "label[for=c]::after { content: none }"),
        check("button", L("The button is full width", "Кнопка на всю ширину"), "width(.form button) = 320"),
      ],
    }),
    cssPractice({
      slug: "custom-checkbox",
      title: L("Practice: Your own checkbox", "Практика: Власний прапорець"),
      html: `<p><label><input type="checkbox" class="check off"> Off</label></p>
<p><label><input type="checkbox" class="check on" checked> On</label></p>
<p><label><input type="checkbox" class="check dis" disabled> Disabled</label></p>
`,
      solution: `.check {
  appearance: none;
  box-sizing: border-box;
  width: 24px;
  height: 24px;
  margin: 0;
  border: 2px solid gray;
  border-radius: 6px;
  vertical-align: middle;
  display: inline-grid;
  place-content: center;
}
.check:checked {
  background: seagreen;
  border-color: seagreen;
}
.check:checked::before {
  content: "✓";
  color: white;
  font-weight: bold;
}
.check:focus-visible {
  outline: 2px solid gold;
  outline-offset: 2px;
}
.check:disabled { opacity: 0.4; }
`,
      checks: [
        check("box", L("24×24px, a 2px `gray` border, 6px corners, no system look", "24×24px, рамка 2px `gray`, кути 6px, без системного вигляду"), ".off { appearance: none; border-top-width: 2px; border-top-style: solid; border-top-color: gray; border-top-left-radius: 6px }", "width(.off) = 24", "height(.off) = 24"),
        check("on", L("Checked: `seagreen` background and border", "Позначений: тло й рамка `seagreen`"), ".on { background-color: seagreen; border-top-color: seagreen }"),
        check("mark", L("A white `✓` inside", "Усередині біла `✓`"), ".on::before { content: \"✓\"; color: white }", ".off::before { content: !\"✓\" }"),
        check("focus", L("A visible outline on keyboard focus", "Видиме обведення під час фокуса з клавіатури"), ".off:focus-visible { outline-style: solid; outline-width: >=2px }"),
        check("disabled", L("A disabled one is faded (`opacity` under 0.6)", "Вимкнений — блідий (`opacity` менше 0.6)"), ".dis { opacity: <0.6 }"),
      ],
    }),
    cssPractice({
      slug: "toggle-switch",
      title: L("Practice: A toggle switch", "Практика: Перемикач"),
      html: `<p><input type="checkbox" class="switch off" aria-label="Wi-Fi"></p>
<p><input type="checkbox" class="switch on" aria-label="Bluetooth" checked></p>
`,
      solution: `.switch {
  appearance: none;
  position: relative;
  width: 56px;
  height: 32px;
  margin: 0;
  border-radius: 999px;
  background: silver;
  cursor: pointer;
  transition: background 0.2s;
}
.switch::before {
  content: "";
  position: absolute;
  top: 4px;
  left: 4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  transition: transform 0.2s;
}
.switch:checked { background: seagreen; }
.switch:checked::before { transform: translateX(24px); }
`,
      checks: [
        check("pill", L("A 56×32px `silver` pill", "«Пігулка» 56×32px `silver`"), "width(.off) = 56", "height(.off) = 32", ".off { background-color: silver; appearance: none; border-top-left-radius: >=16px }"),
        check("knob", L("A 24px white round knob, 4px from the edges", "Біла кругла ручка 24px, за 4px від країв"), ".off::before { width: 24px; height: 24px; top: 4px; left: 4px; background-color: white; position: absolute }"),
        check("on", L("On: `seagreen`, the knob moves 24px with `transform`", "Увімкнено: `seagreen`, ручка зсувається на 24px через `transform`"), ".on { background-color: seagreen }", ".on::before { transform: translateX(24px) }"),
        check("smooth", L("The knob moves smoothly (`transition`)", "Ручка рухається плавно (`transition`)"), ".off::before { transition-duration: >0.05s }"),
      ],
    }),
    quiz("states-quiz", L("Quiz: States and forms", "Квіз: Стани та форми"), [
      q(
        "fv",
        L("How is `:focus-visible` different from `:focus`?", "Чим `:focus-visible` відрізняється від `:focus`?"),
        [
          L("It's mainly for keyboards", "Він для клавіатури"),
          L("It includes children", "Враховує дітей"),
          L("It works only on inputs", "Працює лише на полях"),
          L("It's an older name", "Це стара назва"),
        ],
        "a",
        L("It's for focus that should be shown, e.g. from the keyboard", "Для фокуса, який варто показати, наприклад із клавіатури"),
      ),
      q(
        "outline",
        L("What's wrong here?\n\n```css\nbutton:focus { outline: none; }\n```", "Що тут не так?\n\n```css\nbutton:focus { outline: none; }\n```"),
        [
          L("The button can't be clicked", "Кнопку не натиснути"),
          L("The focus can't be seen", "Не видно фокуса"),
          L("Nothing", "Нічого"),
          L("`outline` doesn't exist", "`outline` не існує"),
        ],
        "b",
        L("Keyboard users can't see where the focus is", "Користувачі клавіатури не бачать, де фокус"),
      ),
      q(
        "lvha",
        L("Why does the hover color not work?\n\n```css\na:hover { color: red; }\na:link, a:visited { color: blue; }\n```", "Чому колір під час наведення не працює?\n\n```css\na:hover { color: red; }\na:link, a:visited { color: blue; }\n```"),
        [
          L("`:visited` links can't change", "Відвідані посилання не змінюються"),
          L("The second rule comes later", "Друге правило стоїть пізніше"),
          L("`:link` is stronger", "`:link` сильніший"),
          L("`:hover` works only on buttons", "`:hover` працює лише на кнопках"),
        ],
        "b",
        L("The second rule has the same specificity and comes later", "Друге правило має ту саму специфічність і стоїть пізніше"),
      ),
      q(
        "has",
        L("What does `form:has(:invalid) button` find?", "Що знайде `form:has(:invalid) button`?"),
        [
          L("A button in a form with an invalid field", "Кнопку у формі з хибним полем"),
          L("A form with an invalid button", "Форму з хибною кнопкою"),
          L("An invalid button", "Хибну кнопку"),
          L("All invalid fields", "Усі хибні поля"),
        ],
        "a",
      ),
      q(
        "userinvalid",
        L("Why is `:user-invalid` nicer than `:invalid`?", "Чим `:user-invalid` приємніший за `:invalid`?"),
        [
          L("It checks the data on the server", "Перевіряє дані на сервері"),
          L("It shows a message", "Показує повідомлення"),
          L("It waits for the user's input", "Чекає на дії людини"),
          L("It works without `required`", "Працює без `required`"),
        ],
        "c",
        L("It waits until the user has filled in the field", "Чекає, поки користувач заповнить поле"),
      ),
      q(
        "accent",
        L("What does `accent-color: teal` do?", "Що робить `accent-color: teal`?"),
        [
          L("Colors the text of links", "Фарбує текст посилань"),
          L("Colors the selected text", "Фарбує виділений текст"),
          L("Colors checkboxes and sliders", "Фарбує прапорці та повзунки"),
          L("Sets the hover color", "Задає колір під час наведення"),
        ],
        "c",
        L("Colors checkboxes, radio buttons, sliders and progress bars", "Фарбує прапорці, перемикачі, повзунки та смуги поступу"),
      ),
      q(
        "appearance",
        L("Why use `appearance: none` on a checkbox instead of a `div`?", "Чому `appearance: none` на прапорці краще за `div`?"),
        [
          L("A `div` can't be square", "`div` не може бути квадратним"),
          L("The keyboard keeps working", "Клавіатура працює далі"),
          L("It loads faster", "Швидше завантажується"),
          L("A `div` can't be colored", "`div` не можна пофарбувати"),
        ],
        "b",
        L("Keyboard and screen readers keep working", "Клавіатура й екранні читачі працюють далі"),
      ),
    ]),
  ],
};
