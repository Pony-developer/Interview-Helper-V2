import type { ModuleDef } from "../types";
import { L, q, quiz } from "./shared";

export const cssMarathonModule: ModuleDef = {
  slug: "css-marathon",
  title: L("Quiz marathon", "Марафон квізів"),
  slides: [
    quiz("marathon-cascade", L("Quiz: Who wins?", "Квіз: Хто переможе?"), [
      q(
        "1",
        L("Which color will the text be?\n\n```css\n.box p { color: red; }\np.text { color: blue; }\n```", "Якого кольору буде текст?\n\n```css\n.box p { color: red; }\np.text { color: blue; }\n```"),
        [
          L("Purple", "Фіолетового"),
          L("Blue, if `p.text` is inside `.box`", "Синього, якщо `p.text` усередині `.box`"),
          L("Black", "Чорного"),
          L("Red: the descendant selector is stronger", "Червоного: селектор нащадка сильніший"),
        ],
        "b",
        L("Blue, if `p.text` is inside `.box`: equal weight, the last one wins", "Синього, якщо `p.text` усередині `.box`: вага рівна, перемагає останнє"),
      ),
      q(
        "2",
        L("Which color?\n\n```css\n:where(#a) p { color: red; }\np { color: green; }\n```", "Якого кольору?\n\n```css\n:where(#a) p { color: red; }\np { color: green; }\n```"),
        [
          L("Black", "Чорного"),
          L("Red", "Червоного"),
          L("Both by turns", "Обох по черзі"),
          L("Green", "Зеленого"),
        ],
        "d",
      ),
      q(
        "3",
        L("`<p style=\"color: red\">`. Which color?\n\n```css\np { color: blue !important; }\n```", "`<p style=\"color: red\">`. Якого кольору?\n\n```css\np { color: blue !important; }\n```"),
        [
          L("Red", "Червоного"),
          L("Black", "Чорного"),
          L("Blue", "Синього"),
          L("Purple", "Фіолетового"),
        ],
        "c",
      ),
      q(
        "4",
        L("A link inside `.box`. Which color?\n\n```css\n.box { color: red; }\n```", "Посилання всередині `.box`. Якого кольору?\n\n```css\n.box { color: red; }\n```"),
        [
          L("Black", "Чорного"),
          L("The browser's blue", "Синього, від браузера"),
          L("White", "Білого"),
          L("Red: it's inherited", "Червоного: успадковано"),
        ],
        "b",
        L("The browser's blue: it has its own rule for links", "Синього: у браузера є власне правило для посилань"),
      ),
      q(
        "5",
        L("Which background?\n\n```css\n@layer base { .x { background: red !important; } }\n.x { background: blue !important; }\n```", "Яке тло?\n\n```css\n@layer base { .x { background: red !important; } }\n.x { background: blue !important; }\n```"),
        [
          L("Red: the order is reversed", "Червоне: порядок обернений"),
          L("Purple", "Фіолетове"),
          L("Blue: it isn't in a layer", "Синє: воно поза шаром"),
          L("None", "Жодне"),
        ],
        "a",
        L("Red: for `!important` layers work in reverse", "Червоне: для `!important` шари працюють навпаки"),
      ),
      q(
        "6",
        L("Which color inside a `div` with the class `a`?\n\n```css\n.a { color: red; }\n.a { color: rgb(300px); }\n```", "Якого кольору всередині `div` із класом `a`?\n\n```css\n.a { color: red; }\n.a { color: rgb(300px); }\n```"),
        [
          L("White", "Білого"),
          L("Black", "Чорного"),
          L("None: the rule is broken", "Жодного: правило зламане"),
          L("Red: the second one is invalid", "Червоного: друге недійсне"),
        ],
        "d",
      ),
      q(
        "7",
        L("Which border color does `.b` have?\n\n```css\n.b { color: teal; border: 2px solid; }\n```", "Якого кольору рамка в `.b`?\n\n```css\n.b { color: teal; border: 2px solid; }\n```"),
        [
          L("Transparent", "Прозора"),
          L("Black", "Чорна"),
          L("No border", "Рамки немає"),
          L("`teal`", "`teal`"),
        ],
        "d",
      ),
      q(
        "8",
        L("The font size of the inner element?\n\n```css\n.outer { font-size: 20px; }\n.inner { font-size: 150%; }\n```", "Розмір шрифту внутрішнього елемента?\n\n```css\n.outer { font-size: 20px; }\n.inner { font-size: 150%; }\n```"),
        [
          L("150px", "150px"),
          L("24px", "24px"),
          L("20px", "20px"),
          L("30px", "30px"),
        ],
        "d",
      ),
      q(
        "9",
        L("Is the text visible?\n\n```css\n.parent { visibility: hidden; }\n.child { visibility: visible; }\n```", "Чи видно текст?\n\n```css\n.parent { visibility: hidden; }\n.child { visibility: visible; }\n```"),
        [
          L("No", "Ні"),
          L("Only on hover", "Лише під час наведення"),
          L("Yes", "Так"),
          L("Only with `z-index`", "Лише з `z-index`"),
        ],
        "c",
        L("Yes: a child can become visible again", "Так: дитина може знову стати видимою"),
      ),
      q(
        "10",
        L("And this one?\n\n```css\n.parent { display: none; }\n.child { display: block; }\n```", "А тут?\n\n```css\n.parent { display: none; }\n.child { display: block; }\n```"),
        [
          L("Yes", "Так"),
          L("Only the background", "Лише тло"),
          L("No", "Ні"),
          L("Half-transparent", "Напівпрозорий"),
        ],
        "c",
      ),
    ]),
    quiz("marathon-layout", L("Quiz: Where is it?", "Квіз: Де воно?"), [
      q(
        "1",
        L("How far apart are the blocks?\n\n```css\n.a { margin-bottom: 40px; }\n.b { margin-top: -10px; }\n```", "Яка відстань між блоками?\n\n```css\n.a { margin-bottom: 40px; }\n.b { margin-top: -10px; }\n```"),
        [
          L("30px", "30px"),
          L("10px", "10px"),
          L("40px", "40px"),
          L("50px", "50px"),
        ],
        "a",
      ),
      q(
        "2",
        L("The container is 300px. Where will the third item be?\n\n```css\n.c { display: flex; flex-wrap: wrap; }\n.i { width: 120px; }\n```", "Контейнер 300px. Де буде третій елемент?\n\n```css\n.c { display: flex; flex-wrap: wrap; }\n.i { width: 120px; }\n```"),
        [
          L("On the first line, squeezed", "У першому рядку, стиснений"),
          L("It's hidden", "Його сховано"),
          L("On the second line", "У другому рядку"),
          L("Outside the container", "За межами контейнера"),
        ],
        "c",
      ),
      q(
        "3",
        L("The parent is 400px wide. How wide is the child?\n\n```css\n.child { width: 50%; min-width: 250px; max-width: 100px; }\n```", "Батько завширшки 400px. Яка ширина дитини?\n\n```css\n.child { width: 50%; min-width: 250px; max-width: 100px; }\n```"),
        [
          L("250px", "250px"),
          L("100px", "100px"),
          L("200px", "200px"),
          L("400px", "400px"),
        ],
        "a",
      ),
      q(
        "4",
        L("Where is the element?\n\n```css\n.p { position: relative; width: 200px; height: 200px; }\n.e { position: absolute; left: 50%; width: 100px; }\n```", "Де елемент?\n\n```css\n.p { position: relative; width: 200px; height: 200px; }\n.e { position: absolute; left: 50%; width: 100px; }\n```"),
        [
          L("It's half outside the parent", "Він наполовину за батьком"),
          L("It's centered", "Він по центру"),
          L("It's at the right edge of the page", "Він біля правого краю сторінки"),
          L("Its left edge is in the middle of the parent", "Його лівий край посередині батька"),
        ],
        "d",
      ),
      q(
        "5",
        L("How tall is the row?\n\n```css\n.row { display: grid; grid-template-columns: 1fr 1fr; }\n.a { height: 100px; } .b { height: 60px; }\n```", "Яка висота ряду?\n\n```css\n.row { display: grid; grid-template-columns: 1fr 1fr; }\n.a { height: 100px; } .b { height: 60px; }\n```"),
        [
          L("60px", "60px"),
          L("160px", "160px"),
          L("100px", "100px"),
          L("80px", "80px"),
        ],
        "c",
      ),
      q(
        "6",
        L("Three items are 100px wide, the container is 500px. How much space is between them?\n\n```css\n.c { display: flex; justify-content: space-between; }\n```", "Три елементи по 100px, контейнер 500px. Яка відстань між ними?\n\n```css\n.c { display: flex; justify-content: space-between; }\n```"),
        [
          L("50px", "50px"),
          L("200px", "200px"),
          L("100px", "100px"),
          L("66px", "66px"),
        ],
        "c",
      ),
      q(
        "7",
        L("How many columns?\n\n```css\n.g { width: 500px; display: grid; gap: 20px;\n  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }\n```", "Скільки колонок?\n\n```css\n.g { width: 500px; display: grid; gap: 20px;\n  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }\n```"),
        [
          L("5", "5"),
          L("3", "3"),
          L("4", "4"),
          L("2", "2"),
        ],
        "b",
      ),
      q(
        "8",
        L("Will the `span` be 100px tall?\n\n```css\n.f { display: flex; }\n.f span { height: 100px; }\n```", "Чи буде `span` заввишки 100px?\n\n```css\n.f { display: flex; }\n.f span { height: 100px; }\n```"),
        [
          L("No: `span` is inline", "Ні: `span` рядковий"),
          L("Only with `!important`", "Лише з `!important`"),
          L("Yes: flex items become blocks", "Так: flex-елементи стають блоками"),
          L("Only with `width`", "Лише з `width`"),
        ],
        "c",
      ),
      q(
        "9",
        L("Where will the element go?\n\n```css\n.f { display: flex; flex-direction: row-reverse; }\n```", "Куди потрапить елемент?\n\n```css\n.f { display: flex; flex-direction: row-reverse; }\n```"),
        [
          L("The items are in a column", "Елементи в стовпчику"),
          L("The first item is at the right edge", "Перший елемент біля правого краю"),
          L("Nothing changes", "Нічого не зміниться"),
          L("The first item is at the left edge", "Перший елемент біля лівого краю"),
        ],
        "b",
      ),
      q(
        "10",
        L("The box has `width: 200px; padding: 0 10%` and stands in a 500px parent, `content-box`. Its full width?", "Коробка `width: 200px; padding: 0 10%` стоїть у батькові 500px, `content-box`. Повна ширина?"),
        [
          L("240px", "240px"),
          L("200px", "200px"),
          L("300px", "300px"),
          L("220px", "220px"),
        ],
        "c",
      ),
    ]),
    quiz("marathon-mixed", L("Quiz: True or false?", "Квіз: Правда чи ні?"), [
      q(
        "1",
        L("Select the true statements.", "Позначте правдиві твердження."),
        [
          L("`z-index` works on all elements", "`z-index` діє на всі елементи"),
          L("`rem` depends on the font size of `html`", "`rem` залежить від розміру шрифту `html`"),
          L("`margin` can't be negative", "`margin` не може бути від'ємним"),
          L("`gap` works in flex and in grid", "`gap` працює і у flex, і в grid"),
        ],
        ["b", "d"],
      ),
      q(
        "2",
        L("Select the true statements about Grid.", "Позначте правдиві твердження про Grid."),
        [
          L("`1 / -1` means \"all columns\"", "`1 / -1` означає «всі колонки»"),
          L("Margins of grid items collapse", "Відступи grid-елементів схлопуються"),
          L("Items may overlap", "Елементи можуть накладатися"),
          L("Grid is only for pages, not for small blocks", "Grid лише для сторінок, а не для дрібних блоків"),
        ],
        ["a", "c"],
      ),
      q(
        "3",
        L("Select the true statements about animation.", "Позначте правдиві твердження про анімацію."),
        [
          L("`display` is animated smoothly by itself", "`display` сам анімується плавно"),
          L("The default duration is 0s", "Типова тривалість 0s"),
          L("`@keyframes` needs at least three steps", "`@keyframes` потребує щонайменше трьох кроків"),
          L("`transform` doesn't affect neighbors", "`transform` не впливає на сусідів"),
        ],
        ["b", "d"],
      ),
      q(
        "4",
        L("Select the true statements about variables.", "Позначте правдиві твердження про змінні."),
        [
          L("They need a build step", "Вони потребують збирання"),
          L("Variables are inherited", "Змінні успадковуються"),
          L("They work in `@media (min-width: var(--x))`", "Вони працюють у `@media (min-width: var(--x))`"),
          L("`--Color` and `--color` are different", "`--Color` і `--color` — різні"),
        ],
        ["b", "d"],
      ),
      q(
        "5",
        L("Select the true statements about accessibility.", "Позначте правдиві твердження про доступність."),
        [
          L("A placeholder replaces a label", "Placeholder замінює підпис"),
          L("`display: none` hides from screen readers too", "`display: none` ховає і від екранних читачів"),
          L("`opacity: 0` hides from screen readers", "`opacity: 0` ховає від екранних читачів"),
          L("`order` doesn't change the Tab order", "`order` не змінює порядку Tab"),
        ],
        ["b", "d"],
      ),
      q(
        "6",
        L("Select the pseudo-elements.", "Позначте псевдоелементи."),
        [
          L("`::marker`", "`::marker`"),
          L("`:hover`", "`:hover`"),
          L("`::placeholder`", "`::placeholder`"),
          L("`:checked`", "`:checked`"),
        ],
        ["a", "c"],
      ),
      q(
        "7",
        L("Select what creates a stacking context.", "Позначте, що створює контекст накладання."),
        [
          L("`position: sticky`", "`position: sticky`"),
          L("`overflow: hidden`", "`overflow: hidden`"),
          L("`filter: blur(0)`", "`filter: blur(0)`"),
          L("`position: relative` without `z-index`", "`position: relative` без `z-index`"),
        ],
        ["a", "c"],
      ),
      q(
        "8",
        L("Select the inherited properties.", "Позначте успадковувані властивості."),
        [
          L("`border-radius`", "`border-radius`"),
          L("`line-height`", "`line-height`"),
          L("`width`", "`width`"),
          L("`cursor`", "`cursor`"),
        ],
        ["b", "d"],
      ),
      q(
        "9",
        L("Select what helps on a narrow screen.", "Позначте, що допомагає на вузькому екрані."),
        [
          L("`width: 1200px`", "`width: 1200px`"),
          L("`flex-wrap: wrap`", "`flex-wrap: wrap`"),
          L("`white-space: nowrap`", "`white-space: nowrap`"),
          L("`max-width: 100%`", "`max-width: 100%`"),
        ],
        ["b", "d"],
      ),
      q(
        "10",
        L("Select the correct declarations.", "Позначте правильні оголошення."),
        [
          L("`margin: 0 auto`", "`margin: 0 auto`"),
          L("`color: 10px`", "`color: 10px`"),
          L("`inset: 0`", "`inset: 0`"),
          L("`padding: auto`", "`padding: auto`"),
        ],
        ["a", "c"],
      ),
    ]),
  ],
};
