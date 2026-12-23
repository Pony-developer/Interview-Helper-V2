import type { ModuleDef } from "../types";
import { L, q, quiz } from "./shared";

export const htmlMarathonModule: ModuleDef = {
  slug: "html-marathon",
  title: L("Quiz marathon", "Марафон квізів"),
  slides: [
    quiz("marathon-tags", L("Quiz: Which tag?", "Квіз: Який тег?"), [
      q(
        "1",
        L("The main content of a page", "Основний вміст сторінки"),
        [
          L("`<section>`", "`<section>`"),
          L("`<body>`", "`<body>`"),
          L("`<article>`", "`<article>`"),
          L("`<main>`", "`<main>`"),
        ],
        "d",
      ),
      q(
        "2",
        L("A publication date", "Дата публікації"),
        [
          L("`<small>`", "`<small>`"),
          L("`<data>`", "`<data>`"),
          L("`<time>`", "`<time>`"),
          L("`<date>`", "`<date>`"),
        ],
        "c",
      ),
      q(
        "3",
        L("The title of a book in a text", "Назва книжки в тексті"),
        [
          L("`<title>`", "`<title>`"),
          L("`<cite>`", "`<cite>`"),
          L("`<em>`", "`<em>`"),
          L("`<q>`", "`<q>`"),
        ],
        "b",
      ),
      q(
        "4",
        L("A caption of a photo", "Підпис до фото"),
        [
          L("`<figcaption>`", "`<figcaption>`"),
          L("`<caption>`", "`<caption>`"),
          L("`<legend>`", "`<legend>`"),
          L("`<label>`", "`<label>`"),
        ],
        "a",
      ),
      q(
        "5",
        L("The name of a group of radios", "Назва групи радіокнопок"),
        [
          L("`<label>`", "`<label>`"),
          L("`<legend>`", "`<legend>`"),
          L("`<h3>`", "`<h3>`"),
          L("`<caption>`", "`<caption>`"),
        ],
        "b",
      ),
      q(
        "6",
        L("The sum of an order that a script recalculates", "Сума замовлення, яку перераховує скрипт"),
        [
          L("`<data>`", "`<data>`"),
          L("`<output>`", "`<output>`"),
          L("`<meter>`", "`<meter>`"),
          L("`<samp>`", "`<samp>`"),
        ],
        "b",
      ),
      q(
        "7",
        L("The visible title of `<details>`", "Видима назва `<details>`"),
        [
          L("`<legend>`", "`<legend>`"),
          L("`<summary>`", "`<summary>`"),
          L("`<title>`", "`<title>`"),
          L("`<h2>`", "`<h2>`"),
        ],
        "b",
      ),
      q(
        "8",
        L("A word found by a search", "Слово, знайдене пошуком"),
        [
          L("`<search>`", "`<search>`"),
          L("`<em>`", "`<em>`"),
          L("`<mark>`", "`<mark>`"),
          L("`<strong>`", "`<strong>`"),
        ],
        "c",
      ),
      q(
        "9",
        L("A term and its description", "Термін і його опис"),
        [
          L("`<th>`, `<td>`", "`<th>`, `<td>`"),
          L("`<b>`, `<i>`", "`<b>`, `<i>`"),
          L("`<dt>`, `<dd>`", "`<dt>`, `<dd>`"),
          L("`<li>`, `<p>`", "`<li>`, `<p>`"),
        ],
        "c",
      ),
      q(
        "10",
        L("A keyboard shortcut", "Сполучення клавіш"),
        [
          L("`<kbd>`", "`<kbd>`"),
          L("`<key>`", "`<key>`"),
          L("`<var>`", "`<var>`"),
          L("`<code>`", "`<code>`"),
        ],
        "a",
      ),
      q(
        "11",
        L("A change of topic inside an article", "Зміна теми всередині статті"),
        [
          L("`<hr>`", "`<hr>`"),
          L("`<section>`", "`<section>`"),
          L("`<br>`", "`<br>`"),
          L("`<wbr>`", "`<wbr>`"),
        ],
        "a",
      ),
      q(
        "12",
        L("The contacts of the article's author", "Контакти автора статті"),
        [
          L("`<contact>`", "`<contact>`"),
          L("`<footer>`", "`<footer>`"),
          L("`<address>`", "`<address>`"),
          L("`<aside>`", "`<aside>`"),
        ],
        "c",
      ),
    ]),
    quiz("marathon-output", L("Quiz: What will the browser do?", "Квіз: Що зробить браузер?"), [
      q(
        "1",
        L("How many paragraphs will be in the DOM?\n\n```html\n<p>One <div>Two</div> Three</p>\n```", "Скільки абзаців буде в DOM?\n\n```html\n<p>One <div>Two</div> Three</p>\n```"),
        [
          L("Three", "Три"),
          L("Two", "Два"),
          L("None", "Жодного"),
          L("One", "Один"),
        ],
        "b",
        L("Two: the second one is empty", "Два: другий порожній"),
      ),
      q(
        "2",
        L("What will be in the field?\n\n```html\n<textarea>  <b>Hi</b></textarea>\n```", "Що буде в полі?\n\n```html\n<textarea>  <b>Hi</b></textarea>\n```"),
        [
          L("` <b>Hi</b>`", "` <b>Hi</b>`"),
          L("A bold “Hi”", "Жирне «Hi»"),
          L("Nothing", "Нічого"),
          L("`Hi`", "`Hi`"),
        ],
        "a",
        L("The text `  <b>Hi</b>` with tags", "Текст `  <b>Hi</b>` із тегами"),
      ),
      q(
        "3",
        L("Which option is selected?\n\n```html\n<select>\n  <option>A</option>\n  <option disabled>B</option>\n  <option>C</option>\n</select>\n```", "Який варіант вибрано?\n\n```html\n<select>\n  <option>A</option>\n  <option disabled>B</option>\n  <option>C</option>\n</select>\n```"),
        [
          L("C", "C"),
          L("A", "A"),
          L("None", "Жоден"),
          L("B", "B"),
        ],
        "b",
      ),
      q(
        "4",
        L("What will be visible?\n\n```html\n<details>\n  <p>Hello</p>\n</details>\n```", "Що буде видно?\n\n```html\n<details>\n  <p>Hello</p>\n</details>\n```"),
        [
          L("An error", "Помилку"),
          L("“Details”", "«Деталі»"),
          L("Nothing", "Нічого"),
          L("`Hello`", "`Hello`"),
        ],
        "b",
        L("The word “Details” (in the browser's language) with a triangle", "Слово «Деталі» (мовою браузера) із трикутником"),
      ),
      q(
        "5",
        L("Where will the text be?\n\n```html\n<table>Hi<tr><td>1</td></tr></table>\n```", "Де опиниться текст?\n\n```html\n<table>Hi<tr><td>1</td></tr></table>\n```"),
        [
          L("In the first cell", "У першій клітинці"),
          L("Below the table", "Під таблицею"),
          L("It will vanish", "Зникне"),
          L("Above the table", "Над таблицею"),
        ],
        "d",
      ),
      q(
        "6",
        L("Is the checkbox chosen?\n\n```html\n<input type=\"checkbox\" checked=\"no\">\n```", "Чи вибрано прапорець?\n\n```html\n<input type=\"checkbox\" checked=\"no\">\n```"),
        [
          L("No", "Ні"),
          L("It depends on the browser", "Залежить від браузера"),
          L("Yes", "Так"),
          L("Half-chosen", "Наполовину"),
        ],
        "c",
      ),
      q(
        "7",
        L("What will `5` become?\n\n```html\n<ol reversed><li>A</li><li value=\"5\">B</li><li>C</li></ol>\n```", "Чим стане `5`?\n\n```html\n<ol reversed><li>A</li><li value=\"5\">B</li><li>C</li></ol>\n```"),
        [
          L("The number of B, and C will be 6", "Номером B, а C матиме 6"),
          L("The number of B, and C will be 4", "Номером B, а C матиме 4"),
          L("It's ignored", "Ігнорується"),
          L("The number of C", "Номером C"),
        ],
        "b",
      ),
      q(
        "8",
        L("Will the form be sent by Enter in the field?\n\n```html\n<form><input name=\"q\"></form>\n```", "Чи надішлеться форма через Enter у полі?\n\n```html\n<form><input name=\"q\"></form>\n```"),
        [
          L("Only in Chrome", "Лише в Chrome"),
          L("Only with `method`", "Лише з `method`"),
          L("Yes, even without a button", "Так, навіть без кнопки"),
          L("No, a button is needed", "Ні, потрібна кнопка"),
        ],
        "c",
      ),
      q(
        "9",
        L("What does the link open?\n\n```html\n<base href=\"https://a.com/x/\">\n<a href=\"y\">Go</a>\n```", "Що відкриє посилання?\n\n```html\n<base href=\"https://a.com/x/\">\n<a href=\"y\">Go</a>\n```"),
        [
          L("`https://a.com/y`", "`https://a.com/y`"),
          L("`y` on the current site", "`y` на поточному сайті"),
          L("Nothing", "Нічого"),
          L("`https://a.com/x/y`", "`https://a.com/x/y`"),
        ],
        "d",
      ),
      q(
        "10",
        L("What will the browser show instead of this?\n\n```html\n<my-widget>Loading…</my-widget>\n```", "Що покаже браузер замість цього?\n\n```html\n<my-widget>Loading…</my-widget>\n```"),
        [
          L("An error", "Помилку"),
          L("Nothing", "Нічого"),
          L("The text `<my-widget>`", "Текст `<my-widget>`"),
          L("The text `Loading…`", "Текст `Loading…`"),
        ],
        "d",
        L("`Loading…`, until a script describes the element", "`Loading…`, доки скрипт не опише елемент"),
      ),
    ]),
    quiz("marathon-attributes", L("Quiz: Attributes", "Квіз: Атрибути"), [
      q(
        "1",
        L("Makes a link download a file", "Змушує посилання завантажити файл"),
        [
          L("`save`", "`save`"),
          L("`target=\"_file\"`", "`target=\"_file\"`"),
          L("`download`", "`download`"),
          L("`rel=\"file\"`", "`rel=\"file\"`"),
        ],
        "c",
      ),
      q(
        "2",
        L("Loads a picture only when it's near", "Завантажує картинку, лише коли вона близько"),
        [
          L("`async`", "`async`"),
          L("`loading=\"lazy\"`", "`loading=\"lazy\"`"),
          L("`defer`", "`defer`"),
          L("`preload=\"none\"`", "`preload=\"none\"`"),
        ],
        "b",
      ),
      q(
        "3",
        L("Says which language the page behind the link is in", "Каже, якою мовою сторінка за посиланням"),
        [
          L("`translate`", "`translate`"),
          L("`srclang`", "`srclang`"),
          L("`lang`", "`lang`"),
          L("`hreflang`", "`hreflang`"),
        ],
        "d",
      ),
      q(
        "4",
        L("Connects a button outside a form with the form", "Пов'язує кнопку поза формою з формою"),
        [
          L("`form=\"id\"`", "`form=\"id\"`"),
          L("`action=\"id\"`", "`action=\"id\"`"),
          L("`for=\"id\"`", "`for=\"id\"`"),
          L("`formid=\"id\"`", "`formid=\"id\"`"),
        ],
        "a",
      ),
      q(
        "5",
        L("Forbids a machine translation", "Забороняє машинний переклад"),
        [
          L("`lang=\"no\"`", "`lang=\"no\"`"),
          L("`translate=\"no\"`", "`translate=\"no\"`"),
          L("`notranslate`", "`notranslate`"),
          L("`hreflang=\"none\"`", "`hreflang=\"none\"`"),
        ],
        "b",
      ),
      q(
        "6",
        L("Opens a `popover` with a click", "Відкриває `popover` кліком"),
        [
          L("`popovertarget`", "`popovertarget`"),
          L("`popoveropen`", "`popoveropen`"),
          L("`for`", "`for`"),
          L("`href`", "`href`"),
        ],
        "a",
      ),
      q(
        "7",
        L("Merges three cells of a row", "Об'єднує три клітинки рядка"),
        [
          L("`span=\"3\"`", "`span=\"3\"`"),
          L("`colspan=\"3\"`", "`colspan=\"3\"`"),
          L("`merge=\"3\"`", "`merge=\"3\"`"),
          L("`rowspan=\"3\"`", "`rowspan=\"3\"`"),
        ],
        "b",
      ),
      q(
        "8",
        L("Shows a number keyboard without changing the type", "Показує цифрову клавіатуру, не змінюючи типу"),
        [
          L("`type=\"digits\"`", "`type=\"digits\"`"),
          L("`inputmode=\"numeric\"`", "`inputmode=\"numeric\"`"),
          L("`pattern=\"\\d\"`", "`pattern=\"\\d\"`"),
          L("`keyboard=\"number\"`", "`keyboard=\"number\"`"),
        ],
        "b",
      ),
      q(
        "9",
        L("Checks that a file from a CDN wasn't replaced", "Перевіряє, що файл із CDN не підмінено"),
        [
          L("`nonce`", "`nonce`"),
          L("`crossorigin`", "`crossorigin`"),
          L("`checksum`", "`checksum`"),
          L("`integrity`", "`integrity`"),
        ],
        "d",
      ),
      q(
        "10",
        L("Makes a block completely unavailable but visible", "Робить блок цілком недоступним, але видимим"),
        [
          L("`hidden`", "`hidden`"),
          L("`inert`", "`inert`"),
          L("`disabled`", "`disabled`"),
          L("`aria-hidden=\"true\"`", "`aria-hidden=\"true\"`"),
        ],
        "b",
      ),
      q(
        "11",
        L("Says the current step of an order", "Каже поточний крок замовлення"),
        [
          L("`aria-step=\"current\"`", "`aria-step=\"current\"`"),
          L("`aria-selected=\"true\"`", "`aria-selected=\"true\"`"),
          L("`data-current`", "`data-current`"),
          L("`aria-current=\"step\"`", "`aria-current=\"step\"`"),
        ],
        "d",
      ),
    ]),
    quiz("marathon-true", L("Quiz: True or false", "Квіз: Правда чи ні"), [
      q(
        "1",
        L("“An `<a>` may wrap a heading and a picture.”", "«`<a>` може обгортати заголовок і картинку.»"),
        [
          L("False", "Ні"),
          L("True", "Правда"),
        ],
        "b",
      ),
      q(
        "2",
        L("“A page without `<h1>` won't open.”", "«Сторінка без `<h1>` не відкриється.»"),
        [
          L("False", "Ні"),
          L("True", "Правда"),
        ],
        "a",
      ),
      q(
        "3",
        L("“`<section>` is the same as `<div>`, only newer.”", "«`<section>` — те саме, що `<div>`, лише новіше.»"),
        [
          L("True", "Правда"),
          L("False", "Ні"),
        ],
        "b",
        L("False: a section is a chapter with a heading", "Ні: section — розділ із заголовком"),
      ),
      q(
        "4",
        L("“HTML comments are visible to visitors in the source.”", "«HTML-коментарі відвідувачі бачать у коді.»"),
        [
          L("True", "Правда"),
          L("False", "Ні"),
        ],
        "a",
      ),
      q(
        "5",
        L("“`required` protects the server from empty values.”", "«`required` захищає сервер від порожніх значень.»"),
        [
          L("True", "Правда"),
          L("False", "Ні"),
        ],
        "b",
        L("False: it's easy to bypass", "Ні: його легко обійти"),
      ),
      q(
        "6",
        L("“`<img>` without `alt` and with `alt=\"\"` is the same.”", "«`<img>` без `alt` і з `alt=\"\"` — те саме.»"),
        [
          L("False", "Ні"),
          L("True", "Правда"),
        ],
        "a",
        L("False: without `alt` the file name will be read", "Ні: без `alt` озвучать назву файлу"),
      ),
      q(
        "7",
        L("“`<br>` needs an end tag.”", "«`<br>` потрібен закривний тег.»"),
        [
          L("False", "Ні"),
          L("True", "Правда"),
        ],
        "a",
        L("False: it's a void element", "Ні: це порожній елемент"),
      ),
      q(
        "8",
        L("“`readonly` fields are sent, `disabled` ones aren't.”", "«Поля з `readonly` надсилаються, з `disabled` — ні.»"),
        [
          L("False", "Ні"),
          L("True", "Правда"),
        ],
        "b",
      ),
      q(
        "9",
        L("“ARIA attributes change the look of an element.”", "«Атрибути ARIA змінюють вигляд елемента.»"),
        [
          L("True", "Правда"),
          L("False", "Ні"),
        ],
        "b",
      ),
      q(
        "10",
        L("“The `lang` attribute may be put on any element.”", "«Атрибут `lang` можна поставити будь-якому елементу.»"),
        [
          L("True", "Правда"),
          L("False: only on `<html>`", "Ні: лише на `<html>`"),
        ],
        "a",
      ),
      q(
        "11",
        L("“`<b>` and `<i>` are removed from the standard.”", "«`<b>` та `<i>` вилучено зі стандарту.»"),
        [
          L("False", "Ні"),
          L("True", "Правда"),
        ],
        "a",
        L("False: they've got new meanings", "Ні: вони дістали нові значення"),
      ),
      q(
        "12",
        L("“`type=\"module\"` scripts need `defer`.”", "«Скриптам `type=\"module\"` потрібен `defer`.»"),
        [
          L("True", "Правда"),
          L("False", "Ні"),
        ],
        "b",
        L("False: they're deferred by themselves", "Ні: вони відкладені самі"),
      ),
    ]),
  ],
};
