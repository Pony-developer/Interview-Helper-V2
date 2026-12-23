import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlInterviewModule: ModuleDef = {
  slug: "html-interview",
  title: L("Interview preparation", "Підготовка до співбесіди"),
  slides: [
    lecture("html-interview-junior", L("Junior questions", "Питання рівня Junior")),
    lecture("html-interview-middle", L("Middle questions", "Питання рівня Middle")),
    lecture("html-interview-senior", L("Senior questions", "Питання рівня Senior")),
    htmlPractice({
      slug: "live-signup",
      title: L("Practice: Live coding: registration", "Практика: Задача наживо: реєстрація"),
      solution: `<form action="/signup" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email" required>

  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="new-password" minlength="8" required>

  <input id="terms" name="terms" type="checkbox" required>
  <label for="terms">I agree to <a href="/terms">the terms</a></label>

  <button>Sign up</button>
</form>
`,
      checks: [
        check("1", L("POST to `/signup`", "POST на `/signup`"), "form[action=\"/signup\"][method=post i] button:not([type=button]) ~ /^sign up$/i"),
        check("2", L("The email is complete", "Пошта повна"), "input[name][type=email][required]:is([autocomplete~=email], [autocomplete~=username])"),
        check("3", L("The password is new, from 8 characters", "Пароль новий, від 8 символів"), "input[name][type=password][required][minlength=\"8\"][autocomplete=new-password]"),
        check("4", L("The consent is required, not chosen", "Згода обов'язкова, не вибрана"), "input[name][type=checkbox][required]:not([checked])"),
        check("5", L("All have labels; the terms are a link", "Усі мають підписи; умови — посилання"), "labels(input)", "name(input[type=checkbox]) ~ /i agree to the terms/i", "label a[href=\"/terms\"]"),
      ],
    }),
    htmlPractice({
      slug: "live-ten-mistakes",
      title: L("Practice: Live coding: ten mistakes", "Практика: Задача наживо: десять помилок"),
      starter: `<html>
  <head>
    <title></title>
  </head>
  <body>
    <div class="h1">Cats</div>
    <h3>Our cats</h3>
    <img src="cat.jpg">
    <ul>
      <p>Murka</p>
      <p>Barsik</p>
    </ul>
    <a href="#" onclick="location = '/prices'">click here</a>
    <form>
      <input placeholder="Email">
      <div onclick="submit()">Send</div>
    </form>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Cats</title>
  </head>
  <body>
    <h1>Cats</h1>
    <h2>Our cats</h2>
    <img src="cat.jpg" alt="A gray cat on a windowsill">
    <ul>
      <li>Murka</li>
      <li>Barsik</li>
    </ul>
    <a href="/prices">Price list</a>
    <form method="post">
      <label>Email <input name="email" type="email"></label>
      <button>Send</button>
    </form>
  </body>
</html>
`,
      checks: [
        check("1", L("1–3: doctype, language, title", "1–3: doctype, мова, назва"), "doctype()", "html[lang^=en]", "title ~ /\\w/"),
        check("2", L("4: encoding and viewport", "4: кодування та viewport"), "head > meta[charset]", "head > meta[name=viewport]"),
        check("3", L("5: headings in order", "5: заголовки по порядку"), "headings()", "h1 ~ /^cats$/i", "h2 ~ /^our cats$/i"),
        check("4", L("6: the picture has a description", "6: картинка має опис"), "img[alt*=cat i]"),
        check("5", L("7: a real list", "7: справжній список"), "2 ul > li", "li ~ /^murka$/i"),
        check("6", L("8: a real link with a clear text", "8: справжнє посилання зі зрозумілим текстом"), "a[href=\"/prices\"]:not([onclick]) ~ /price list/i"),
        check("7", L("9: the field has a label, a name and a type", "9: поле має підпис, назву й тип"), "labels(input)", "input[type=email][name]"),
        check("8", L("10: a real button", "10: справжня кнопка"), "form button:not([type=button]) ~ /^send$/i"),
      ],
    }),
    htmlPractice({
      slug: "live-modal",
      title: L("Practice: Live coding: a modal window", "Практика: Задача наживо: модальне вікно"),
      solution: `<button type="button" commandfor="news" command="show-modal">Subscribe</button>

<dialog id="news" aria-labelledby="news-title">
  <button type="button" aria-label="Close" commandfor="news" command="close">×</button>
  <h2 id="news-title">Newsletter</h2>
  <form action="/subscribe" method="post">
    <label>Email <input name="email" type="email" required autofocus></label>
    <button>OK</button>
  </form>
</dialog>
`,
      checks: [
        check("1", L("`Subscribe` opens a modal window", "`Subscribe` відкриває модальне вікно"), "button[command=show-modal] ~ /^subscribe$/i", "refs(button[command=show-modal], commandfor)"),
        check("2", L("The window is named by its heading", "Вікно назване заголовком"), "name(dialog) ~ /^newsletter$/i", "refs(dialog, aria-labelledby)"),
        check("3", L("The field is required and gets the focus", "Поле обов'язкове й дістає фокус"), "dialog input[type=email][required][autofocus]", "labels(dialog input)"),
        check("4", L("`OK` sends the form", "`OK` надсилає форму"), "dialog form[action=\"/subscribe\"][method=post i] button:not([type=button]) ~ /^ok$/i"),
        check("5", L("The cross closes the window", "Хрестик закриває вікно"), "name(dialog button[command=close], dialog button[formmethod=dialog]) ~ /^close$/i"),
      ],
    }),
    lecture("html-interview-quickfire", L("Fifty quick questions", "П'ятдесят швидких питань")),
    htmlPractice({
      slug: "live-data-table",
      title: L("Practice: Live coding: a table from data", "Практика: Задача наживо: таблиця з даних"),
      solution: `<table>
  <caption>Employees</caption>
  <thead>
    <tr><th scope="col">Name</th><th scope="col">City</th><th scope="col">Salary</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Olena</th><td>Kyiv</td><td><data value="3000">$3,000</data></td></tr>
    <tr><th scope="row">Ivan</th><td></td><td><data value="2500">$2,500</data></td></tr>
  </tbody>
  <tfoot>
    <tr><th scope="row" colspan="2">Total</th><td><data value="5500">$5,500</data></td></tr>
  </tfoot>
</table>
`,
      checks: [
        check("1", L("The caption and the column headers", "Назва й заголовки колонок"), "caption ~ /^employees$/i", "3 thead th[scope=col]"),
        check("2", L("Names are the headers of rows", "Імена — заголовки рядків"), "2 tbody th[scope=row]", "tbody th ~ /^ivan$/i"),
        check("3", L("The empty value is an empty cell", "Порожнє значення — порожня клітинка"), "1 tbody td:empty"),
        check("4", L("The salaries are for machines, too", "Зарплати — і для машин"), "td data[value=\"3000\"] ~ /^\\$3,000$/", "td data[value=\"2500\"]"),
        check("5", L("The total, with no holes in the table", "Підсумок, у таблиці немає дірок"), "tfoot td ~ /^\\$5,500$/", "grid(table, 3x4)"),
      ],
    }),
    htmlPractice({
      slug: "live-autocomplete",
      title: L("Practice: Live coding: a city field", "Практика: Задача наживо: поле міста"),
      solution: `<label for="city">City</label>
<input id="city" name="city" list="cities" required>
<datalist id="cities">
  <option value="Kyiv"></option>
  <option value="Lviv"></option>
  <option value="Odesa"></option>
</datalist>

<label for="delivery">Delivery city</label>
<select id="delivery" name="delivery" required>
  <option value="">Choose a city</option>
  <option>Kyiv</option>
  <option>Lviv</option>
  <option>Odesa</option>
</select>
`,
      checks: [
        check("1", L("A field with hints", "Поле з підказками"), "input[list][name][required]", "refs(input, list)", "3 datalist > option", "name(input) ~ /^city$/i"),
        check("2", L("The hints: `Kyiv`, `Lviv`, `Odesa`", "Підказки: `Kyiv`, `Lviv`, `Odesa`"), "datalist option[value=Kyiv]", "datalist option[value=Lviv]", "datalist option[value=Odesa]"),
        check("3", L("A list without free input", "Список без вільного введення"), "select[name][required] > option:first-child[value=\"\"]", "4 select > option", "name(select) ~ /^delivery city$/i"),
      ],
    }),
    htmlPractice({
      slug: "live-refactor",
      title: L("Practice: Live coding: a review", "Практика: Задача наживо: код-рев'ю"),
      starter: `<div style="display: flex">
  <a class="active">Home</a>
  <a href="javascript:go('/tents')">Tents</a>
</div>
<input placeholder="Search..." onchange="search(this.value)">
<div class="card" style="border: 1px solid">
  <img src="nova.jpg" alt="image">
  <b>Nova</b>
  <a onclick="add(1)">Add to cart</a>
</div>
`,
      solution: `<nav>
  <ul>
    <li><a href="/" class="active" aria-current="page">Home</a></li>
    <li><a href="/tents">Tents</a></li>
  </ul>
</nav>
<search>
  <form action="/search">
    <label>Search <input type="search" name="q"></label>
    <button>Find</button>
  </form>
</search>
<article class="card">
  <img src="nova.jpg" alt="A green tent">
  <h2>Nova</h2>
  <button type="button">Add to cart</button>
</article>
`,
      checks: [
        check("1", L("The menu is a list of real links", "Меню — список справжніх посилань"), "2 nav ul > li > a[href^=\"/\"]", "a[href=\"/tents\"]"),
        check("2", L("The current page is marked", "Поточну сторінку позначено"), "nav a[aria-current=page] ~ /^home$/i"),
        check("3", L("The search is a form with GET and a label", "Пошук — форма з GET і підписом"), "form:not([method=post i]) input[type=search][name]", "labels(input)"),
        check("4", L("The card is an article with a heading", "Картка — стаття із заголовком"), "article :is(h1, h2, h3) ~ /^nova$/i", "article img[alt]:not([alt=\"\"], [alt=image i])"),
        check("5", L("The action is a button", "Дія — кнопка"), "article button ~ /^add to cart$/i"),
        check("6", L("No inline styles and handlers", "Немає вбудованих стилів та обробників"), "! [style], [onclick], [onchange], [href^=\"javascript\"]", "nav"),
      ],
    }),
    htmlPractice({
      slug: "live-progressive",
      title: L("Practice: Live coding: without JavaScript", "Практика: Задача наживо: без JavaScript"),
      solution: `<h1>Tasks</h1>
<form action="/tasks" method="post">
  <label>New task <input name="task" required></label>
  <button>Add</button>
</form>
<nav aria-label="Filter">
  <ul>
    <li><a href="?show=all" aria-current="page">All</a></li>
    <li><a href="?show=done">Done</a></li>
  </ul>
</nav>
<ul>
  <li>
    Buy a tent
    <form action="/tasks/1" method="post">
      <button name="action" value="done" aria-label="Done: Buy a tent">Done</button>
      <button name="action" value="delete" aria-label="Delete: Buy a tent">Delete</button>
    </form>
  </li>
  <li>
    Pack
    <form action="/tasks/2" method="post">
      <button name="action" value="done" aria-label="Done: Pack">Done</button>
      <button name="action" value="delete" aria-label="Delete: Pack">Delete</button>
    </form>
  </li>
</ul>
`,
      checks: [
        check("1", L("A form for adding", "Форма додавання"), "form[action=\"/tasks\"][method=post i] input[name=task][required]", "labels(input)", "form[action=\"/tasks\"] button:not([type=button]) ~ /^add$/i"),
        check("2", L("Each task has its own form", "У кожної справи власна форма"), "li form[action=\"/tasks/1\"][method=post i]", "li form[action=\"/tasks/2\"][method=post i]"),
        check("3", L("The buttons send the action", "Кнопки надсилають дію"), "2 li form button[name=action][value=done]", "2 li form button[name=action][value=delete]"),
        check("4", L("The names say which task it is", "Назви кажуть, про яку справу йдеться"), "name(form[action=\"/tasks/1\"] button[value=delete]) ~ /delete.*buy a tent/i", "name(form[action=\"/tasks/2\"] button[value=done]) ~ /done.*pack/i"),
        check("5", L("The filter is links, one is current", "Фільтр — посилання, одне поточне"), "a[href=\"?show=all\"][aria-current]", "a[href=\"?show=done\"]:not([aria-current])"),
      ],
    }),
    quiz("html-interview-quiz", L("Quiz: A mock interview", "Квіз: Пробна співбесіда"), [
      q(
        "1",
        L("What does the browser do when it meets `<script src>` without `defer` in the head?", "Що робить браузер, зустрівши в head `<script src>` без `defer`?"),
        [
          L("Skips it", "Пропускає його"),
          L("Runs it after `load`", "Виконує після `load`"),
          L("Stops parsing until the script is downloaded and run", "Зупиняє розбір, доки скрипт не завантажиться й не виконається"),
          L("Downloads it in parallel and runs it at the end", "Завантажує паралельно й виконує наприкінці"),
        ],
        "c",
      ),
      q(
        "2",
        L("Why does hydration in React break on this?\n\n```html\n<p><div>Text</div></p>\n```", "Чому на цьому ламається гідратація в React?\n\n```html\n<p><div>Text</div></p>\n```"),
        [
          L("React doesn't know `<p>`", "React не знає `<p>`"),
          L("The browser fixes the tree", "Браузер змінює дерево"),
          L("The text is too short", "Текст закороткий"),
          L("There's no `key`", "Немає `key`"),
        ],
        "b",
        L("The browser repairs the tree, and it differs from what the server sent", "Браузер лагодить дерево, і воно відрізняється від серверного"),
      ),
      q(
        "3",
        L("What is the preload scanner?", "Що таке preload scanner?"),
        [
          L("A tool of Lighthouse", "Інструмент Lighthouse"),
          L("An antivirus", "Антивірус"),
          L("It finds files ahead of the parser", "Шукає файли наперед"),
          L("The `<link rel=\"preload\">` tag", "Тег `<link rel=\"preload\">`"),
        ],
        "c",
        L("A part of the browser that looks for files ahead while the parser waits", "Частина браузера, що шукає файли наперед, поки парсер чекає"),
      ),
      q(
        "4",
        L("What makes a modal window accessible?", "Що робить модальне вікно доступним?"),
        [
          L("Esc closes it", "Esc його закриває"),
          L("A large `z-index`", "Великий `z-index`"),
          L("It has a name", "Воно має назву"),
          L("The focus moves into it and returns back", "Фокус переходить у нього й повертається назад"),
        ],
        ["a", "c", "d"],
      ),
      q(
        "5",
        L("What's the main disadvantage of CSR for a content site?", "Головна вада CSR для сайту з текстами?"),
        [
          L("It requires a server", "Потрібен сервер"),
          L("It can't have forms", "Не може бути форм"),
          L("There are no links", "Немає посилань"),
          L("The first HTML is empty", "Перший HTML порожній"),
        ],
        "d",
        L("The first HTML is empty: slow start and weak SEO", "Перший HTML порожній: повільний старт і слабке SEO"),
      ),
      q(
        "6",
        L("A design system for React, Angular and plain pages at once. What suits it?", "Дизайн-система водночас для React, Angular і простих сторінок. Що підійде?"),
        [
          L("Web components", "Вебкомпоненти"),
          L("`<iframe>` for each button", "`<iframe>` для кожної кнопки"),
          L("`<template>` without scripts", "`<template>` без скриптів"),
          L("A library of React components", "Бібліотека React-компонентів"),
        ],
        "a",
      ),
      q(
        "7",
        L("What's wrong with `<a href=\"javascript:void(0)\" onclick=\"save()\">Save</a>`?", "Що не так із `<a href=\"javascript:void(0)\" onclick=\"save()\">Save</a>`?"),
        [
          L("Nothing", "Нічого"),
          L("`void(0)` is a syntax error", "`void(0)` — синтаксична помилка"),
          L("CSP will block it", "CSP його заблокує"),
          L("It's an action: `<button>` is needed", "Це дія: потрібен `<button>`"),
        ],
        ["c", "d"],
      ),
      q(
        "8",
        L("How do you check accessibility quickly before a release?", "Як швидко перевірити доступність перед релізом?"),
        [
          L("Ask the designer", "Запитати дизайнера"),
          L("Look at it in two browsers", "Подивитися у двох браузерах"),
          L("Use Tab and run axe", "Пройти Tab і запустити axe"),
          L("Check the colors only", "Перевірити лише кольори"),
        ],
        "c",
        L("Go through the page with Tab and run axe", "Пройти сторінку через Tab і запустити axe"),
      ),
    ]),
  ],
};
