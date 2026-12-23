import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlForDynamicsModule: ModuleDef = {
  slug: "html-for-dynamics",
  title: L("HTML in Dynamics 365", "HTML у Dynamics 365"),
  slides: [
    lecture("dynamics-html-where", L("Web resources and PCF", "Веб-ресурси та PCF")),
    htmlPractice({
      slug: "webresource-html",
      title: L("Practice: A web resource page", "Практика: Сторінка веб-ресурсу"),
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Credit limit</title>
    <link rel="stylesheet" href="../css/credit.css">
    <script src="../js/credit.js" defer></script>
  </head>
  <body>
    <h2>Credit limit</h2>
    <output id="limit">—</output>
  </body>
</html>
`,
      checks: [
        check("1", L("A full skeleton: doctype, language, encoding, title", "Повний скелет: doctype, мова, кодування, назва"), "doctype()", "html[lang^=en]", "head > meta[charset]", "head > title ~ /^credit limit$/i"),
        check("2", L("The styles by a relative path", "Стилі відносним шляхом"), "head > link[rel=stylesheet][href=\"../css/credit.css\"]"),
        check("3", L("The script by a relative path, deferred", "Скрипт відносним шляхом, відкладений"), "script[src=\"../js/credit.js\"]:is([defer], [type=module])"),
        check("4", L("The heading and the place for the sum", "Заголовок і місце для суми"), "body > h2 ~ /^credit limit$/i", "output#limit ~ /^—$/"),
      ],
    }),
    htmlPractice({
      slug: "dynamics-grid",
      title: L("Practice: A list of contacts", "Практика: Список контактів"),
      starter: `<!-- Olena Koval, olena@contoso.com, +380 44 123 45 67 -->
`,
      solution: `<table>
  <caption>Contacts</caption>
  <thead>
    <tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Phone</th></tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row"><a href="#" data-id="c1">Olena Koval</a></th>
      <td><a href="mailto:olena@contoso.com">olena@contoso.com</a></td>
      <td><a href="tel:+380441234567">+380 44 123 45 67</a></td>
    </tr>
  </tbody>
</table>
<p id="status" role="status"></p>
`,
      checks: [
        check("1", L("A table `Contacts` with three column headers", "Таблиця `Contacts` із трьома заголовками колонок"), "table > caption ~ /^contacts$/i", "3 thead th[scope=col]", "grid(table, 3x2)"),
        check("2", L("The name is a row header with a link for the script", "Ім'я — заголовок рядка з посиланням для скрипту"), "th[scope=row] > a[data-id=c1] ~ /^olena koval$/i"),
        check("3", L("The email and the phone are clickable", "Пошта й телефон клікабельні"), "td a[href=\"mailto:olena@contoso.com\"]", "td a[href=\"tel:+380441234567\"]"),
        check("4", L("A polite message area", "Чемне місце для повідомлень"), "#status:is([role=status], [aria-live=polite])"),
      ],
    }),
    lecture("power-pages-html", L("Power Pages and Liquid", "Power Pages і Liquid")),
    htmlPractice({
      slug: "liquid-list",
      title: L("Practice: A list of cases", "Практика: Список звернень"),
      starter: `{% for c in cases.results.entities %}
  <div>{{ c.title }}</div>
{% endfor %}
`,
      solution: `<section>
  <h2>My cases</h2>
  <ul>
    {% for c in cases.results.entities %}
      <li><a href="/case?id={{ c.incidentid }}">{{ c.title | escape }}</a></li>
    {% else %}
      <li>No cases yet</li>
    {% endfor %}
  </ul>
</section>
`,
      checks: [
        check("1", L("A section with the heading `My cases`", "Розділ із заголовком `My cases`"), "section > h2 ~ /^my cases$/i"),
        check("2", L("A list with a link in the loop", "Список із посиланням у циклі"), "section ul > li > a[href=\"/case?id={{ c.incidentid }}\"]", "source /for c in cases\\.results\\.entities/"),
        check("3", L("The title is escaped", "Назву екрановано"), "source /\\{\\{\\s*c\\.title\\s*\\|\\s*escape\\s*\\}\\}/"),
        check("4", L("A message for an empty list", "Повідомлення для порожнього списку"), "source /\\{%-?\\s*else\\s*-?%\\}/", "ul > li ~ /^no cases yet$/i"),
      ],
    }),
    htmlPractice({
      slug: "liquid-search",
      title: L("Practice: A safe search", "Практика: Безпечний пошук"),
      starter: `<p><b>Results: {{ request.params['q'] }}</b></p>
<form method="post">
  <input name="q" value="{{ request.params['q'] }}">
  <button>Find</button>
</form>
`,
      solution: `<h1>Results: {{ request.params['q'] | escape }}</h1>
<search>
  <form method="get">
    <label>Search <input type="search" name="q" value="{{ request.params['q'] | escape }}"></label>
    <button>Find</button>
  </form>
</search>
`,
      checks: [
        check("1", L("The query is escaped in the heading", "Запит екрановано в заголовку"), "h1 ~ /results: \\{\\{ request\\.params\\['q'\\] \\| ?escape/i"),
        check("2", L("The query is escaped in the field", "Запит екрановано в полі"), "input[name=q][value*=escape]"),
        check("3", L("A search landmark with a GET form", "Орієнтир пошуку з формою GET"), ":is(search, [role=search]) form:not([method=post i]), form[role=search]:not([method=post i])"),
        check("4", L("A search field with the label `Search`", "Поле пошуку з підписом `Search`"), "input[type=search][name=q]", "name(input) ~ /^search/i"),
      ],
    }),
    htmlPractice({
      slug: "portal-form",
      title: L("Practice: A form on a portal", "Практика: Форма на порталі"),
      solution: `<form action="/new-case" method="post" enctype="multipart/form-data">
  <label for="customer">Customer</label>
  <input id="customer" name="customer" class="form-control" value="{{ user.fullname | escape }}" readonly>

  <label for="topic">Topic</label>
  <select id="topic" name="topic" class="form-select" required>
    <option value="">Choose a topic</option>
    <option value="billing">Billing</option>
    <option value="support">Support</option>
  </select>

  <label for="description">Description</label>
  <textarea id="description" name="description" class="form-control" required maxlength="2000"></textarea>

  <label for="files">Files</label>
  <input id="files" name="files" type="file" multiple>

  <button class="btn btn-primary">Submit</button>
</form>
`,
      checks: [
        check("1", L("The form can send files with POST to `/new-case`", "Форма вміє надсилати файли через POST на `/new-case`"), "form[action=\"/new-case\"][method=post i][enctype=\"multipart/form-data\"]"),
        check("2", L("The customer: filled in, read-only, sent", "Клієнт: заповнено, лише читання, надсилається"), "input[name=customer][readonly][value*=\"user.fullname\"][value*=escape]"),
        check("3", L("The topic: required, with an empty option first", "Тема: обов'язкова, першим — порожній варіант"), "select[name=topic][required] > option:first-child[value=\"\"]", "3 select > option"),
        check("4", L("The description: required, up to 2000 characters", "Опис: обов'язковий, до 2000 символів"), "textarea[name=description][required][maxlength=\"2000\"]"),
        check("5", L("Several files", "Кілька файлів"), "input[type=file][name=files][multiple]"),
        check("6", L("All the fields have labels, the button has classes", "Усі поля мають підписи, кнопка — класи"), "labels(input, select, textarea)", "button.btn.btn-primary ~ /^submit$/i"),
      ],
    }),
    quiz("dynamics-html-quiz", L("Quiz: HTML in Dynamics 365", "Квіз: HTML у Dynamics 365"), [
      q(
        "1",
        L("The page `new_/pages/a.html` needs `new_/css/a.css`. Which path?", "Сторінці `new_/pages/a.html` потрібен `new_/css/a.css`. Який шлях?"),
        [
          L("`C:/css/a.css`", "`C:/css/a.css`"),
          L("`new_/css/a.css`", "`new_/css/a.css`"),
          L("`/css/a.css`", "`/css/a.css`"),
          L("`../css/a.css`", "`../css/a.css`"),
        ],
        "d",
      ),
      q(
        "2",
        L("Why shouldn't you change `parent.document` from a web resource?", "Чому не варто змінювати `parent.document` із веб-ресурсу?"),
        [
          L("It requires a license", "Для цього потрібна ліцензія"),
          L("The frame has no access to JavaScript", "У фрейму немає доступу до JavaScript"),
          L("The form's markup may change any time", "Розмітка форми може змінитися"),
          L("It's slow", "Це повільно"),
        ],
        "c",
        L("The form's markup is unsupported and changes with updates", "Розмітка форми не підтримується і змінюється з оновленнями"),
      ),
      q(
        "3",
        L("Where does Liquid run?", "Де виконується Liquid?"),
        [
          L("In the database", "У базі даних"),
          L("In the browser", "У браузері"),
          L("On the server", "На сервері"),
          L("In Power Automate", "У Power Automate"),
        ],
        "c",
      ),
      q(
        "4",
        L("What's wrong here?\n\n```html\n<p>You searched for {{ request.params['q'] }}</p>\n```", "Що тут не так?\n\n```html\n<p>You searched for {{ request.params['q'] }}</p>\n```"),
        [
          L("There's no `| escape`: an XSS hole", "Немає `| escape`: дірка для XSS"),
          L("Single quotes are forbidden", "Одинарні лапки заборонено"),
          L("`<p>` can't contain Liquid", "`<p>` не може містити Liquid"),
          L("`request` doesn't exist in Liquid", "`request` у Liquid не існує"),
        ],
        "a",
      ),
      q(
        "5",
        L("How do you put a customer's name into a web resource safely?", "Як безпечно вивести ім'я клієнта у веб-ресурсі?"),
        [
          L("`el.innerHTML = name`", "`el.innerHTML = name`"),
          L("`el.textContent = name`", "`el.textContent = name`"),
          L("`el.outerHTML = name`", "`el.outerHTML = name`"),
          L("`document.write(name)`", "`document.write(name)`"),
        ],
        "b",
      ),
      q(
        "6",
        L("What should a PCF control's field be called for a screen reader?", "Як назвати поле PCF-контролу для екранного читача?"),
        [
          L("By the control's technical name", "Технічною назвою контролу"),
          L("Nothing is needed", "Нічого не потрібно"),
          L("By the field's label: `context.mode.label`", "Підписом поля: `context.mode.label`"),
          L("“Input”", "«Input»"),
        ],
        "c",
      ),
    ]),
  ],
};
