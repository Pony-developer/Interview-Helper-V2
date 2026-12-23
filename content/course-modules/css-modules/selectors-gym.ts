import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const selectorsGymModule: ModuleDef = {
  slug: "selectors-gym",
  title: L("Gym 3: selectors", "Тренажер 3: селектори"),
  slides: [
    lecture("selector-patterns", L("Selector patterns for real life", "Селектори для реального життя")),
    cssPractice({
      slug: "sel-between",
      title: L("Practice: Lines between, not around", "Практика: Лінії між, а не довкола"),
      html: `<ul><li>One</li><li>Two</li><li>Three</li><li>Four</li><li>Five</li></ul>
`,
      solution: `li:not(:last-child) { border-bottom: 1px solid silver; }
li:nth-child(n + 2):nth-child(-n + 4) { color: teal; }
`,
      checks: [
        check("lines", L("A line under items 1–4", "Лінія під пунктами 1–4"), "li:nth-child(1) { border-bottom-width: 1px; border-bottom-style: solid; border-bottom-color: silver }", "li:nth-child(4) { border-bottom-style: solid }"),
        check("last", L("No line under the last one", "Під останнім лінії немає"), "li:last-child { border-bottom-style: none }"),
        check("range", L("Items 2–4 are `teal`; 1 and 5 aren't", "Пункти 2–4 `teal`; 1 і 5 ні"), "li:nth-child(2) { color: teal }", "li:nth-child(4) { color: teal }", "li:nth-child(1) { color: !teal }", "li:nth-child(5) { color: !teal }"),
      ],
    }),
    cssPractice({
      slug: "sel-spotlight",
      title: L("Practice: A spotlight on hover", "Практика: Прожектор під час наведення"),
      html: `<div class="cards"><div class="card a">A</div><div class="card b">B</div><div class="card c">C</div></div>
`,
      starter: `.cards { display: flex; gap: 16px; }
.card { flex: 1; padding: 40px; background: lavender; }
`,
      solution: `.cards { display: flex; gap: 16px; }
.card { flex: 1; padding: 40px; background: lavender; transition: opacity 200ms; }
.cards:has(.card:hover) .card:not(:hover) { opacity: 0.5; }
`,
      checks: [
        check("rest", L("Nothing is hovered: all are opaque", "Нічого не наведено: усі непрозорі"), ".card { opacity: 1 }"),
        check("self", L("The hovered card stays opaque", "Наведена картка лишається непрозорою"), ".b:hover { opacity: 1 }"),
        check("others", L("The others are 50%", "Інші — 50%"), ".b:hover + .c { opacity: 0.5 }", ".a:hover ~ .b { opacity: 0.5 }"),
        check("before", L("…including the ones **before** it", "…зокрема й ті, що **перед** нею"), "css /:has\\(|\\.cards:hover/"),
        check("smooth", L("Smoothly", "Плавно"), ".card { transition-duration: >=0.1s }"),
      ],
    }),
    cssPractice({
      slug: "sel-quantity",
      title: L("Practice: Count with CSS", "Практика: Порахуйте через CSS"),
      html: `<ul class="list short"><li>1</li><li>2</li></ul>
<ul class="list long"><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li></ul>
<ul class="list none"></ul>
`,
      starter: `.list { padding: 8px; background: whitesmoke; list-style: none; }
`,
      solution: `.list { padding: 8px; background: whitesmoke; list-style: none; }
.list:has(> :nth-child(4)) { display: flex; gap: 16px; }
.list:empty { display: none; }
`,
      checks: [
        check("long", L("Five items are in a row", "П'ять пунктів у ряд"), "rows(.long li) = 1", "cols(.long li) = 5"),
        check("short", L("Two items are in a column", "Два пункти стовпчиком"), "rows(.short li) = 2"),
        check("empty", L("The empty list is hidden", "Порожній список сховано"), ".none { display: none }"),
        check("honest", L("The classes `short`, `long` and `none` aren't used", "Класи `short`, `long` і `none` не використано"), "css !/\\.(short|long|none)\\b/"),
      ],
    }),
    cssPractice({
      slug: "sel-nth-of",
      title: L("Practice: Only among the needed", "Практика: Лише серед потрібних"),
      html: `<div class="t"><p class="v1">1</p><p hidden>2</p><p class="v2">3</p><p class="v3">4</p><p hidden>5</p><p class="v4">6</p></div>
`,
      solution: `.t p:nth-child(even of :not([hidden])) { background: lavender; }
`,
      checks: [
        check("even", L("The second and fourth visible rows are `lavender`", "Другий і четвертий видимі рядки `lavender`"), ".v2 { background-color: lavender }", ".v4 { background-color: lavender }"),
        check("odd", L("The first and third aren't", "Перший і третій — ні"), ".v1 { background-color: transparent }", ".v3 { background-color: transparent }"),
        check("of", L("You used `of`", "Використано `of`"), "css /:nth-child\\([^)]*\\sof\\s/"),
      ],
    }),
    cssPractice({
      slug: "sel-form-has",
      title: L("Practice: The form reacts", "Практика: Форма реагує"),
      html: `<form class="one"><label><input type="checkbox" required> I agree</label> <button type="button">Buy</button></form>
<form class="two"><label><input type="checkbox" required checked> I agree</label> <button type="button">Buy</button></form>
<label class="opt post"><input type="radio" name="d"> Post</label>
<label class="opt courier"><input type="radio" name="d" checked> Courier</label>
`,
      starter: `.opt { display: block; padding: 12px; margin: 8px 0; border: 2px solid silver; }
`,
      solution: `.opt { display: block; padding: 12px; margin: 8px 0; border: 2px solid silver; }
form:has(:required:not(:checked)) button { opacity: 0.4; pointer-events: none; }
.opt:has(:checked) { border-color: teal; background: azure; }
`,
      checks: [
        check("pale", L("The button of the first form is pale (0.4) and can't be clicked", "Кнопка першої форми бліда (0.4) і не клікається"), ".one button { opacity: 0.4; pointer-events: none }"),
        check("ok", L("The second one is ordinary", "Друга — звичайна"), ".two button { opacity: 1; pointer-events: auto }"),
        check("chosen", L("The chosen delivery has a `teal` border on `azure`", "Обрана доставка з рамкою `teal` на `azure`"), ".courier { border-top-color: teal; background-color: azure }"),
        check("other", L("The other one doesn't", "Інша — ні"), ".post { border-top-color: silver; background-color: transparent }"),
        check("honest", L("The states aren't tied to particular classes", "Стани не прив'язано до конкретних класів"), "css !/\\.(one|two|post|courier)\\b/"),
      ],
    }),
    cssPractice({
      slug: "sel-where-defaults",
      title: L("Practice: Weak defaults", "Практика: Слабкі типові стилі"),
      html: `<div class="content"><h2>Title</h2><p class="lead">Lead</p><p>Text</p><p class="small">Small print</p></div>
`,
      starter: `.lead { font-size: 24px; }
.small { font-size: 12px; margin: 0; }

/* don't change anything above: add the defaults below */
`,
      solution: `.lead { font-size: 24px; }
.small { font-size: 12px; margin: 0; }

/* don't change anything above: add the defaults below */
:where(.content p) { font-size: 18px; margin: 0 0 16px; color: dimgray; }
:where(.content h2) { color: teal; }
`,
      checks: [
        check("def", L("Ordinary text: 18px, `dimgray`, 16px below", "Звичайний текст: 18px, `dimgray`, 16px знизу"), ".content p:not([class]) { font-size: 18px; color: dimgray; margin-bottom: 16px }"),
        check("h2", L("The heading is `teal`", "Заголовок `teal`"), ".content h2 { color: teal }"),
        check("win", L("`.lead` is 24px, `.small` is 12px without margins", "`.lead` — 24px, `.small` — 12px без відступів"), ".lead { font-size: 24px; color: dimgray }", ".small { font-size: 12px; margin-bottom: 0 }"),
        check("where", L("You used `:where()`", "Використано `:where()`"), "css /:where\\(/", "css !/!important/"),
      ],
    }),
    quiz("sel-quiz", L("Quiz: Selectors marathon", "Квіз: Марафон селекторів"), [
      q(
        "1",
        L("How many paragraphs does `p:first-of-type` find in this block?\n\n```html\n<div><h2>…</h2><p>…</p><p>…</p></div>\n```", "Скільки абзаців знайде `p:first-of-type` у цьому блоці?\n\n```html\n<div><h2>…</h2><p>…</p><p>…</p></div>\n```"),
        [
          L("None", "Жодного"),
          L("One, the last", "Один, останній"),
          L("One, the first", "Один, перший"),
          L("Two", "Два"),
        ],
        "c",
      ),
      q(
        "2",
        L("What is the specificity of `ul li.active:hover::before`?", "Яка специфічність `ul li.active:hover::before`?"),
        [
          L("(0, 1, 4)", "(0, 1, 4)"),
          L("(0, 2, 2)", "(0, 2, 2)"),
          L("(0, 2, 3)", "(0, 2, 3)"),
          L("(1, 1, 2)", "(1, 1, 2)"),
        ],
        "c",
      ),
      q(
        "3",
        L("Which elements does `:not(p)` find?", "Які елементи знайде `:not(p)`?"),
        [
          L("None: you can't write it without a tag", "Жодних: без тегу так не пишуть"),
          L("All inside `p`", "Усі всередині `p`"),
          L("All without paragraphs inside", "Усі без абзаців усередині"),
          L("All that aren't `p`, including `html` and `body`", "Усі, що не `p`, зокрема `html` і `body`"),
        ],
        "d",
      ),
      q(
        "4",
        L("`h2 + p`: which `p`?", "`h2 + p` — який `p`?"),
        [
          L("The one inside `h2`", "Той, що всередині `h2`"),
          L("All after `h2`", "Усі після `h2`"),
          L("The one before `h2`", "Той, що перед `h2`"),
          L("The one right after `h2`", "Той, що одразу після `h2`"),
        ],
        "d",
      ),
      q(
        "5",
        L("How do you select a `div` that has no `img` inside?", "Як вибрати `div` без `img` усередині?"),
        [
          L("`div:not(:has(img))`", "`div:not(:has(img))`"),
          L("`div:not(img)`", "`div:not(img)`"),
          L("`div:has(:not(img))`", "`div:has(:not(img))`"),
          L("`div:empty(img)`", "`div:empty(img)`"),
        ],
        "a",
      ),
      q(
        "6",
        L("What does `li:nth-last-child(-n + 2)` find?", "Що знайде `li:nth-last-child(-n + 2)`?"),
        [
          L("All but the last two", "Усі, крім останніх двох"),
          L("The last two", "Останні два"),
          L("Every second one from the end", "Кожен другий з кінця"),
          L("The first two", "Перші два"),
        ],
        "b",
      ),
      q(
        "7",
        L("`[class*=\"col-\"]` finds…", "`[class*=\"col-\"]` знайде…"),
        [
          L("Only those starting with `col-`", "Лише ті, що починаються з `col-`"),
          L("Only the class `col-`", "Лише клас `col-`"),
          L("Elements whose class contains `col-` anywhere", "Елементи, чий клас будь-де містить `col-`"),
          L("Nothing: classes are found only with a dot", "Нічого: класи шукають лише крапкою"),
        ],
        "c",
      ),
      q(
        "8",
        L("Which one is equal to `.a .b, .a .c`?", "Що рівнозначне `.a .b, .a .c`?"),
        [
          L("`.a.b.c`", "`.a.b.c`"),
          L("`:is(.a, .b, .c)`", "`:is(.a, .b, .c)`"),
          L("`.a :is(.b, .c)`", "`.a :is(.b, .c)`"),
          L("`.a > .b > .c`", "`.a > .b > .c`"),
        ],
        "c",
      ),
      q(
        "9",
        L("The address is `page.html#news`. What does `:target` find?", "Адреса `page.html#news`. Що знайде `:target`?"),
        [
          L("The clicked link", "Натиснуте посилання"),
          L("All links to `#news`", "Усі посилання на `#news`"),
          L("The active field", "Активне поле"),
          L("The element with `id=\"news\"`", "Елемент з `id=\"news\"`"),
        ],
        "d",
      ),
      q(
        "10",
        L("What's wrong with the selector `.1st`?", "Що не так із селектором `.1st`?"),
        [
          L("It's too short", "Він закороткий"),
          L("Nothing", "Нічого"),
          L("A leading digit", "Цифра на початку"),
          L("It needs a tag", "Потрібен тег"),
        ],
        "c",
        L("A class name can't start with a digit in CSS without escaping", "У CSS ім'я класу без екранування не може починатися з цифри"),
      ),
    ]),
  ],
};
