import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const browserEventsModule: ModuleDef = {
  slug: "browser-events",
  title: L("Events and forms", "Події та форми"),
  slides: [
    lecture("events-bubbling", L("Events, bubbling and delegation", "Події, спливання та делегування")),
    lecture("forms", L("Forms and keyboard", "Форми та клавіатура")),
    lecture("pointer-drag", L("Dragging with pointer events", "Перетягування на подіях вказівника")),
    lecture("page-lifecycle", L("From loading to leaving: the page's life", "Життя сторінки: від завантаження до закриття")),
    jsPractice({
      slug: "event-bubbling",
      title: L("Practice: Simulate bubbling", "Практика: Змоделюйте спливання"),
      starter: `class Node2 {
  constructor(name, parent = null) {
    this.name = name;
    this.parent = parent;
  }

  on(type, fn, { capture = false, once = false } = {}) {}

  dispatch(type) {
    return true;
  }
}

const page = new Node2("page");
const list = new Node2("list", page);
const item = new Node2("item", list);
const log = (label) => (e) => console.log(label, e.currentTarget.name, "<-", e.target.name);

page.on("click", log("capture"), { capture: true });
page.on("click", log("bubble"));
list.on("click", log("once"), { once: true });
item.on("click", log("item"));
console.log(item.dispatch("click"));
console.log("---");

list.on("click", (e) => e.stopPropagation());
list.on("click", (e) => e.preventDefault());
console.log(item.dispatch("click"));
console.log("---", page.dispatch("other"));
`,
      solution: `class Node2 {
  #listeners = [];

  constructor(name, parent = null) {
    this.name = name;
    this.parent = parent;
  }

  on(type, fn, { capture = false, once = false } = {}) {
    this.#listeners.push({ type, fn, capture, once });
  }

  #run(event, capture) {
    event.currentTarget = this;
    for (const l of [...this.#listeners]) {
      if (l.type !== event.type || l.capture !== capture) continue;
      if (l.once) this.#listeners = this.#listeners.filter((x) => x !== l);
      l.fn(event);
    }
  }

  dispatch(type) {
    let stopped = false;
    const event = {
      type,
      target: this,
      currentTarget: null,
      defaultPrevented: false,
      stopPropagation: () => (stopped = true),
      preventDefault() {
        this.defaultPrevented = true;
      },
    };
    const path = [];
    for (let node = this; node; node = node.parent) path.push(node);

    for (const node of path.toReversed()) {
      if (!stopped) node.#run(event, true);
    }
    for (const node of path) {
      if (!stopped) node.#run(event, false);
    }
    return !event.defaultPrevented;
  }
}

const page = new Node2("page");
const list = new Node2("list", page);
const item = new Node2("item", list);
const log = (label) => (e) => console.log(label, e.currentTarget.name, "<-", e.target.name);

page.on("click", log("capture"), { capture: true });
page.on("click", log("bubble"));
list.on("click", log("once"), { once: true });
item.on("click", log("item"));
console.log(item.dispatch("click"));
console.log("---");

list.on("click", (e) => e.stopPropagation());
list.on("click", (e) => e.preventDefault());
console.log(item.dispatch("click"));
console.log("---", page.dispatch("other"));
`,
      expectedOutput: "capture page <- item\nitem item <- item\nonce list <- item\nbubble page <- item\ntrue\n---\ncapture page <- item\nitem item <- item\nfalse\n--- true\n",
    }),
    jsPractice({
      slug: "form-validator",
      title: L("Practice: A form validator", "Практика: Перевірка форми"),
      starter: `const required = (value) => null;
const minLength = (n) => (value) => null;
const pattern = (re, message) => (value) => null;
const sameAs = (field) => (value, all) => null;

function createValidator(schema) {
  return (values) => ({ valid: true, errors: {} });
}

const validate = createValidator({
  email: [required, pattern(/^\\S+@\\S+$/, "bad email")],
  password: [required, minLength(6)],
  repeat: [sameAs("password")],
  phone: [pattern(/^\\d+$/, "digits only")],
});

console.log(validate({ email: "a@b.ua", password: "secret1", repeat: "secret1" }));
console.log(validate({ email: " ", password: "abc", repeat: "abd", phone: "12a" }));
console.log(validate({ email: "nope", password: "", repeat: "", phone: "" }));
`,
      solution: `const isEmpty = (value) => value == null || String(value).trim() === "";
const required = (value) => (isEmpty(value) ? "required" : null);
const minLength = (n) => (value) => (!isEmpty(value) && value.length < n ? \`at least \${n} characters\` : null);
const pattern = (re, message) => (value) => (!isEmpty(value) && !re.test(value) ? message : null);
const sameAs = (field) => (value, all) => (!isEmpty(value) && value !== all[field] ? \`must match \${field}\` : null);

function createValidator(schema) {
  return (values) => {
    const errors = {};
    for (const [field, rules] of Object.entries(schema)) {
      for (const rule of rules) {
        const error = rule(values[field], values);
        if (error) {
          errors[field] = error;
          break;
        }
      }
    }
    return { valid: Object.keys(errors).length === 0, errors };
  };
}

const validate = createValidator({
  email: [required, pattern(/^\\S+@\\S+$/, "bad email")],
  password: [required, minLength(6)],
  repeat: [sameAs("password")],
  phone: [pattern(/^\\d+$/, "digits only")],
});

console.log(validate({ email: "a@b.ua", password: "secret1", repeat: "secret1" }));
console.log(validate({ email: " ", password: "abc", repeat: "abd", phone: "12a" }));
console.log(validate({ email: "nope", password: "", repeat: "", phone: "" }));
`,
      expectedOutput: "{ valid: true, errors: {} }\n{\n  valid: false,\n  errors: {\n    email: 'required',\n    password: 'at least 6 characters',\n    repeat: 'must match password',\n    phone: 'digits only'\n  }\n}\n{ valid: false, errors: { email: 'bad email', password: 'required' } }\n",
    }),
    quiz("events-quiz", L("Quiz: Events and forms", "Квіз: Події та форми"), [
      q(
        "target",
        L("A user clicks an icon inside a button; the listener is on the button. What is `event.target`?", "Користувач клікнув іконку всередині кнопки; обробник — на кнопці. Чому дорівнює `event.target`?"),
        [
          L("The document", "Документ"),
          L("The button", "Кнопка"),
          L("The icon", "Іконка"),
          L("`undefined`", "`undefined`"),
        ],
        "c",
      ),
      q(
        "phases",
        L("In what order does an event travel?", "У якому порядку рухається подія?"),
        [
          L("Capture down, target, bubble up", "Занурення вниз, ціль, спливання вгору"),
          L("Bubble up, target, capture down", "Спливання вгору, ціль, занурення вниз"),
          L("Only the target", "Лише ціль"),
          L("Target, capture, bubble", "Ціль, занурення, спливання"),
        ],
        "a",
      ),
      q(
        "remove",
        L("Why doesn't this remove the listener?\n\n```js\nel.addEventListener(\"click\", () => save());\nel.removeEventListener(\"click\", () => save());\n```", "Чому це не знімає обробник?\n\n```js\nel.addEventListener(\"click\", () => save());\nel.removeEventListener(\"click\", () => save());\n```"),
        [
          L("These are different functions", "Це два різні об'єкти функцій"),
          L("Arrows can't be listeners", "Стрілки не можуть бути обробниками"),
          L("Listeners can't be removed", "Обробники не можна зняти"),
          L("`{ once: true }` is missing", "Бракує `{ once: true }`"),
        ],
        "a",
        L("These are two different function objects", "Це два різні об'єкти функцій"),
      ),
      q(
        "delegation",
        L("What does event delegation give you?", "Що дає делегування подій?"),
        [
          L("Elements added later work without extra code", "Додані згодом елементи працюють без додаткового коду"),
          L("Events stop bubbling", "Події перестають спливати"),
          L("Handlers run in another thread", "Обробники виконуються в іншому потоці"),
          L("One listener instead of hundreds", "Один обробник замість сотень"),
        ],
        ["a","d"],
      ),
      q(
        "prevent",
        L("What does `event.preventDefault()` do on a form's `submit`?", "Що робить `event.preventDefault()` для події `submit` форми?"),
        [
          L("Clears the form", "Очищає форму"),
          L("Removes the listener", "Знімає обробник"),
          L("Stops bubbling", "Зупиняє спливання"),
          L("Stops the sending", "Скасовує надсилання"),
        ],
        "d",
        L("Stops the browser from sending the form and reloading the page", "Не дає браузеру надіслати форму й перезавантажити сторінку"),
      ),
      q(
        "code-key",
        L("Which property should a Ctrl+S hot key check so that it works in a Ukrainian layout?", "Яку властивість має перевіряти гаряча клавіша Ctrl+S, щоб працювати в українській розкладці?"),
        [
          L("`event.type === \"s\"`", "`event.type === \"s\"`"),
          L("`event.code === \"KeyS\"`", "`event.code === \"KeyS\"`"),
          L("`event.target === \"s\"`", "`event.target === \"s\"`"),
          L("`event.key === \"s\"`", "`event.key === \"s\"`"),
        ],
        "b",
      ),
      q(
        "server-check",
        L("Why check data on the server if the form has already been validated in the browser?", "Навіщо перевіряти дані на сервері, якщо форму вже перевірено у браузері?"),
        [
          L("There is no need to", "Це не потрібно"),
          L("Browsers check incorrectly", "Браузери перевіряють неправильно"),
          L("It is faster", "Так швидше"),
          L("The page can be bypassed", "Сторінку можна обійти"),
        ],
        "d",
        L("A request can be sent bypassing the page", "Запит можна надіслати в обхід сторінки"),
      ),
    ]),
    quiz("page-events-quiz", L("Quiz: Dragging and the life of a page", "Квіз: Перетягування та життя сторінки"), [
      q(
        "capture",
        L("Why call `setPointerCapture` when dragging starts?", "Навіщо викликати `setPointerCapture` на початку перетягування?"),
        [
          L("To forbid text selection", "Щоб заборонити виділення тексту"),
          L("To make the movement smoother", "Щоб рух був плавнішим"),
          L("To hide the cursor", "Щоб сховати курсор"),
          L("To keep getting events outside the element", "Щоб отримувати події й поза елементом"),
        ],
        "d",
      ),
      q(
        "late-ready",
        L("A script with `async` adds a `DOMContentLoaded` handler, but it sometimes never runs. Why?", "Скрипт з `async` додає обробник `DOMContentLoaded`, але той інколи не спрацьовує. Чому?"),
        [
          L("The event has already passed", "Подія вже минула"),
          L("`async` scripts can't use the DOM", "`async`-скрипти не мають доступу до DOM"),
          L("The event works only on `window`", "Подія працює лише на `window`"),
          L("The browser removes such handlers", "Браузер прибирає такі обробники"),
        ],
        "a",
        L("Check `document.readyState` first", "Спершу перевірте `document.readyState`"),
      ),
      q(
        "send-last",
        L("Where should you send analytics when the user leaves the page?", "Де надсилати аналітику, коли користувач іде зі сторінки?"),
        [
          L("In `unload` with an ordinary `fetch`", "В `unload` звичайним `fetch`"),
          L("In `visibilitychange` with `sendBeacon`", "У `visibilitychange` через `sendBeacon`"),
          L("In `beforeunload` with `await fetch`", "У `beforeunload` через `await fetch`"),
          L("In `load` with a timer", "У `load` за таймером"),
        ],
        "b",
        L("On phones a page may be unloaded without any further event, and an ordinary request would be aborted", "На телефоні сторінку можуть вивантажити без жодної наступної події, а звичайний запит буде перервано"),
      ),
      q(
        "bfcache",
        L("The user came back with the Back button, and the page shows an old cart. Which event helps?", "Користувач повернувся кнопкою «Назад» і бачить старий кошик. Яка подія допоможе?"),
        [
          L("`load`", "`load`"),
          L("`DOMContentLoaded`", "`DOMContentLoaded`"),
          L("`pageshow` with `event.persisted`", "`pageshow` з `event.persisted`"),
          L("`beforeunload`", "`beforeunload`"),
        ],
        "c",
        L("A page restored from bfcache doesn't fire `load` again", "Сторінка, відновлена з bfcache, не викликає `load` повторно"),
      ),
    ]),
  ],
};
