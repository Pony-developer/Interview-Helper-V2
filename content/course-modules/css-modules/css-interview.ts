import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const cssInterviewModule: ModuleDef = {
  slug: "css-interview",
  title: L("Interview preparation", "Підготовка до співбесіди"),
  slides: [
    lecture("interview-junior", L("Junior questions", "Питання рівня Junior")),
    lecture("interview-middle", L("Middle questions", "Питання рівня Middle")),
    lecture("interview-senior", L("Senior questions and live coding", "Питання рівня Senior і задачі наживо")),
    cssPractice({
      slug: "interview-traffic-light",
      title: L("Practice: Live coding: a traffic light", "Практика: Задача наживо: світлофор"),
      html: `<div class="traffic"><span class="red"></span><span class="yellow on"></span><span class="green"></span></div>
`,
      solution: `.traffic {
  display: inline-flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border-radius: 24px;
  background: black;
}
.traffic span {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  opacity: 0.3;
}
.red { background: red; }
.yellow { background: yellow; }
.green { background: green; }
.traffic .on { opacity: 1; box-shadow: 0 0 30px yellow; }
`,
      checks: [
        check("case", L("A black case: 20px padding around the lights (120px wide)", "Чорний корпус: padding 20px довкола вогнів (завширшки 120px)"), ".traffic { background-color: black; padding-top: 20px }", "width(.traffic) = 120"),
        check("lights", L("Three round 80px lights in a column, 16px apart", "Три круглі вогні 80px стовпчиком, проміжок 16px"), "width(.red) = 80", "height(.green) = 80", "cols(.traffic span) = 1", "top(.yellow) - bottom(.red) = 16", ".traffic span { border-top-left-radius: ~50%|[4-9]\\d }"),
        check("colors", L("`red`, `yellow`, `green`", "`red`, `yellow`, `green`"), ".red { background-color: red }", ".yellow { background-color: yellow }", ".green { background-color: green }"),
        check("on", L("The lit one is bright and glows; the others are dim (opacity under 0.5)", "Увімкнений яскравий і світиться; інші тьмяні (opacity менша за 0.5)"), ".on { opacity: 1; box-shadow: !none }", ".red { opacity: <0.5 }", ".green { opacity: <0.5 }"),
      ],
    }),
    cssPractice({
      slug: "interview-dropdown",
      title: L("Practice: Live coding: a dropdown menu", "Практика: Задача наживо: випадне меню"),
      html: `<ul class="menu">
  <li><a href="#">Home</a></li>
  <li class="has-sub"><a href="#">Products</a>
    <ul class="sub"><li><a href="#">Laptops</a></li><li><a href="#">Phones</a></li><li><a href="#">Tablets</a></li></ul>
  </li>
  <li><a href="#">About</a></li>
</ul>
<p>The text under the menu.</p>
`,
      solution: `.menu, .sub { list-style: none; margin: 0; padding: 0; }
.menu { display: flex; gap: 24px; background: whitesmoke; }
.menu a { display: block; padding: 12px; }
.has-sub { position: relative; }
.sub {
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 160px;
  background: white;
  box-shadow: 0 8px 24px rgb(0 0 0 / 20%);
  z-index: 10;
  visibility: hidden;
  opacity: 0;
  transition: opacity 150ms, visibility 150ms;
}
.has-sub:hover .sub,
.has-sub:focus-within .sub { visibility: visible; opacity: 1; }
`,
      checks: [
        check("row", L("The main items are in a row, without markers", "Головні пункти в ряд, без маркерів"), "rows(.menu > li) = 1", ".menu { list-style-type: none }"),
        check("hidden", L("The submenu is hidden, and its links can't be reached", "Підменю сховане, до його посилань не дістатися"), "css /visibility:\\s*hidden|display:\\s*none/", "css /\\.sub/", ".sub { position: absolute }"),
        check("hover", L("It shows on hover", "Показується під час наведення"), ".has-sub:hover .sub { visibility: visible; display: !none; opacity: 1 }"),
        check("focus", L("…and when the focus is inside the item", "…і коли фокус усередині пункту"), ".has-sub:focus-within .sub { visibility: visible; display: !none; opacity: 1 }"),
        check("place", L("It's right under its item", "Воно одразу під своїм пунктом"), "top(.has-sub:hover .sub) = bottom(.has-sub)", "left(.has-sub:hover .sub) = left(.has-sub)"),
        check("over", L("It lies over the text (`z-index`)", "Лягає поверх тексту (`z-index`)"), ".sub { z-index: >=1 }"),
      ],
    }),
    lecture("interview-quickfire", L("Forty quick questions", "Сорок швидких питань")),
    cssPractice({
      slug: "interview-center-five",
      title: L("Practice: Live coding: center in different ways", "Практика: Задача наживо: центрування різними способами"),
      html: `<div class="box b1"><i></i></div><div class="box b2"><i></i></div><div class="box b3"><i></i></div><div class="box b4"><i></i></div>
`,
      starter: `.box { height: 120px; margin-bottom: 8px; background: lavender; }
.box i { width: 40px; height: 40px; background: teal; }
`,
      solution: `.box { height: 120px; margin-bottom: 8px; background: lavender; }
.box i { width: 40px; height: 40px; background: teal; }
.b1 { display: flex; justify-content: center; align-items: center; }
.b2 { display: grid; place-items: center; }
.b3, .b4 { position: relative; }
.b3 i { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
.b4 i { position: absolute; inset: 0; margin: auto; }
`,
      checks: [
        check("one", L("1. Flex", "1. Flex"), ".b1 { display: flex }", "cx(.b1 i) = cx(.b1)", "cy(.b1 i) = cy(.b1)", "width(.b1 i) = 40"),
        check("two", L("2. Grid", "2. Grid"), ".b2 { display: grid }", "cx(.b2 i) = cx(.b2)", "cy(.b2 i) = cy(.b2)"),
        check("three", L("3. `absolute` + `transform`", "3. `absolute` + `transform`"), ".b3 i { position: absolute; transform: !none }", "cx(.b3 i) = cx(.b3)", "cy(.b3 i) = cy(.b3)"),
        check("four", L("4. `absolute` + `inset` + `margin`", "4. `absolute` + `inset` + `margin`"), ".b4 i { position: absolute; transform: none; top: 0px }", "cx(.b4 i) = cx(.b4)", "cy(.b4 i) = cy(.b4)"),
      ],
    }),
    cssPractice({
      slug: "interview-bubble",
      title: L("Practice: Live coding: a speech bubble", "Практика: Задача наживо: бульбашка з хвостиком"),
      html: `<p class="bubble">Hello! How can I help?</p>
`,
      solution: `.bubble {
  position: relative;
  width: fit-content;
  max-width: 300px;
  padding: 16px 20px;
  background: teal;
  color: white;
  border-radius: 12px;
}
.bubble::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 24px;
  border: 10px solid transparent;
  border-top-color: teal;
}
`,
      checks: [
        check("box", L("White on `teal`, 16px 20px padding, 12px corners", "Біле на `teal`, padding 16px 20px, кути 12px"), ".bubble { background-color: teal; color: white; padding-top: 16px; padding-left: 20px; border-top-left-radius: 12px }"),
        check("width", L("As wide as the text, at most 300px", "Завширшки як текст, щонайбільше 300px"), "width(.bubble) <= 300", ".bubble { max-width: 300px }"),
        check("tail", L("The tail is a pseudo-element under the block, 24px from the left", "Хвостик — псевдоелемент під блоком, за 24px зліва"), ".bubble { position: relative }", "css /::?(after|before)/", "css /left:\\s*24px/", "css /top:\\s*100%|bottom:\\s*-/"),
        check("triangle", L("The tail is a `teal` triangle", "Хвостик — трикутник `teal`"), "css /transparent|clip-path/"),
      ],
    }),
    cssPractice({
      slug: "interview-progress",
      title: L("Practice: Live coding: a progress bar", "Практика: Задача наживо: смуга поступу"),
      html: `<div class="bar" style="--p: 30"><span>30%</span></div>
`,
      solution: `.bar {
  position: relative;
  height: 32px;
  border-radius: 999px;
  overflow: hidden;
  background: gainsboro;
  display: grid;
  place-items: center;
}
.bar::before {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(var(--p) * 1%);
  background: repeating-linear-gradient(45deg, seagreen 0 10px, mediumseagreen 10px 20px);
  background-size: 28.28px 100%;
  animation: move 1s linear infinite;
}
.bar span { position: relative; }
@keyframes move { to { background-position: 28.28px 0; } }
@media (prefers-reduced-motion: reduce) { .bar::before { animation: none; } }
`,
      checks: [
        check("bar", L("A `gainsboro` pill 32px tall that cuts off the extra", "«Пігулка» `gainsboro` заввишки 32px, що обрізає зайве"), "height(.bar) = 32", ".bar { background-color: gainsboro; border-top-left-radius: >=16px; overflow-x: ~hidden|clip }"),
        check("fill", L("The fill (`::before`) is 30% of the width", "Заливка (`::before`) — 30% ширини"), ".bar::before { position: absolute }", "num(.bar::before, width) = width(.bar) * 0.3", "css /var\\(\\s*--p/"),
        check("text", L("The text is in the center, above the fill", "Текст по центру, над заливкою"), "cx(.bar span) = cx(.bar)", "cy(.bar span) = cy(.bar)", ".bar span { position: relative }"),
        check("stripes", L("Stripes from a repeating gradient that move forever", "Смужки з повторюваного градієнта, що рухаються нескінченно"), ".bar::before { background-image: ~repeating-linear-gradient; animation-iteration-count: infinite }"),
        check("calm", L("With \"reduce motion\" they're still", "За «зменшити рух» вони нерухомі"), "@reduce .bar::before { animation-name: none }"),
      ],
    }),
    quiz("interview-quiz-1", L("Quiz: Mock interview: Junior", "Квіз: Пробна співбесіда: Junior"), [
      q(
        "1",
        L("Which selector is stronger?", "Який селектор сильніший?"),
        [
          L("`nav li`", "`nav li`"),
          L("`.menu .item`", "`.menu .item`"),
          L("`*`", "`*`"),
          L("`ul li a`", "`ul li a`"),
        ],
        "b",
      ),
      q(
        "2",
        L("How do you center a block in both directions?", "Як відцентрувати блок в обох напрямках?"),
        [
          L("`display: grid; place-items: center` on the parent", "`display: grid; place-items: center` у батька"),
          L("`text-align: center` on the parent", "`text-align: center` у батька"),
          L("`display: flex; justify-content: center; align-items: center` on the parent", "`display: flex; justify-content: center; align-items: center` у батька"),
          L("`margin: auto` on the block, without anything else", "`margin: auto` у блока й більше нічого"),
        ],
        ["a", "c"],
      ),
      q(
        "3",
        L("What does `*{ box-sizing: border-box }` change?", "Що змінює `* { box-sizing: border-box }`?"),
        [
          L("Removes margins", "Прибирає відступи"),
          L("Adds a border to everything", "Додає всьому рамку"),
          L("Makes everything a block", "Робить усе блоком"),
          L("`width` now includes padding and border", "`width` тепер включає padding і рамку"),
        ],
        "d",
      ),
      q(
        "4",
        L("Which element keeps its place in the flow?", "Який елемент зберігає своє місце в потоці?"),
        [
          L("`display: none`", "`display: none`"),
          L("`position: absolute`", "`position: absolute`"),
          L("`position: fixed`", "`position: fixed`"),
          L("`position: relative`", "`position: relative`"),
        ],
        "d",
      ),
      q(
        "5",
        L("What's the difference between `em` and `rem`?", "Яка різниця між `em` і `rem`?"),
        [
          L("`em` is fixed", "`em` фіксований"),
          L("`rem` is only for margins", "`rem` лише для відступів"),
          L("`rem` depends on the root", "`rem` залежить від кореня"),
          L("None", "Ніякої"),
        ],
        "c",
        L("`rem` is relative to the root's font size", "`rem` рахується від шрифту кореня"),
      ),
      q(
        "6",
        L("Which is a pseudo-element?", "Що з цього псевдоелемент?"),
        [
          L("`:hover`", "`:hover`"),
          L("`:checked`", "`:checked`"),
          L("`::before`", "`::before`"),
          L("`:first-child`", "`:first-child`"),
        ],
        "c",
      ),
      q(
        "7",
        L("Which properties are inherited?", "Які властивості успадковуються?"),
        [
          L("`background`", "`background`"),
          L("`font-family`", "`font-family`"),
          L("`margin`", "`margin`"),
          L("`color`", "`color`"),
        ],
        ["b", "d"],
      ),
      q(
        "8",
        L("How do you make a responsive image?", "Як зробити адаптивне зображення?"),
        [
          L("`width: 500px`", "`width: 500px`"),
          L("`max-width: 100%; height: auto`", "`max-width: 100%; height: auto`"),
          L("`object-fit: responsive`", "`object-fit: responsive`"),
          L("`width: 100vw; height: 100vh`", "`width: 100vw; height: 100vh`"),
        ],
        "b",
      ),
      q(
        "9",
        L("What will `div > p` NOT select?", "Чого НЕ вибере `div > p`?"),
        [
          L("The last `p` of the `div`", "Останній `p` у `div`"),
          L("A `p` nested deeper", "Глибше вкладений `p`"),
          L("A `p` with a class", "`p` із класом"),
          L("The first `p` of the `div`", "Перший `p` у `div`"),
        ],
        "b",
        L("A `p` inside a `section` inside the `div`", "`p` усередині `section` усередині `div`"),
      ),
      q(
        "10",
        L("The order of padding in `padding: 1px 2px 3px 4px`?", "Порядок у `padding: 1px 2px 3px 4px`?"),
        [
          L("Left, top, right, bottom", "Ліво, верх, право, низ"),
          L("Right, left, top, bottom", "Право, ліво, верх, низ"),
          L("Top, right, bottom, left", "Верх, право, низ, ліво"),
          L("Top, bottom, left, right", "Верх, низ, ліво, право"),
        ],
        "c",
      ),
    ]),
    quiz("interview-quiz-2", L("Quiz: Mock interview: Middle", "Квіз: Пробна співбесіда: Middle"), [
      q(
        "1",
        L("A modal with `z-index: 1000` is under a header with `z-index: 10`. Why?", "Вікно з `z-index: 1000` під шапкою з `z-index: 10`. Чому?"),
        [
          L("The header is later in the HTML", "Шапка пізніше в HTML"),
          L("Its stacking context is lower", "Його контекст накладання нижчий"),
          L("Modals don't support `z-index`", "Вікна не підтримують `z-index`"),
          L("`z-index` can't be greater than 999", "`z-index` не може бути більшим за 999"),
        ],
        "b",
        L("The modal is in a stacking context that's below the header", "Вікно в контексті накладання, що нижчий за шапку"),
      ),
      q(
        "2",
        L("What is `flex: 0 0 25%`?", "Що таке `flex: 0 0 25%`?"),
        [
          L("At least 25%", "Щонайменше 25%"),
          L("From 0 to 25%", "Від 0 до 25%"),
          L("Hidden", "Сховано"),
          L("Always 25%", "Завжди 25%"),
        ],
        "d",
        L("Always 25%, neither grows nor shrinks", "Завжди 25%, не росте й не стискається"),
      ),
      q(
        "3",
        L("Which rule makes \"as many columns from 250px as fit\"?", "Яке правило робить «стільки колонок від 250px, скільки вміститься»?"),
        [
          L("`minmax(auto-fit, 250px)`", "`minmax(auto-fit, 250px)`"),
          L("`repeat(250px, auto-fit)`", "`repeat(250px, auto-fit)`"),
          L("`columns(250px, 1fr)`", "`columns(250px, 1fr)`"),
          L("`repeat(auto-fit, minmax(250px, 1fr))`", "`repeat(auto-fit, minmax(250px, 1fr))`"),
        ],
        "d",
      ),
      q(
        "4",
        L("What is the specificity of `:is(#a, .b) p`?", "Яка специфічність `:is(#a, .b) p`?"),
        [
          L("(0, 1, 1)", "(0, 1, 1)"),
          L("(1, 1, 1)", "(1, 1, 1)"),
          L("(1, 0, 1)", "(1, 0, 1)"),
          L("(0, 0, 1)", "(0, 0, 1)"),
        ],
        "c",
      ),
      q(
        "5",
        L("What does `.x { all: unset }` remove that you should bring back on a button?", "Що прибирає `.x { all: unset }`, і це варто повернути кнопці?"),
        [
          L("The `type` attribute", "Атрибут `type`"),
          L("The text", "Текст"),
          L("The click", "Клік"),
          L("The focus outline", "Обведення фокуса"),
        ],
        "d",
      ),
      q(
        "6",
        L("What does a parent need for `@container (width > 400px)` to work?", "Що потрібно батькові, щоб працював `@container (width > 400px)`?"),
        [
          L("`container-type: inline-size`", "`container-type: inline-size`"),
          L("`position: relative`", "`position: relative`"),
          L("`display: container`", "`display: container`"),
          L("`overflow: hidden`", "`overflow: hidden`"),
        ],
        "a",
      ),
      q(
        "7",
        L("Which of them triggers layout when animated?", "Анімація чого запускає layout?"),
        [
          L("`opacity`", "`opacity`"),
          L("`margin-top`", "`margin-top`"),
          L("`transform`", "`transform`"),
          L("`width`", "`width`"),
        ],
        ["b", "d"],
      ),
      q(
        "8",
        L("`.btn` is in `@layer components` and `button` is outside any layer. Both set the color. Who wins?", "`.btn` у `@layer components`, `button` поза шарами. Обидва задають колір. Хто переможе?"),
        [
          L("Neither", "Ніхто"),
          L("`.btn`: a class is stronger", "`.btn`: клас сильніший"),
          L("The last one in the file", "Останній у файлі"),
          L("`button`", "`button`"),
        ],
        "d",
        L("`button`: styles outside layers are stronger", "`button`: стилі поза шарами сильніші"),
      ),
      q(
        "9",
        L("How can a parent react to a checked checkbox inside it?", "Як батько може відреагувати на позначений прапорець усередині?"),
        [
          L("`.parent:checked`", "`.parent:checked`"),
          L("`:checked < .parent`", "`:checked < .parent`"),
          L("`.parent:has(:checked)`", "`.parent:has(:checked)`"),
          L("`.parent > :checked`", "`.parent > :checked`"),
        ],
        "c",
      ),
      q(
        "10",
        L("Why doesn't `position: sticky; top: 0` stick inside a block with `overflow: hidden`?", "Чому `position: sticky; top: 0` не прилипає в блоці з `overflow: hidden`?"),
        [
          L("It needs `z-index`", "Потрібен `z-index`"),
          L("`overflow` turns off `position`", "`overflow` вимикає `position`"),
          L("`top` must be greater than 0", "`top` має бути більшим за 0"),
          L("That block doesn't scroll", "Той блок не прокручується"),
        ],
        "d",
        L("It sticks relative to that block, which doesn't scroll", "Прилипає відносно того блока, а він не прокручується"),
      ),
    ]),
    quiz("interview-quiz-3", L("Quiz: Mock interview: Senior", "Квіз: Пробна співбесіда: Senior"), [
      q(
        "1",
        L("Why two levels of design tokens: palette and purpose?", "Навіщо два рівні дизайн-токенів: палітра й призначення?"),
        [
          L("Browsers require it", "Цього вимагають браузери"),
          L("To have more variables", "Щоб було більше змінних"),
          L("For faster loading", "Для швидшого завантаження"),
          L("To change themes easily", "Щоб легко міняти тему"),
        ],
        "d",
        L("A theme changes only the purposes, and components stay the same", "Тема міняє лише призначення, а компоненти лишаються"),
      ),
      q(
        "2",
        L("How do you bring in a third-party library so that your styles always win?", "Як підключити сторонню бібліотеку, щоб ваші стилі завжди перемагали?"),
        [
          L("Put the library after your styles", "Підключити бібліотеку після своїх стилів"),
          L("Import it into a lower layer", "Імпортувати її в нижчий шар"),
          L("Use ids in your selectors", "Узяти id у своїх селекторах"),
          L("Add `!important` to all your styles", "Додати `!important` усім своїм стилям"),
        ],
        "b",
        L("`@import url(lib.css) layer(lib)`, with your styles outside layers or in a later one", "`@import url(lib.css) layer(lib)`, а ваші стилі поза шарами або в пізнішому"),
      ),
      q(
        "3",
        L("What helps CLS?", "Що допомагає CLS?"),
        [
          L("Image sizes in the HTML", "Розміри зображень в HTML"),
          L("`loading=\"lazy\"` on the main image", "`loading=\"lazy\"` для головного зображення"),
          L("`aspect-ratio`", "`aspect-ratio`"),
          L("`size-adjust` for the fallback font", "`size-adjust` для запасного шрифту"),
        ],
        ["a", "c", "d"],
      ),
      q(
        "4",
        L("Why is run-time CSS-in-JS a poor fit for React Server Components?", "Чому CSS-in-JS, що працює у браузері, погано пасує React Server Components?"),
        [
          L("It creates styles in the browser", "Створює стилі в браузері"),
          L("It doesn't support media queries", "Не підтримує медіазапитів"),
          L("It can't use classes", "Він не вміє класів"),
          L("It's against the license", "Це проти ліцензії"),
        ],
        "a",
        L("It needs JavaScript in the browser to create styles", "Йому потрібен JavaScript у браузері, щоб створити стилі"),
      ),
      q(
        "5",
        L("What does `contain: content` promise?", "Що обіцяє `contain: content`?"),
        [
          L("The block is always visible", "Блок завжди видно"),
          L("The content never changes", "Вміст ніколи не зміниться"),
          L("The block has a fixed size", "Блок має фіксований розмір"),
          L("Its inside affects only itself", "Нутрощі не діють назовні"),
        ],
        "d",
        L("The inside of the block doesn't affect the layout outside", "Нутрощі блока не впливають на розкладку зовні"),
      ),
      q(
        "6",
        L("In what order do `!important` rules in layers win?", "У якому порядку перемагають правила `!important` у шарах?"),
        [
          L("A later layer wins", "Перемагає пізніший шар"),
          L("Outside layers always wins", "Завжди перемагає те, що поза шарами"),
          L("An earlier layer wins", "Перемагає раніший шар"),
          L("By specificity only", "Лише за специфічністю"),
        ],
        "c",
      ),
      q(
        "7",
        L("Scrolling lags. DevTools shows long Paint. What do you suspect?", "Прокрутка гальмує. DevTools показує довгий Paint. Що підозрюєте?"),
        [
          L("Too many variables", "Забагато змінних"),
          L("Blur and big shadows", "Розмиття й великі тіні"),
          L("`rem` units", "Одиниці `rem`"),
          L("Long selectors", "Довгі селектори"),
        ],
        "b",
        L("`backdrop-filter` and large blurred shadows", "`backdrop-filter` і великі розмиті тіні"),
      ),
      q(
        "8",
        L("What's the best way to rewrite a large site's CSS?", "Як найкраще переписати CSS великого сайту?"),
        [
          L("Never touch it", "Ніколи не чіпати"),
          L("Everything at once in one release", "Усе разом одним релізом"),
          L("Add a second CSS file with `!important`", "Додати другий файл із `!important`"),
          L("Screen by screen, with screenshot tests", "Екран за екраном, із тестами"),
        ],
        "d",
        L("Screen by screen, with the old CSS in a low layer and screenshot tests", "Екран за екраном, зі старим CSS у нижньому шарі та тестами на знімках"),
      ),
    ]),
  ],
};
