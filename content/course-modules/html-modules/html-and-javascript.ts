import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlAndJavascriptModule: ModuleDef = {
  slug: "html-and-javascript",
  title: L("HTML together with JavaScript", "HTML разом із JavaScript"),
  slides: [
    lecture("html-for-js", L("Markup that's easy to program", "Розмітка, з якою легко програмувати")),
    htmlPractice({
      slug: "js-hooks",
      title: L("Practice: Hooks for a script", "Практика: Гачки для скрипту"),
      starter: `<script src="todo.js" defer></script>

<input placeholder="Task" onkeydown="if (event.key === 'Enter') add()">
<button type="button" onclick="add()">Add</button>

<ul>
  <li>
    Buy a tent
    <button type="button" onclick="done(7)">Done</button>
    <button type="button" onclick="del(7)">Delete</button>
  </li>
</ul>
`,
      solution: `<script src="todo.js" defer></script>

<label>Task <input name="task"></label>
<button type="button" data-action="add">Add</button>

<ul id="todos">
  <li data-id="7">
    Buy a tent
    <button type="button" data-action="done">Done</button>
    <button type="button" data-action="delete">Delete</button>
  </li>
</ul>
`,
      checks: [
        check("1", L("No inline handlers", "Жодних вбудованих обробників"), "! [onclick], [onkeydown]", "ul"),
        check("2", L("The buttons have `add`, `done`, `delete`", "Кнопки мають `add`, `done`, `delete`"), "button[data-action=add]", "li button[data-action=done]", "li button[data-action=delete]"),
        check("3", L("The list and the task can be found", "Список і справу можна знайти"), "ul#todos > li[data-id=\"7\"]"),
        check("4", L("The field has `name` and a label", "Поле має `name` і підпис"), "input[name=task]", "labels(input)"),
      ],
    }),
    htmlPractice({
      slug: "module-script",
      title: L("Practice: Modules and data", "Практика: Модулі та дані"),
      starter: `<h1>Shop</h1>
`,
      solution: `<h1>Shop</h1>

<script type="importmap">
{ "imports": { "lit": "/vendor/lit.js" } }
</script>
<script type="application/json" id="settings">{"lang": "en"}</script>
<script type="module" src="main.js"></script>

<noscript>
  <p>Please turn on JavaScript</p>
</noscript>
`,
      checks: [
        check("1", L("The import map comes before the module", "Import map стоїть перед модулем"), "script[type=importmap] >> script[type=module]", "json(script[type=importmap], imports.lit=/vendor/lit.js)"),
        check("2", L("The module `main.js`", "Модуль `main.js`"), "script[type=module][src$=\"main.js\"]"),
        check("3", L("The data are JSON in an element with an id", "Дані — JSON в елементі з id"), "json(script#settings[type=\"application/json\"], lang=en)"),
        check("4", L("A message for those without scripts", "Повідомлення для тих, у кого скриптів немає"), "noscript ~ /please turn on javascript/i"),
      ],
    }),
    htmlPractice({
      slug: "enhance-form",
      title: L("Practice: It works without JavaScript", "Практика: Працює без JavaScript"),
      starter: `<button onclick="like(42)">Like</button>
<button onclick="loadPage(2)">Next page</button>
`,
      solution: `<form action="/like" method="post" data-action="like">
  <input type="hidden" name="post" value="42">
  <button>Like</button>
</form>
<a href="?page=2" data-action="next">Next page</a>
`,
      checks: [
        check("1", L("A form sends POST to `/like` with `post=42`", "Форма надсилає POST на `/like` з `post=42`"), "form[action=\"/like\"][method=post i] button:not([type=button]) ~ /like/i", "sends(form, post=42)"),
        check("2", L("The next page is a link", "Наступна сторінка — посилання"), "a[href=\"?page=2\"] ~ /next page/i"),
        check("3", L("The hooks for the script are in place", "Гачки для скрипту на місці"), "form[data-action=like]", "a[data-action=next]", "! [onclick]"),
      ],
    }),
    quiz("html-js-quiz", L("Quiz: HTML together with JavaScript", "Квіз: HTML разом із JavaScript"), [
      q(
        "1",
        L("What will this print?\n\n```html\n<script src=\"app.js\">console.log(\"Hi\")</script>\n```", "Що це надрукує?\n\n```html\n<script src=\"app.js\">console.log(\"Hi\")</script>\n```"),
        [
          L("`Hi`, then `app.js`", "`Hi`, потім `app.js`"),
          L("Only `app.js` output", "Лише вивід `app.js`"),
          L("`Hi`", "`Hi`"),
          L("A syntax error", "Синтаксичну помилку"),
        ],
        "b",
        L("Only what `app.js` prints: the code inside is ignored", "Лише те, що друкує `app.js`: код усередині ігнорується"),
      ),
      q(
        "2",
        L("Why does `document.querySelector(\"#menu\")` give `null`?\n\n```html\n<head><script src=\"app.js\"></script></head>\n<body><nav id=\"menu\">…</nav></body>\n```", "Чому `document.querySelector(\"#menu\")` дає `null`?\n\n```html\n<head><script src=\"app.js\"></script></head>\n<body><nav id=\"menu\">…</nav></body>\n```"),
        [
          L("The quotes are wrong", "Неправильні лапки"),
          L("`nav` can't have an id", "`nav` не може мати id"),
          L("The script runs before the menu is read", "Скрипт виконується до меню"),
          L("`id` can't be found with `querySelector`", "`querySelector` не шукає за `id`"),
        ],
        "c",
        L("The script runs before the menu is read: `defer` is needed", "Скрипт виконується до того, як прочитано меню: потрібен `defer`"),
      ),
      q(
        "3",
        L("What does `<script type=\"application/json\">` do?", "Що робить `<script type=\"application/json\">`?"),
        [
          L("Holds data; the browser doesn't run it", "Зберігає дані; браузер їх не виконує"),
          L("Runs JSON as code", "Виконує JSON як код"),
          L("Loads JSON from the server", "Завантажує JSON із сервера"),
          L("Nothing, it's a mistake", "Нічого, це помилка"),
        ],
        "a",
      ),
      q(
        "4",
        L("What is progressive enhancement?", "Що таке progressive enhancement?"),
        [
          L("New features for new browsers only", "Нові можливості лише для нових браузерів"),
          L("It works without JavaScript first", "Спершу все працює без JavaScript"),
          L("The page loads gradually", "Сторінка завантажується поступово"),
          L("Gradual growth of prices", "Поступове зростання цін"),
        ],
        "b",
        L("First it works without JavaScript, then JavaScript improves it", "Спершу працює без JavaScript, потім JavaScript покращує"),
      ),
      q(
        "5",
        L("Where is `type=\"module\"` different from an ordinary script?", "Чим `type=\"module\"` відрізняється від звичайного скрипту?"),
        [
          L("It's faster", "Він швидший"),
          L("It's deferred by itself", "Він відкладений сам по собі"),
          L("Its variables don't become global", "Його змінні не стають глобальними"),
          L("It works without the internet", "Він працює без інтернету"),
        ],
        ["b", "c"],
      ),
    ]),
  ],
};
