import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlA11yGymModule: ModuleDef = {
  slug: "html-a11y-gym",
  title: L("Gym: accessible widgets", "Тренажер: доступні віджети"),
  slides: [
    lecture("apg-patterns", L("Patterns of widgets", "Зразки віджетів")),
    htmlPractice({
      slug: "a11y-switch",
      title: L("Practice: A switch", "Практика: Перемикач"),
      starter: `<div class="switch off" onclick="toggle()"></div> Notifications
`,
      solution: `<button type="button" role="switch" aria-checked="false">Notifications</button>
`,
      checks: [
        check("1", L("A button with the role `switch`", "Кнопка з роллю `switch`"), "button[role=switch][type=button]"),
        check("2", L("It's off", "Вимкнено"), "[role=switch][aria-checked=false]"),
        check("3", L("The name is `Notifications`", "Назва — `Notifications`"), "name([role=switch]) ~ /^notifications$/i"),
      ],
    }),
    htmlPractice({
      slug: "a11y-accordion",
      title: L("Practice: An accordion with headings", "Практика: Акордеон із заголовками"),
      starter: `<h3>Delivery</h3>
<div>Two days.</div>
<h3>Payment</h3>
<div>By card.</div>
`,
      solution: `<h3><button type="button" id="b1" aria-expanded="true" aria-controls="p1">Delivery</button></h3>
<div id="p1" role="region" aria-labelledby="b1">Two days.</div>
<h3><button type="button" id="b2" aria-expanded="false" aria-controls="p2">Payment</button></h3>
<div id="p2" role="region" aria-labelledby="b2" hidden>By card.</div>
`,
      checks: [
        check("1", L("The buttons are in the headings", "Кнопки — в заголовках"), "2 h3 > button[type=button]"),
        check("2", L("The states: open, closed", "Стани: відкрито, закрито"), "h3:first-of-type > button[aria-expanded=true]", "h3:last-of-type > button[aria-expanded=false]"),
        check("3", L("The buttons know their panels", "Кнопки знають свої панелі"), "refs(h3 > button, aria-controls)"),
        check("4", L("The panels are regions named by the buttons", "Панелі — області, названі кнопками"), "2 [role=region], section[aria-labelledby]", "refs([role=region], aria-labelledby)"),
        check("5", L("The second one is hidden", "Другу сховано"), "1 [hidden]", "[hidden] ~ /by card/i"),
      ],
    }),
    htmlPractice({
      slug: "a11y-combobox",
      title: L("Practice: A field with suggestions", "Практика: Поле з підказками"),
      starter: `<label for="city">City</label>
<input id="city" name="city" value="K">
<ul>
  <li>Kyiv</li>
  <li>Kharkiv</li>
</ul>
`,
      solution: `<label for="city">City</label>
<input id="city" name="city" value="K" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="cities" aria-autocomplete="list" aria-activedescendant="c1">
<ul id="cities" role="listbox" aria-label="Cities">
  <li id="c1" role="option" aria-selected="true">Kyiv</li>
  <li id="c2" role="option" aria-selected="false">Kharkiv</li>
</ul>
`,
      checks: [
        check("1", L("The field is an open combobox with a list", "Поле — відкритий combobox зі списком"), "input[role=combobox][aria-expanded=true][aria-autocomplete=list]", "refs(input, aria-controls)"),
        check("2", L("The list is a `listbox` with two `option`s", "Список — `listbox` із двома `option`"), "2 [role=listbox] > [role=option][id]"),
        check("3", L("The first option is active and selected", "Перший варіант активний і вибраний"), "refs(input, aria-activedescendant)", "[role=option]:first-child[aria-selected=true]"),
        check("4", L("The field has a label, the browser's suggestions are off", "Поле має підпис, підказки браузера вимкнено"), "name(input) ~ /^city$/i", "input[autocomplete=off]"),
      ],
    }),
    htmlPractice({
      slug: "a11y-alertdialog",
      title: L("Practice: An urgent question", "Практика: Термінове питання"),
      solution: `<dialog role="alertdialog" aria-labelledby="t" aria-describedby="d">
  <h2 id="t">Delete 5 records?</h2>
  <p id="d">This can't be undone.</p>
  <form method="dialog">
    <button value="cancel" autofocus>Cancel</button>
    <button value="delete">Delete</button>
  </form>
</dialog>
`,
      checks: [
        check("1", L("A dialog of the `alertdialog` kind", "Діалог виду `alertdialog`"), "dialog[role=alertdialog]"),
        check("2", L("The name is the heading, the description is the text", "Назва — заголовок, опис — текст"), "name(dialog) ~ /^delete 5 records\\?$/i", "refs(dialog, aria-describedby)"),
        check("3", L("Two buttons close it", "Дві кнопки його закривають"), "dialog form[method=dialog] button[value=cancel]", "dialog form[method=dialog] button[value=delete]"),
        check("4", L("The focus is on the safe one", "Фокус — на безпечній"), "button[value=cancel][autofocus]"),
      ],
    }),
    htmlPractice({
      slug: "a11y-carousel",
      title: L("Practice: A carousel", "Практика: Карусель"),
      solution: `<section aria-label="Our tents" aria-roledescription="carousel">
  <button type="button" aria-label="Previous slide">‹</button>
  <button type="button" aria-label="Next slide">›</button>
  <div role="group" aria-roledescription="slide" aria-label="1 of 3"><img src="1.jpg" alt="A green tent"></div>
  <div role="group" aria-roledescription="slide" aria-label="2 of 3" hidden><img src="2.jpg" alt="An orange tent"></div>
  <div role="group" aria-roledescription="slide" aria-label="3 of 3" hidden><img src="3.jpg" alt="A blue tent"></div>
</section>
`,
      checks: [
        check("1", L("A section `Our tents` of the kind `carousel`", "Розділ `Our tents` виду `carousel`"), ":is(section, [role=region], [role=group])[aria-label=\"Our tents\" i][aria-roledescription=carousel]"),
        check("2", L("Two buttons with names", "Дві кнопки з назвами"), "name(button) ~ /^previous slide$/i", "name(button) ~ /^next slide$/i"),
        check("3", L("Three slides with names", "Три слайди з назвами"), "3 [role=group][aria-roledescription=slide]", "[aria-label=\"1 of 3\"]", "[aria-label=\"3 of 3\"]"),
        check("4", L("The pictures are described", "Картинки описано"), "[role=group] img => [alt]:not([alt=\"\"])", "3 img"),
        check("5", L("Only the first slide is seen", "Видно лише перший слайд"), "[aria-label=\"1 of 3\"]:not([hidden])", "2 [role=group][hidden]"),
      ],
    }),
    htmlPractice({
      slug: "a11y-tree",
      title: L("Practice: A tree of folders", "Практика: Дерево тек"),
      starter: `<ul>
  <li>Documents
    <ul>
      <li>CV</li>
      <li>Photos</li>
    </ul>
  </li>
  <li>Music</li>
</ul>
`,
      solution: `<ul role="tree" aria-label="Files">
  <li role="treeitem" aria-expanded="true" tabindex="0">Documents
    <ul role="group">
      <li role="treeitem" tabindex="-1">CV</li>
      <li role="treeitem" tabindex="-1">Photos</li>
    </ul>
  </li>
  <li role="treeitem" aria-expanded="false" tabindex="-1">Music</li>
</ul>
`,
      checks: [
        check("1", L("A tree called `Files` with four items", "Дерево з назвою `Files` із чотирьох пунктів"), "ul[role=tree][aria-label=\"Files\" i]", "4 li[role=treeitem]"),
        check("2", L("The inner list is a group", "Внутрішній список — група"), "li[role=treeitem] > ul[role=group] > li[role=treeitem]"),
        check("3", L("`Documents` is expanded, `Music` is collapsed", "`Documents` розгорнуто, `Music` згорнуто"), "1 [aria-expanded=true]", "[aria-expanded=true] ~ /^documents/i", "[aria-expanded=false] ~ /^music$/i"),
        check("4", L("Only the first one is in the Tab order", "У порядку Tab лише перший"), "1 [tabindex=\"0\"]", "3 [tabindex=\"-1\"]", "[role=tree] > li:first-child[tabindex=\"0\"]"),
      ],
    }),
    htmlPractice({
      slug: "a11y-link-names",
      title: L("Practice: Read more about what?", "Практика: Читати далі про що?"),
      starter: `<article>
  <h3>A new comet</h3>
  <a href="/comet">Read more</a>
</article>
<article>
  <h3>The rover is awake</h3>
  <a href="/rover">Read more</a>
</article>
`,
      solution: `<article>
  <h3 id="n1">A new comet</h3>
  <a href="/comet" id="l1" aria-labelledby="l1 n1">Read more</a>
</article>
<article>
  <h3 id="n2">The rover is awake</h3>
  <a href="/rover" id="l2" aria-labelledby="l2 n2">Read more</a>
</article>
`,
      checks: [
        check("1", L("The visible text is the same", "Видимий текст той самий"), "2 article a", "a ~ /^read more$/i"),
        check("2", L("The first name mentions the comet", "Перша назва згадує комету"), "name(a[href=\"/comet\"]) ~ /read more:? a new comet/i"),
        check("3", L("The second name mentions the rover", "Друга назва згадує марсохід"), "name(a[href=\"/rover\"]) ~ /read more:? the rover is awake/i"),
        check("4", L("The names come from elements, not `aria-label`", "Назви — з елементів, а не з `aria-label`"), "refs(a, aria-labelledby)", "! [aria-label]"),
      ],
    }),
    htmlPractice({
      slug: "a11y-loading",
      title: L("Practice: It's loading", "Практика: Завантажується"),
      starter: `<button type="button" disabled>Refresh</button>
<ul>
  <li class="skeleton"></li>
  <li class="skeleton"></li>
</ul>
`,
      solution: `<button type="button" aria-disabled="true">Refresh</button>
<p role="status">Loading the news…</p>
<ul aria-busy="true">
  <li class="skeleton" aria-hidden="true"></li>
  <li class="skeleton" aria-hidden="true"></li>
</ul>
`,
      checks: [
        check("1", L("The list is busy", "Список зайнятий"), "ul[aria-busy=true]"),
        check("2", L("The bars are hidden", "Смуги сховано"), "2 ul > li[aria-hidden=true]"),
        check("3", L("The message is announced politely", "Повідомлення оголошується чемно"), ":is([role=status], [aria-live=polite]) ~ /loading the news/i"),
        check("4", L("The button stays in the Tab order", "Кнопка лишається в порядку Tab"), "button[aria-disabled=true]:not([disabled])"),
      ],
    }),
    htmlPractice({
      slug: "a11y-required-legend",
      title: L("Practice: A form that explains itself", "Практика: Форма, яка пояснює себе"),
      starter: `<form>
  <label for="name">Name *</label> <input id="name" name="name">

  <p>Date of birth (for example, 24 8 1991)</p>
  Day <input name="day">
  Month <input name="month">
  Year <input name="year">
</form>
`,
      solution: `<form>
  <p>Fields marked * are required</p>
  <label for="name">Name <span aria-hidden="true">*</span></label> <input id="name" name="name" required>

  <fieldset aria-describedby="hint">
    <legend>Date of birth</legend>
    <p id="hint">For example, 24 8 1991</p>
    <label>Day <input name="day" inputmode="numeric" autocomplete="bday-day"></label>
    <label>Month <input name="month" inputmode="numeric" autocomplete="bday-month"></label>
    <label>Year <input name="year" inputmode="numeric" autocomplete="bday-year"></label>
  </fieldset>
</form>
`,
      checks: [
        check("1", L("The explanation comes before the fields", "Пояснення — перед полями"), "form p ~ /fields marked \\* are required/i", "form p >> input"),
        check("2", L("The asterisk is hidden, the field is required", "Зірочку сховано, поле обов'язкове"), "label [aria-hidden=true] ~ /^\\*$/", "input[name=name][required]"),
        check("3", L("A group `Date of birth` with a connected hint", "Група `Date of birth` із пов'язаною підказкою"), "fieldset > legend ~ /^date of birth$/i", "refs(fieldset[aria-describedby], aria-describedby)"),
        check("4", L("Three labelled fields with autofill", "Три підписані поля з автозаповненням"), "labels(fieldset input)", "[name=day][autocomplete=bday-day]", "[name=month][autocomplete=bday-month]", "[name=year][autocomplete=bday-year]"),
      ],
    }),
    quiz("a11y-gym-quiz", L("Quiz: Accessible widgets", "Квіз: Доступні віджети"), [
      q(
        "1",
        L("Which widget needs `role=\"menu\"`?", "Якому віджету потрібна `role=\"menu\"`?"),
        [
          L("A list of cities", "Список міст"),
          L("A list of links in the footer", "Список посилань у підвалі"),
          L("A menu of commands in an editor", "Меню команд у редакторі"),
          L("A site's navigation", "Навігація сайту"),
        ],
        "c",
      ),
      q(
        "2",
        L("What is roving tabindex?", "Що таке roving tabindex?"),
        [
          L("Random tabindex values", "Випадкові значення tabindex"),
          L("Tab that goes in a circle", "Tab, що ходить по колу"),
          L("`tabindex=\"1\"` for everyone", "`tabindex=\"1\"` для всіх"),
          L("Only one item has `0`", "Лише один пункт має `0`"),
        ],
        "d",
        L("One item has `0`, the others `-1`, and the arrows move it", "Один пункт має `0`, решта `-1`, а стрілки його пересувають"),
      ),
      q(
        "3",
        L("Why `aria-disabled` instead of `disabled`?", "Навіщо `aria-disabled` замість `disabled`?"),
        [
          L("It also stops clicks", "Воно ще й зупиняє кліки"),
          L("It's required by the standard", "Цього вимагає стандарт"),
          L("It's shorter", "Коротше"),
          L("The button stays focusable", "Кнопка лишається у Tab"),
        ],
        "d",
        L("The button stays in the Tab order and can explain itself", "Кнопка лишається в порядку Tab і може пояснити себе"),
      ),
      q(
        "4",
        L("`aria-labelledby=\"a b\"`. What's the name?", "`aria-labelledby=\"a b\"`. Яка назва?"),
        [
          L("Both texts in a row", "Обидва тексти"),
          L("The word “a b”", "Слово «a b»"),
          L("An error", "Помилка"),
          L("Only the first one", "Лише перший"),
        ],
        "a",
        L("The texts of both elements in a row", "Тексти обох елементів поспіль"),
      ),
      q(
        "5",
        L("What's obligatory besides the roles?", "Що обов'язкове, крім ролей?"),
        [
          L("An icon", "Піктограма"),
          L("Working from the keyboard", "Робота з клавіатури"),
          L("The states that a script changes", "Стани, які змінює скрипт"),
          L("`tabindex=\"1\"`", "`tabindex=\"1\"`"),
        ],
        ["b", "c"],
      ),
    ]),
  ],
};
