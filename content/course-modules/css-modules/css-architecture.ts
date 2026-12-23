import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const cssArchitectureModule: ModuleDef = {
  slug: "css-architecture",
  title: L("CSS architecture", "Архітектура CSS"),
  slides: [
    lecture("bem-naming", L("BEM and naming", "BEM та імена")),
    lecture("css-approaches", L("Approaches: Sass, modules, utilities", "Підходи: Sass, модулі, утиліти")),
    cssPractice({
      slug: "bem-refactor",
      title: L("Practice: Refactor to BEM", "Практика: Перепишіть на BEM"),
      html: `<article class="card">
  <h3 class="card__title">Basic</h3>
  <p class="card__text">For one person</p>
  <button class="card__button">Choose</button>
</article>
<article class="card card--featured">
  <h3 class="card__title">Pro</h3>
  <p class="card__text">For a team</p>
  <button class="card__button">Choose</button>
</article>
`,
      starter: `article { border: 1px solid silver; padding: 16px; margin-bottom: 8px; }
article h3 { color: teal; margin: 0; }
article > p { color: dimgray; }
article button:hover { background: gold; }
/* a featured card has a 3px gold border */
`,
      solution: `.card { border: 1px solid silver; padding: 16px; margin-bottom: 8px; }
.card__title { color: teal; margin: 0; }
.card__text { color: dimgray; }
.card__button:hover { background: gold; }
.card--featured { border: 3px solid gold; }
`,
      checks: [
        check("look", L("The card looks the same", "Картка має той самий вигляд"), ".card { padding-top: 16px }", ".card:first-child { border-top-width: 1px; border-top-color: silver }", ".card__title { color: teal; margin-top: 0 }", ".card__text { color: dimgray }", ".card__button:hover { background-color: gold }"),
        check("featured", L("The featured card has a 3px `gold` border", "Особлива картка має рамку 3px `gold`"), ".card--featured { border-top-width: 3px; border-top-color: gold; border-top-style: solid }"),
        check("classes", L("Every selector is one class: no tags and no nesting", "Кожен селектор — один клас: без тегів і вкладеності"), "css !/(^|[}\\s,>])(article|h3|p|button)(?=[\\s{:.,>])/", "css !/\\.[\\w-]+\\s+>?\\s*\\.[\\w-]+/"),
      ],
    }),
    cssPractice({
      slug: "utility-classes",
      title: L("Practice: Write your own utilities", "Практика: Власні утиліти"),
      html: `<div class="flex items-center gap-4 p-4 rounded bg-dark">
  <strong class="text-white text-xl">Mini-Tailwind</strong>
  <button class="ml-auto px-4 hover-gold">OK</button>
</div>
`,
      starter: `/* 1 step of spacing = 4px, so p-4 is 16px, gap-4 is 16px, px-4 is 16px left and right */
.flex { display: flex; }
`,
      solution: `/* 1 step of spacing = 4px, so p-4 is 16px, gap-4 is 16px, px-4 is 16px left and right */
.flex { display: flex; }
.items-center { align-items: center; }
.gap-4 { gap: 16px; }
.p-4 { padding: 16px; }
.px-4 { padding-inline: 16px; }
.rounded { border-radius: 8px; }
.bg-dark { background: #111827; }
.text-white { color: white; }
.text-xl { font-size: 20px; }
.ml-auto { margin-left: auto; }
.hover-gold:hover { background: gold; }
`,
      checks: [
        check("layout", L("`items-center`, `gap-4` (16px), `p-4` (16px), `ml-auto`", "`items-center`, `gap-4` (16px), `p-4` (16px), `ml-auto`"), ".flex { align-items: center; column-gap: 16px; padding-top: 16px; padding-left: 16px }", "right(.flex) - right(button) = 16"),
        check("look", L("`rounded` is 8px, `bg-dark` is `#111827`, `text-white`, `text-xl` is 20px", "`rounded` — 8px, `bg-dark` — `#111827`, `text-white`, `text-xl` — 20px"), ".flex { border-top-left-radius: 8px; background-color: #111827 }", "strong { color: white; font-size: 20px }"),
        check("px", L("`px-4` is 16px on the sides only", "`px-4` — 16px лише з боків"), "button { padding-left: 16px; padding-right: 16px; padding-top: <8px }"),
        check("hover", L("`hover-gold` works only on hover", "`hover-gold` діє лише під час наведення"), "button:hover { background-color: gold }", "button { background-color: !gold }"),
      ],
    }),
    quiz("architecture-quiz", L("Quiz: CSS architecture", "Квіз: Архітектура CSS"), [
      q(
        "bem",
        L("Which BEM name is correct?", "Яке ім'я за BEM правильне?"),
        [
          L("`cardTitle--`", "`cardTitle--`"),
          L("`card__header__title`", "`card__header__title`"),
          L("`card--title__big`", "`card--title__big`"),
          L("`card__title`", "`card__title`"),
        ],
        "d",
      ),
      q(
        "modifier",
        L("How is a modifier used?", "Як вживають модифікатор?"),
        [
          L("`class=\"btn primary\"`", "`class=\"btn primary\"`"),
          L("`class=\"btn--primary\"`", "`class=\"btn--primary\"`"),
          L("`class=\"btn__primary\"`", "`class=\"btn__primary\"`"),
          L("`class=\"btn btn--primary\"`", "`class=\"btn btn--primary\"`"),
        ],
        "d",
      ),
      q(
        "why",
        L("What problem do BEM and CSS Modules solve?", "Яку проблему розв'язують BEM і CSS Modules?"),
        [
          L("CSS loads slowly", "CSS повільно вантажиться"),
          L("Colors look different", "Кольори різняться"),
          L("All class names in CSS are global", "Усі імена класів у CSS глобальні"),
          L("Browsers don't support classes", "Браузери не підтримують класи"),
        ],
        "c",
      ),
      q(
        "modules",
        L("What do CSS Modules do?", "Що роблять CSS Modules?"),
        [
          L("Split CSS into several requests", "Ділять CSS на кілька запитів"),
          L("Forbid global styles", "Забороняють глобальні стилі"),
          L("Make class names unique during the build", "Роблять імена класів унікальними під час збирання"),
          L("Turn CSS into JavaScript", "Перетворюють CSS на JavaScript"),
        ],
        "c",
      ),
      q(
        "tailwind",
        L("What's the main idea of Tailwind?", "Яка головна ідея Tailwind?"),
        [
          L("Small ready classes, one for each declaration", "Дрібні готові класи, по одному на оголошення"),
          L("A replacement for HTML", "Заміна HTML"),
          L("Ready components like a menu or a modal", "Готові компоненти на зразок меню чи вікна"),
          L("Writing CSS in JavaScript", "CSS у JavaScript"),
        ],
        "a",
      ),
      q(
        "margin",
        L("Why shouldn't a component set its own outer margins?", "Чому компонент не має задавати власних зовнішніх відступів?"),
        [
          L("Margins are slow", "Відступи повільні"),
          L("Margins aren't in BEM", "Відступів немає в BEM"),
          L("It doesn't know its place", "Він не знає свого місця"),
          L("Margins don't work in flex", "Відступи не працюють у flex"),
        ],
        "c",
        L("It doesn't know where it will be placed", "Він не знає, де його поставлять"),
      ),
      q(
        "prefix",
        L("What does Autoprefixer do?", "Що робить Autoprefixer?"),
        [
          L("Minifies CSS", "Мініфікує CSS"),
          L("Adds prefixes to class names", "Додає префікси до імен класів"),
          L("Sorts properties", "Сортує властивості"),
          L("Adds browser prefixes such as `-webkit-`", "Додає браузерні префікси на зразок `-webkit-`"),
        ],
        "d",
      ),
    ]),
  ],
};
