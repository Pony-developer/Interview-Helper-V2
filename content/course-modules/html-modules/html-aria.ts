import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlAriaModule: ModuleDef = {
  slug: "html-aria",
  title: L("ARIA", "ARIA"),
  slides: [
    lecture("aria-rules", L("The rules of ARIA", "Правила ARIA")),
    htmlPractice({
      slug: "bad-aria",
      title: L("Practice: Clean up ARIA", "Практика: Приберіть зайву ARIA"),
      starter: `<nav role="navigation">
  <ul role="presentation">
    <li><a href="/" role="button" aria-label="Link to home">Home</a></li>
    <li><a href="/tents" aria-label="Tents">Tents</a></li>
  </ul>
</nav>
<main role="main">
  <h1 role="button">Tents</h1>
  <div role="button" onclick="buy()">Buy</div>
</main>
<footer>
  <a href="/terms" aria-hidden="true">Terms</a>
</footer>
`,
      solution: `<nav>
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/tents">Tents</a></li>
  </ul>
</nav>
<main>
  <h1>Tents</h1>
  <button type="button" onclick="buy()">Buy</button>
</main>
<footer>
  <a href="/terms">Terms</a>
</footer>
`,
      checks: [
        check("1", L("No `role` or `aria-label` left", "Не лишилося `role` та `aria-label`"), "! [role], [aria-label]", "nav ul > li > a[href=\"/\"]"),
        check("2", L("`Buy` is a native button", "`Buy` — рідна кнопка"), "main button ~ /^buy$/i"),
        check("3", L("The heading is a heading", "Заголовок — це заголовок"), "main > h1:not([role]) ~ /^tents$/i"),
        check("4", L("The link in the footer isn't hidden", "Посилання в підвалі не приховане"), "footer a[href=\"/terms\"]:not([aria-hidden])"),
      ],
    }),
    lecture("aria-states-live", L("States, live regions, widgets", "Стани, живі області, віджети")),
    htmlPractice({
      slug: "disclosure-menu",
      title: L("Practice: A menu button", "Практика: Кнопка меню"),
      starter: `<nav>
  <button type="button">☰</button>
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/tents">Tents</a></li>
  </ul>
</nav>
`,
      solution: `<nav>
  <button type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu">☰</button>
  <ul id="menu" hidden>
    <li><a href="/">Home</a></li>
    <li><a href="/tents">Tents</a></li>
  </ul>
</nav>
`,
      checks: [
        check("1", L("The button is called `Menu`", "Кнопка зветься `Menu`"), "name(button) ~ /^menu$/i"),
        check("2", L("Its state is \"closed\"", "Її стан — «закрито»"), "button[aria-expanded=false]"),
        check("3", L("It's connected with the list", "Її пов'язано зі списком"), "ul[id]", "refs(button, aria-controls)"),
        check("4", L("The list is hidden", "Список приховано"), "nav > ul[hidden]"),
      ],
    }),
    htmlPractice({
      slug: "live-regions",
      title: L("Practice: Let it speak", "Практика: Нехай заговорить"),
      starter: `<p id="found"></p>
<p id="error"></p>

<form>
  <label for="price">Price</label> <input id="price" type="number" value="10">
  <label for="count">Count</label> <input id="count" type="number" value="2">
  <span id="total">20</span>
</form>
`,
      solution: `<p id="found" role="status"></p>
<p id="error" role="alert"></p>

<form>
  <label for="price">Price</label> <input id="price" type="number" value="10">
  <label for="count">Count</label> <input id="count" type="number" value="2">
  <output id="total" for="price count">20</output>
</form>
`,
      checks: [
        check("1", L("The search result speaks politely", "Результат пошуку говорить чемно"), "#found:is([role=status], [aria-live=polite])"),
        check("2", L("The error interrupts", "Помилка перебиває"), "#error:is([role=alert], [aria-live=assertive])"),
        check("3", L("The sum is an `<output>` of two fields", "Сума — `<output>` двох полів"), "output#total[for~=price][for~=count] ~ /20/"),
      ],
    }),
    htmlPractice({
      slug: "tabs-markup",
      title: L("Practice: Tabs", "Практика: Вкладки"),
      starter: `<div>
  <button type="button">Description</button>
  <button type="button">Reviews</button>
</div>
<div>A light tent.</div>
<div>Five stars!</div>
`,
      solution: `<div role="tablist" aria-label="Product">
  <button type="button" role="tab" id="tab-1" aria-selected="true" aria-controls="panel-1">Description</button>
  <button type="button" role="tab" id="tab-2" aria-selected="false" aria-controls="panel-2" tabindex="-1">Reviews</button>
</div>
<div role="tabpanel" id="panel-1" aria-labelledby="tab-1">A light tent.</div>
<div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden>Five stars!</div>
`,
      checks: [
        check("1", L("A list of tabs called `Product` with two tabs", "Список вкладок `Product` із двома вкладками"), "[role=tablist][aria-label=\"Product\" i]", "2 [role=tablist] > button[role=tab]"),
        check("2", L("The first one is selected, the second isn't", "Першу вибрано, другу — ні"), "[role=tab]:first-child[aria-selected=true]:not([tabindex=\"-1\"])", "[role=tab]:last-child[aria-selected=false][tabindex=\"-1\"]"),
        check("3", L("The tabs know their panels", "Вкладки знають свої панелі"), "refs([role=tab], aria-controls)", "2 [role=tabpanel][id]"),
        check("4", L("The panels are named by the tabs", "Панелі названо вкладками"), "refs([role=tabpanel], aria-labelledby)", "name([role=tabpanel]) ~ /reviews/i"),
        check("5", L("Only the second panel is hidden", "Приховано лише другу панель"), "1 [role=tabpanel][hidden]", "[role=tabpanel][hidden] ~ /five stars/i"),
      ],
    }),
    htmlPractice({
      slug: "sortable-table",
      title: L("Practice: A sortable table", "Практика: Таблиця із сортуванням"),
      starter: `<table>
  <caption>Tents</caption>
  <thead>
    <tr><th onclick="sort(0)">Name</th><th onclick="sort(1)">Price ▲</th></tr>
  </thead>
  <tbody>
    <tr><td>Luna</td><td>99</td></tr>
    <tr><td>Nova</td><td>149</td></tr>
  </tbody>
</table>
`,
      solution: `<table>
  <caption>Tents</caption>
  <thead>
    <tr>
      <th scope="col" aria-sort="none"><button type="button" onclick="sort(0)">Name</button></th>
      <th scope="col" aria-sort="ascending"><button type="button" onclick="sort(1)">Price <span aria-hidden="true">▲</span></button></th>
    </tr>
  </thead>
  <tbody>
    <tr><td>Luna</td><td>99</td></tr>
    <tr><td>Nova</td><td>149</td></tr>
  </tbody>
</table>
`,
      checks: [
        check("1", L("Each header has a button, the cells don't react to a click", "У кожному заголовку кнопка, самі клітинки на клік не реагують"), "2 th > button", "! th[onclick]"),
        check("2", L("`Price` is sorted from the smallest", "`Price` відсортовано від найменшої"), "th[aria-sort=ascending] ~ /price/i"),
        check("3", L("`Name` isn't sorted", "`Name` не відсортовано"), "th:is([aria-sort=none], :not([aria-sort])):has(button) ~ /name/i"),
        check("4", L("A screen reader doesn't read the triangle", "Екранний читач не читає трикутника"), "name(th[aria-sort=ascending] button) ~ /^price$/i"),
      ],
    }),
    quiz("aria-quiz", L("Quiz: ARIA", "Квіз: ARIA"), [
      q(
        "1",
        L("What does `role=\"button\"` on a `div` give?", "Що дає `role=\"button\"` для `div`?"),
        [
          L("The look of a button", "Вигляд кнопки"),
          L("Pressing with Enter and Space", "Натискання через Enter і пробіл"),
          L("Only the word “button” in a screen reader", "Лише слово «кнопка» в екранному читачі"),
          L("Getting into the Tab order", "Потрапляння в порядок Tab"),
        ],
        "c",
      ),
      q(
        "2",
        L("The first rule of ARIA?", "Перше правило ARIA?"),
        [
          L("Add a role to every element", "Додавайте роль кожному елементу"),
          L("If there's a native element, use it", "Є рідний елемент — беріть його"),
          L("Hide everything unnecessary", "Ховайте все зайве"),
          L("Use `aria-label` everywhere", "Усюди ставте `aria-label`"),
        ],
        "b",
      ),
      q(
        "3",
        L("Where do you put `aria-expanded`?", "Куди ставлять `aria-expanded`?"),
        [
          L("On what opens", "На те, що відкривається"),
          L("On both", "На обидва"),
          L("On the button that opens", "На кнопку, що відкриває"),
          L("On `<body>`", "На `<body>`"),
        ],
        "c",
      ),
      q(
        "4",
        L("“Saved” appeared at the bottom. What role?", "Унизу з'явилося «Saved». Яка роль?"),
        [
          L("`dialog`", "`dialog`"),
          L("`alert`", "`alert`"),
          L("`status`", "`status`"),
          L("`note`", "`note`"),
        ],
        "c",
      ),
      q(
        "5",
        L("What is superfluous here?\n\n```html\n<nav role=\"navigation\" aria-label=\"Main\">\n```", "Що тут зайве?\n\n```html\n<nav role=\"navigation\" aria-label=\"Main\">\n```"),
        [
          L("Both attributes", "Обидва атрибути"),
          L("`aria-label`", "`aria-label`"),
          L("`role=\"navigation\"`", "`role=\"navigation\"`"),
          L("Nothing", "Нічого"),
        ],
        "c",
      ),
      q(
        "6",
        L("How do you mark the current page in a menu?", "Як позначити поточну сторінку в меню?"),
        [
          L("`aria-current=\"page\"`", "`aria-current=\"page\"`"),
          L("`aria-pressed=\"true\"`", "`aria-pressed=\"true\"`"),
          L("`class=\"active\"` is enough", "Досить `class=\"active\"`"),
          L("`aria-selected=\"true\"`", "`aria-selected=\"true\"`"),
        ],
        "a",
      ),
      q(
        "7",
        L("Why must a live region be on the page beforehand?", "Чому жива область має бути на сторінці заздалегідь?"),
        [
          L("Otherwise it's slow", "Інакше повільно"),
          L("So that CSS works", "Щоб працював CSS"),
          L("It isn't necessary", "Це не обов'язково"),
          L("To be watched already", "Щоб за нею вже стежили"),
        ],
        "d",
        L("The reader watches for changes in a region it already knows", "Читач стежить за змінами в області, яку вже знає"),
      ),
    ]),
  ],
};
