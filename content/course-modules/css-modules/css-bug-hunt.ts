import type { ModuleDef } from "../types";
import { check, cssPractice, L, q, quiz } from "./shared";

export const cssBugHuntModule: ModuleDef = {
  slug: "css-bug-hunt",
  title: L("Bug hunt", "Полювання на помилки"),
  slides: [
    cssPractice({
      slug: "bug-margin-center",
      title: L("Practice: Bug 1: the block isn't centered", "Практика: Помилка 1: блок не по центру"),
      html: `<a class="btn" href="#">Buy now</a>
`,
      starter: `.btn { background: teal; color: white; padding: 12px 24px; margin: 0 auto; }
`,
      solution: `.btn { background: teal; color: white; padding: 12px 24px; margin: 0 auto; display: block; width: fit-content; }
`,
      checks: [
        check("center", L("The button is in the center", "Кнопка по центру"), "cx(.btn) = cx(body)"),
        check("narrow", L("It's still the size of its text", "Вона досі завширшки як текст"), "width(.btn) < 200"),
        check("clean", L("No flex or grid", "Без flex і grid"), "css !/flex|grid/"),
      ],
    }),
    cssPractice({
      slug: "bug-absolute-lost",
      title: L("Practice: Bug 2: the icon ran away", "Практика: Помилка 2: іконка втекла"),
      html: `<h1>Shop</h1>
<div class="search"><input placeholder="Search"><span class="icon">🔍</span></div>
`,
      starter: `.search { width: 300px; }
.search input { width: 100%; box-sizing: border-box; height: 48px; padding: 0 12px; }
.icon { position: absolute; right: 12px; top: 50%; }
`,
      solution: `.search { width: 300px; position: relative; }
.search input { width: 100%; box-sizing: border-box; height: 48px; padding: 0 44px 0 12px; }
.icon { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); }
`,
      checks: [
        check("inside", L("The icon is 12px from the right edge of the field", "Іконка за 12px від правого краю поля"), "right(.search) - right(.icon) = 12"),
        check("middle", L("It's vertically centered", "По центру вертикалі"), "cy(.icon) = cy(.search)"),
        check("text", L("The text won't run under the icon (the field's right padding is 36px or more)", "Текст не залізе під іконку (правий padding поля від 36px)"), ".search input { padding-right: >=36px }"),
      ],
    }),
    cssPractice({
      slug: "bug-specificity",
      title: L("Practice: Bug 3: the red button", "Практика: Помилка 3: червона кнопка"),
      html: `<form class="form"><button type="submit" class="btn">Save</button> <button type="submit" class="btn btn-danger">Delete</button></form>
`,
      starter: `.form button[type="submit"] { background: royalblue; color: white; }
.btn-danger { background: crimson; }
`,
      solution: `.form button[type="submit"] { background: royalblue; color: white; }
.form button[type="submit"].btn-danger { background: crimson; }
`,
      checks: [
        check("red", L("The delete button is `crimson`", "Кнопка видалення `crimson`"), ".btn-danger { background-color: crimson }"),
        check("blue", L("The save button is still `royalblue`", "Кнопка збереження досі `royalblue`"), ".btn:not(.btn-danger) { background-color: royalblue }"),
        check("clean", L("No `!important`; the first rule is unchanged", "Без `!important`; перше правило не змінено"), "css !/!important/", "css /\\.form button\\[type=\"submit\"\\]\\s*\\{\\s*background:\\s*royalblue/"),
      ],
    }),
    cssPractice({
      slug: "bug-height-100",
      title: L("Practice: Bug 4: 100% of nothing", "Практика: Помилка 4: 100% від нічого"),
      html: `<div class="page"><form class="login">Log in</form></div>
`,
      starter: `body { margin: 0; }
.page { height: 100%; display: flex; justify-content: center; align-items: center; background: lavender; }
.login { width: 240px; height: 160px; background: white; }
`,
      solution: `body { margin: 0; }
.page { min-height: 100dvh; display: flex; justify-content: center; align-items: center; background: lavender; }
.login { width: 240px; height: 160px; background: white; }
`,
      checks: [
        check("full", L("The page is as tall as the window", "Сторінка заввишки як вікно"), "height(.page) = vh"),
        check("center", L("The form is in the center", "Форма по центру"), "cx(.login) * 2 = vw", "cy(.login) * 2 = vh"),
      ],
    }),
    cssPractice({
      slug: "bug-grid-blowout",
      title: L("Practice: Bug 5: the grid blew up", "Практика: Помилка 5: сітку розперло"),
      html: `<div class="two">
  <div class="a"><pre>const url = "https://example.com/api/v1/customers?filter=active&sort=name&page=1&size=100&include=orders,contacts,notes";</pre></div>
  <div class="b">Explanation</div>
</div>
`,
      starter: `.two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
pre { background: whitesmoke; overflow-x: auto; }
.b { background: lavender; }
`,
      solution: `.two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; }
pre { background: whitesmoke; overflow-x: auto; }
.b { background: lavender; }
`,
      checks: [
        check("equal", L("The columns are equal", "Колонки рівні"), "width(.a) = width(.b)"),
        check("page", L("The page doesn't scroll sideways", "Сторінка не їде вбік"), "sw(html) <= vw"),
        check("code", L("The code scrolls in its own block", "Код прокручується у своєму блоці"), "sw(pre) > cw(pre)", "pre { overflow-x: auto }"),
      ],
    }),
    cssPractice({
      slug: "bug-hover-jump",
      title: L("Practice: Bug 6: everything jumps", "Практика: Помилка 6: усе стрибає"),
      html: `<nav class="menu"><a href="#" data-text="Home">Home</a><a href="#" data-text="Products">Products</a><a href="#" data-text="Contacts">Contacts</a></nav>
`,
      starter: `.menu { display: flex; gap: 24px; background: whitesmoke; }
.menu a { color: black; text-decoration: none; padding: 12px 0; width: 90px; text-align: center; }
.menu a:hover { font-weight: bold; border-bottom: 4px solid teal; width: 100px; }
`,
      solution: `.menu { display: flex; gap: 24px; background: whitesmoke; }
.menu a { color: black; text-decoration: none; padding: 12px 0; width: 90px; text-align: center; border-bottom: 4px solid transparent; }
.menu a:hover { font-weight: bold; border-bottom-color: teal; }
`,
      checks: [
        check("effects", L("On hover: bold with a 4px `teal` line below", "Під час наведення: жирний із лінією 4px `teal` знизу"), ".menu a:hover { font-weight: 700 }", "css /teal/"),
        check("width", L("The width doesn't change", "Ширина не змінюється"), "width(.menu a:hover) = width(.menu a)"),
        check("height", L("The menu's height doesn't change", "Висота меню не змінюється"), "height(.menu a:hover) = height(.menu a)"),
      ],
    }),
    cssPractice({
      slug: "bug-dark-text",
      title: L("Practice: Bug 7: invisible text", "Практика: Помилка 7: невидимий текст"),
      html: `<div class="card"><p>Your card number</p><input value="1234"></div>
`,
      starter: `:root { --bg: white; --text: #222222; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #111111; --text: #eeeeee; }
}
body { background: var(--bg); color: var(--text); }
.card { background: white; padding: 16px; }
input { background: white; color: inherit; }
`,
      solution: `:root { --bg: white; --text: #222222; --card: white; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #111111; --text: #eeeeee; --card: #222222; }
}
body { background: var(--bg); color: var(--text); }
.card { background: var(--card); padding: 16px; }
input { background: var(--card); color: inherit; }
`,
      checks: [
        check("light", L("Light: `#222222` text on a `white` card and field", "Світла: текст `#222222` на картці й полі `white`"), ".card { background-color: white; color: #222222 }", "input { background-color: white; color: #222222 }"),
        check("dark", L("Dark: the card and the field are `#222222`", "Темна: картка й поле `#222222`"), "@dark .card { background-color: #222222 }", "@dark input { background-color: #222222 }"),
        check("text", L("Dark: the text is `#eeeeee` everywhere", "Темна: текст усюди `#eeeeee`"), "@dark .card p { color: #eeeeee }", "@dark input { color: #eeeeee }"),
      ],
    }),
    quiz("bughunt-quiz", L("Quiz: Find the bug", "Квіз: Знайдіть помилку"), [
      q(
        "a",
        L("Why is the text not centered vertically?\n\n```css\n.box { height: 200px; display: flex; justify-content: center; }\n```", "Чому текст не по центру вертикалі?\n\n```css\n.box { height: 200px; display: flex; justify-content: center; }\n```"),
        [
          L("`align-items: center` is missing", "Бракує `align-items: center`"),
          L("`vertical-align: middle` is missing", "Бракує `vertical-align: middle`"),
          L("`text-align: center` is missing", "Бракує `text-align: center`"),
          L("Flex can't center vertically", "Flex не центрує по вертикалі"),
        ],
        "a",
      ),
      q(
        "b",
        L("Why doesn't the animation work?\n\n```css\n.x { animation: fadeIn 1s; }\n@keyframes fadein { from { opacity: 0; } }\n```", "Чому анімація не працює?\n\n```css\n.x { animation: fadeIn 1s; }\n@keyframes fadein { from { opacity: 0; } }\n```"),
        [
          L("`opacity` isn't animated", "`opacity` не анімується"),
          L("There's no `to`", "Немає `to`"),
          L("1s is too fast", "1s — надто швидко"),
          L("The names differ in letter case", "Імена відрізняються регістром літер"),
        ],
        "d",
      ),
      q(
        "c",
        L("The page is 700px wide. What color is the text?\n\n```css\n@media (min-width: 600px) { p { color: green; } }\np { color: red; }\n```", "Ширина сторінки 700px. Якого кольору текст?\n\n```css\n@media (min-width: 600px) { p { color: green; } }\np { color: red; }\n```"),
        [
          L("Both by turns", "Обох по черзі"),
          L("Green", "Зеленого"),
          L("Black", "Чорного"),
          L("Red", "Червоного"),
        ],
        "d",
        L("Red: a media query adds no specificity, and the last rule wins", "Червоного: медіазапит не додає специфічності, перемагає останнє правило"),
      ),
      q(
        "d",
        L("Why isn't there a gap between the columns?\n\n```css\n.row { display: block; gap: 20px; }\n```", "Чому між колонками немає проміжку?\n\n```css\n.row { display: block; gap: 20px; }\n```"),
        [
          L("The children have no margins", "У дітей немає відступів"),
          L("20px is too little", "20px замало"),
          L("`gap` is written `grid-gap`", "`gap` пишеться `grid-gap`"),
          L("`gap` needs flex, grid or columns", "`gap` потребує flex, grid або колонок"),
        ],
        "d",
      ),
      q(
        "e",
        L("What's wrong?\n\n```css\n.box { width: calc(100%-40px); }\n```", "Що не так?\n\n```css\n.box { width: calc(100%-40px); }\n```"),
        [
          L("No spaces around the minus", "Немає пробілів навколо мінуса"),
          L("`calc` works only in Grid", "`calc` працює лише в Grid"),
          L("You can't mix % and px", "Не можна змішувати % і px"),
          L("100% is too much", "100% забагато"),
        ],
        "a",
      ),
      q(
        "f",
        L("The card's corners are rounded, but the image sticks out. What do you add to the card?", "Кути картки заокруглені, а зображення вилазить. Що додати картці?"),
        [
          L("`z-index: 1`", "`z-index: 1`"),
          L("`overflow: hidden`", "`overflow: hidden`"),
          L("`object-fit: cover`", "`object-fit: cover`"),
          L("`position: relative`", "`position: relative`"),
        ],
        "b",
      ),
    ]),
  ],
};
