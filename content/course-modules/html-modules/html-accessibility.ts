import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlAccessibilityModule: ModuleDef = {
  slug: "html-accessibility",
  title: L("Accessibility", "Доступність"),
  slides: [
    lecture("a11y-basics", L("Who it's for and how it works", "Для кого це і як працює")),
    htmlPractice({
      slug: "div-button",
      title: L("Practice: Fake controls", "Практика: Фальшиві кнопки"),
      starter: `<div class="btn" onclick="save()">Save</div>
<span class="link" onclick="location='/catalog'">Catalog</span>
<div class="check" onclick="toggle()">☐ Agree</div>
<div onclick="open()">Details</div>
<div hidden>Delivery takes two days.</div>
`,
      solution: `<button type="button" onclick="save()">Save</button>
<a href="/catalog">Catalog</a>
<label><input type="checkbox" name="agree"> Agree</label>
<details>
  <summary>Details</summary>
  <p>Delivery takes two days.</p>
</details>
`,
      checks: [
        check("1", L("`Save` is a button", "`Save` — кнопка"), "button ~ /^save$/i"),
        check("2", L("`Catalog` is a link", "`Catalog` — посилання"), "a[href=\"/catalog\"] ~ /^catalog$/i"),
        check("3", L("`Agree` is a checkbox with a label", "`Agree` — прапорець із підписом"), "name(input[type=checkbox]) ~ /^agree$/i"),
        check("4", L("`Details` opens by itself", "`Details` відкривається саме"), "details > summary ~ /^details$/i", "details ~ /two days/i"),
      ],
    }),
    htmlPractice({
      slug: "icon-buttons",
      title: L("Practice: Buttons with icons", "Практика: Кнопки з піктограмами"),
      starter: `<button type="button"><svg viewBox="0 0 10 10"><path d="M0 2h10M0 5h10M0 8h10"/></svg></button>
<button type="button"><img src="search.svg"></button>
<button type="button">×</button>
`,
      solution: `<button type="button" aria-label="Menu"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M0 2h10M0 5h10M0 8h10"/></svg></button>
<button type="button" aria-label="Search"><img src="search.svg" alt=""></button>
<button type="button" aria-label="Close">×</button>
`,
      checks: [
        check("1", L("The first one is `Menu`, and its SVG is hidden", "Перша — `Menu`, її SVG приховано"), "name(button:has(svg)) ~ /^menu$/i", "svg[aria-hidden=true]"),
        check("2", L("The second one is `Search`, the picture has `alt`", "Друга — `Search`, у картинки є `alt`"), "name(button:has(img)) ~ /^search$/i", "img[alt]"),
        check("3", L("The third one is `Close`", "Третя — `Close`"), "name(button:last-of-type) ~ /^close$/i"),
      ],
    }),
    lecture("keyboard-focus", L("Keyboard and focus", "Клавіатура й фокус")),
    htmlPractice({
      slug: "skip-link-html",
      title: L("Practice: Skip to content", "Практика: Перехід до вмісту"),
      starter: `<header>
  <nav>
    <ul>
      <li><a href="/1">One</a></li>
      <li><a href="/2">Two</a></li>
    </ul>
  </nav>
</header>
<main>
  <h1>Tents</h1>
</main>
`,
      solution: `<a href="#main" class="skip">Skip to content</a>
<header>
  <nav>
    <ul>
      <li><a href="/1">One</a></li>
      <li><a href="/2">Two</a></li>
    </ul>
  </nav>
</header>
<main id="main" tabindex="-1">
  <h1>Tents</h1>
</main>
`,
      checks: [
        check("1", L("The first element of the page is a link `Skip to content`", "Перший елемент сторінки — посилання `Skip to content`"), "body > a:first-child[href^=\"#\"] ~ /skip to content/i"),
        check("2", L("It leads to `main`", "Воно веде до `main`"), "main[id]", "refs(body > a:first-child, href)"),
        check("3", L("`main` can accept the focus from a script but isn't in the Tab order", "`main` може прийняти фокус, але не входить до порядку Tab"), "main[tabindex=\"-1\"]"),
      ],
    }),
    htmlPractice({
      slug: "focus-order",
      title: L("Practice: The order of Tab", "Практика: Порядок Tab"),
      starter: `<form>
  <p tabindex="0">We'll answer in a day.</p>
  <button tabindex="2">Send</button>
  <label>Name <input name="name" tabindex="3"></label>
  <label>Email <input name="email" type="email" tabindex="1"></label>
  <div onclick="hide()">Close</div>
</form>
`,
      solution: `<form>
  <p>We'll answer in a day.</p>
  <label>Name <input name="name"></label>
  <label>Email <input name="email" type="email"></label>
  <button>Send</button>
  <button type="button" onclick="hide()">Close</button>
</form>
`,
      checks: [
        check("1", L("No `tabindex` on the page", "На сторінці немає `tabindex`"), "! [tabindex]", "form"),
        check("2", L("The order in the code: `Name`, `Email`, `Send`", "Порядок у коді: `Name`, `Email`, `Send`"), "input[name=name] >> input[name=email]", "input[name=email] >> button:not([type=button])"),
        check("3", L("`Close` is the last one, a button that doesn't send", "`Close` — останній, кнопка, що не надсилає"), "button:not([type=button]) >> button[type=button]", "button[type=button] ~ /^close$/i"),
      ],
    }),
    htmlPractice({
      slug: "a11y-audit",
      title: L("Practice: An accessibility audit", "Практика: Аудит доступності"),
      starter: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
    <title>Kittens</title>
  </head>
  <body>
    <main>
      <div class="title">Adopt a kitten</div>
      <img src="kitten.jpg">
      <p>Read the rules <a href="/rules">here</a>.</p>
      <input type="email" name="email" placeholder="Email">
    </main>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kittens</title>
  </head>
  <body>
    <main>
      <h1>Adopt a kitten</h1>
      <img src="kitten.jpg" alt="A ginger kitten in a basket">
      <p>Read <a href="/rules">the adoption rules</a>.</p>
      <label>Email <input type="email" name="email"></label>
    </main>
  </body>
</html>
`,
      checks: [
        check("1", L("The language is English", "Мова — англійська"), "html[lang^=en]"),
        check("2", L("Zooming is allowed", "Масштабування дозволено"), "meta[name=viewport][content*=\"width=device-width\"]:not([content*=\"user-scalable=no\"], [content*=\"maximum-scale\"])"),
        check("3", L("There's a main heading", "Є головний заголовок"), "main h1 ~ /adopt a kitten/i"),
        check("4", L("The photo is described", "Фото описано"), "img[alt*=kitten i]"),
        check("5", L("The field has a label", "Поле має підпис"), "label", "name(input) ~ /^email$/i"),
        check("6", L("The link is clear by itself", "Посилання зрозуміле саме по собі"), "a[href=\"/rules\"] ~ /adoption rules/i"),
      ],
    }),
    quiz("a11y-quiz", L("Quiz: Accessibility", "Квіз: Доступність"), [
      q(
        "1",
        L("What's in the accessibility tree for `<div onclick=\"save()\">Save</div>`?", "Що в дереві доступності для `<div onclick=\"save()\">Save</div>`?"),
        [
          L("Just text, without a button's role", "Просто текст без ролі кнопки"),
          L("Nothing at all", "Узагалі нічого"),
          L("A button called “Save”", "Кнопка «Save»"),
          L("A link", "Посилання"),
        ],
        "a",
      ),
      q(
        "2",
        L("Which `tabindex` should never be used?", "Який `tabindex` не варто використовувати ніколи?"),
        [
          L("`-1`", "`-1`"),
          L("`0`", "`0`"),
          L("`1`", "`1`"),
          L("All of them are fine", "Усі нормальні"),
        ],
        "c",
      ),
      q(
        "3",
        L("You must hide an element from everyone. What do you take?", "Треба сховати елемент від усіх. Що візьмете?"),
        [
          L("`aria-hidden=\"true\"`", "`aria-hidden=\"true\"`"),
          L("`opacity: 0`", "`opacity: 0`"),
          L("`.sr-only`", "`.sr-only`"),
          L("`hidden`", "`hidden`"),
        ],
        "d",
      ),
      q(
        "4",
        L("Which is the strongest source of an element's name?", "Яке джерело назви елемента найсильніше?"),
        [
          L("`title`", "`title`"),
          L("`aria-labelledby`", "`aria-labelledby`"),
          L("The text inside", "Текст усередині"),
          L("`aria-label`", "`aria-label`"),
        ],
        "b",
      ),
      q(
        "5",
        L("Why is `user-scalable=no` bad?", "Чим поганий `user-scalable=no`?"),
        [
          L("People can't zoom in", "Люди не можуть збільшити"),
          L("It breaks the layout", "Ламає розкладку"),
          L("The page loads longer", "Сторінка довше завантажується"),
          L("It's bad for computers", "Шкодить комп'ютерам"),
        ],
        "a",
        L("People who see poorly can't zoom the page", "Люди з поганим зором не можуть збільшити сторінку"),
      ),
      q(
        "6",
        L("What does WCAG mean?", "Що таке WCAG?"),
        [
          L("A library of components", "Бібліотека компонентів"),
          L("Accessibility guidelines", "Настанови з доступності"),
          L("A screen reader", "Екранний читач"),
          L("A browser's setting", "Налаштування браузера"),
        ],
        "b",
        L("International accessibility guidelines for the web", "Міжнародні настанови з доступності вебу"),
      ),
      q(
        "7",
        L("Is it enough that an automatic test found no errors?", "Чи досить того, що автоматичний тест не знайшов помилок?"),
        [
          L("No", "Ні"),
          L("Yes, if it's Lighthouse", "Так, якщо це Lighthouse"),
          L("Only for large sites", "Лише для великих сайтів"),
          L("Yes", "Так"),
        ],
        "a",
        L("No: such tests find about a third of the problems", "Ні: такі тести знаходять близько третини проблем"),
      ),
    ]),
  ],
};
