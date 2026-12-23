import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const accessibilityModule: ModuleDef = {
  slug: "accessibility",
  title: L("Accessibility for JavaScript developers", "Доступність для JavaScript-розробника"),
  slides: [
    lecture("a11y-basics", L("Who uses your page, and how", "Хто і як користується вашою сторінкою")),
    lecture("a11y-keyboard", L("Keyboard and focus management", "Клавіатура та керування фокусом")),
    jsPractice({
      slug: "roving-focus",
      title: L("Practice: Keyboard in a list of tabs", "Практика: Клавіатура у вкладках"),
      starter: `function tabsKeydown(state, key) {
  if (key === "ArrowRight") return { ...state, focused: state.focused + 1 };
  return state;
}

const tabs = [{ label: "Profile" }, { label: "Billing", disabled: true }, { label: "Security" }, { label: "Logs" }];
let state = { tabs, focused: 0, selected: 0 };
for (const key of ["ArrowRight", "ArrowRight", "Enter", "ArrowRight", "ArrowLeft", "ArrowLeft", "End", " ", "Home", "Tab"]) {
  const next = tabsKeydown(state, key);
  console.log(key.padEnd(10), "focus:", next.tabs[next.focused].label.padEnd(8), "selected:", next.tabs[next.selected].label, next === state ? "(same)" : "");
  state = next;
}
console.log(Object.isFrozen(tabs) || tabs.length);
`,
      solution: `function tabsKeydown(state, key) {
  const { tabs, focused } = state;
  const enabled = tabs.map((t, i) => (t.disabled ? -1 : i)).filter((i) => i !== -1);
  const step = (dir) => {
    let i = focused;
    do i = (i + dir + tabs.length) % tabs.length;
    while (tabs[i].disabled);
    return i;
  };

  switch (key) {
    case "ArrowRight":
      return { ...state, focused: step(1) };
    case "ArrowLeft":
      return { ...state, focused: step(-1) };
    case "Home":
      return { ...state, focused: enabled[0] };
    case "End":
      return { ...state, focused: enabled.at(-1) };
    case "Enter":
    case " ":
      return { ...state, selected: focused };
    default:
      return state;
  }
}

const tabs = [{ label: "Profile" }, { label: "Billing", disabled: true }, { label: "Security" }, { label: "Logs" }];
let state = { tabs, focused: 0, selected: 0 };
for (const key of ["ArrowRight", "ArrowRight", "Enter", "ArrowRight", "ArrowLeft", "ArrowLeft", "End", " ", "Home", "Tab"]) {
  const next = tabsKeydown(state, key);
  console.log(key.padEnd(10), "focus:", next.tabs[next.focused].label.padEnd(8), "selected:", next.tabs[next.selected].label, next === state ? "(same)" : "");
  state = next;
}
console.log(Object.isFrozen(tabs) || tabs.length);
`,
      expectedOutput: "ArrowRight focus: Security selected: Profile \nArrowRight focus: Logs     selected: Profile \nEnter      focus: Logs     selected: Logs \nArrowRight focus: Profile  selected: Logs \nArrowLeft  focus: Logs     selected: Logs \nArrowLeft  focus: Security selected: Logs \nEnd        focus: Logs     selected: Logs \n           focus: Logs     selected: Logs \nHome       focus: Profile  selected: Logs \nTab        focus: Profile  selected: Logs (same)\n4\n",
    }),
    jsPractice({
      slug: "focus-trap",
      title: L("Practice: A focus trap", "Практика: Пастка фокуса"),
      starter: `function focusable(elements) {
  return elements.map((e) => e.id);
}

function nextFocus(elements, current, shift) {
  return current;
}

const page = [
  { id: "logo", tag: "a" },
  { id: "title", tag: "h1", tabindex: -1 },
  { id: "card", tag: "div", tabindex: 0 },
  { id: "skip", tag: "a", tabindex: 1 },
  { id: "old", tag: "button", disabled: true },
  { id: "menu", tag: "div" },
  { id: "name", tag: "input", dialog: true },
  { id: "ghost", tag: "button", hidden: true, dialog: true },
  { id: "save", tag: "button", dialog: true },
  { id: "cancel", tag: "button", dialog: true },
];
console.log(focusable(page));
console.log(nextFocus(page, "logo", false), nextFocus(page, "skip", true), nextFocus(page, "cancel", false));
console.log(nextFocus(page, "cancel", false, true), nextFocus(page, "name", true));
`,
      solution: `const NATIVE = new Set(["a", "button", "input", "select", "textarea"]);

function focusable(elements) {
  const reachable = elements.filter((e) => {
    if (e.disabled || e.hidden) return false;
    if (e.tabindex !== undefined) return e.tabindex >= 0;
    return NATIVE.has(e.tag);
  });
  const positive = reachable.filter((e) => e.tabindex > 0).sort((a, b) => a.tabindex - b.tabindex);
  const rest = reachable.filter((e) => !(e.tabindex > 0));
  return [...positive, ...rest].map((e) => e.id);
}

function nextFocus(elements, current, shift) {
  const inDialog = elements.find((e) => e.id === current)?.dialog;
  const scope = inDialog ? elements.filter((e) => e.dialog) : elements;
  const order = focusable(scope);
  const i = order.indexOf(current);
  const step = shift ? -1 : 1;
  return order[(i + step + order.length) % order.length];
}

const page = [
  { id: "logo", tag: "a" },
  { id: "title", tag: "h1", tabindex: -1 },
  { id: "card", tag: "div", tabindex: 0 },
  { id: "skip", tag: "a", tabindex: 1 },
  { id: "old", tag: "button", disabled: true },
  { id: "menu", tag: "div" },
  { id: "name", tag: "input", dialog: true },
  { id: "ghost", tag: "button", hidden: true, dialog: true },
  { id: "save", tag: "button", dialog: true },
  { id: "cancel", tag: "button", dialog: true },
];
console.log(focusable(page));
console.log(nextFocus(page, "logo", false), nextFocus(page, "skip", true), nextFocus(page, "cancel", false));
console.log(nextFocus(page, "cancel", false, true), nextFocus(page, "name", true));
`,
      expectedOutput: "[ 'skip', 'logo', 'card', 'name', 'save', 'cancel' ]\ncard cancel name\nname cancel\n",
    }),
    quiz("a11y-quiz", L("Quiz: Accessibility", "Квіз: Доступність"), [
      q(
        "native",
        L("What is the best way to make a clickable \"Delete\" control?", "Як найкраще зробити клікабельний елемент «Видалити»?"),
        [
          L("`<span class=\"btn\">Delete</span>`", "`<span class=\"btn\">Delete</span>`"),
          L("`<div onclick=\"remove()\">Delete</div>`", "`<div onclick=\"remove()\">Delete</div>`"),
          L("`<button>Delete</button>`", "`<button>Delete</button>`"),
          L("`<div role=\"button\" onclick=\"remove()\">Delete</div>`", "`<div role=\"button\" onclick=\"remove()\">Delete</div>`"),
        ],
        "c",
      ),
      q(
        "aria-behaviour",
        L("What does `role=\"button\"` on a `<div>` add?", "Що додає `role=\"button\"` до `<div>`?"),
        [
          L("Only a spoken role", "Лише оголошення «кнопка»"),
          L("Nothing at all", "Зовсім нічого"),
          L("Full button behaviour", "Повну поведінку кнопки"),
          L("Styles of a button", "Стилі кнопки"),
        ],
        "a",
        L("Only the announcement \"button\": no focus and no reaction to Enter", "Лише оголошення «кнопка»: ні фокуса, ні реакції на Enter"),
      ),
      q(
        "live",
        L("How do you let a screen reader announce \"Saved\" without moving the focus?", "Як дати програмі читання з екрана оголосити «Збережено», не переносячи фокус?"),
        [
          L("Use `role=\"status\"`", "Через `role=\"status\"`"),
          L("Change `document.title`", "Змінити `document.title`"),
          L("`alert(\"Saved\")`", "`alert(\"Saved\")`"),
          L("`console.log(\"Saved\")`", "`console.log(\"Saved\")`"),
        ],
        "a",
        L("Put the text into an element with `role=\"status\"` / `aria-live=\"polite\"`", "Записати текст в елемент із `role=\"status\"` / `aria-live=\"polite\"`"),
      ),
      q(
        "tabindex",
        L("Which `tabindex` takes an element out of the Tab order but lets you focus it from code?", "Який `tabindex` прибирає елемент із порядку Tab, але дозволяє фокусувати його з коду?"),
        [
          L("`0`", "`0`"),
          L("`1`", "`1`"),
          L("`999`", "`999`"),
          L("`-1`", "`-1`"),
        ],
        "d",
      ),
      q(
        "dialog-close",
        L("A dialog has been closed. Where should the focus go?", "Діалог закрили. Куди має перейти фокус?"),
        [
          L("Nowhere", "Нікуди"),
          L("To the first link of the page", "На перше посилання сторінки"),
          L("To the top of the page", "На початок сторінки"),
          L("Back to the element that opened it", "Назад на елемент, що його відкрив"),
        ],
        "d",
      ),
      q(
        "focus-visible",
        L("Why use `:focus-visible` instead of removing the outline?", "Навіщо `:focus-visible`, а не прибрати рамку зовсім?"),
        [
          L("It disables the keyboard", "Він вимикає клавіатуру"),
          L("It is faster", "Він швидший"),
          L("It works only on phones", "Він працює лише на телефонах"),
          L("Keyboard users still see it", "Фокус видно з клавіатури"),
        ],
        "d",
        L("It shows the focus to keyboard users and hides it on mouse clicks", "Він показує фокус для клавіатури й ховає під час кліку мишею"),
      ),
      q(
        "roving",
        L("In a toolbar with a roving tabindex, how many items have `tabindex=\"0\"` at a time?", "Скільки елементів панелі з блукальним tabindex одночасно мають `tabindex=\"0\"`?"),
        [
          L("All", "Усі"),
          L("None", "Жоден"),
          L("Two", "Два"),
          L("One", "Один"),
        ],
        "d",
      ),
      q(
        "auto-tests",
        L("How much of accessibility can automatic tools such as axe check?", "Яку частину доступності можуть перевірити автоматичні інструменти на кшталт axe?"),
        [
          L("Everything", "Усе"),
          L("Only colours", "Лише кольори"),
          L("Only a part", "Лише частину"),
          L("Nothing", "Нічого"),
        ],
        "c",
        L("Only a part; manual checks with a keyboard and a screen reader are still needed", "Лише частину; потрібні й ручні перевірки клавіатурою та програмою читання з екрана"),
      ),
    ]),
  ],
};
