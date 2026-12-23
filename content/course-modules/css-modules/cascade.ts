import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const cascadeModule: ModuleDef = {
  slug: "cascade",
  title: L("Cascade and inheritance", "Каскад і успадкування"),
  slides: [
    lecture("cascade-order", L("Who wins: the cascade", "Хто перемагає: каскад")),
    lecture("inheritance", L("Inheritance and global keywords", "Успадкування та глобальні ключові слова")),
    lecture("cascade-layers", L("Cascade layers", "Каскадні шари")),
    cssPractice({
      slug: "specificity-duel",
      title: L("Practice: Win without !important", "Практика: Перемога без !important"),
      html: `<section id="promo" class="promo">
  <h2 class="title">Sale</h2>
  <p class="text">Everything must go</p>
  <p class="text final">Last day!</p>
</section>
`,
      starter: `/* legacy: don't change */
section.promo .title { color: gray; }
section p.text { color: gray; font-size: 16px; }

/* your rules */
`,
      solution: `/* legacy: don't change */
section.promo .title { color: gray; }
section p.text { color: gray; font-size: 16px; }

/* your rules */
section.promo .title { color: crimson; }
section p.text { color: black; }
section p.text.final { font-size: 24px; }
`,
      checks: [
        check("title", L("The title is `crimson`", "Заголовок `crimson`"), ".title { color: crimson }"),
        check("text", L("Both paragraphs are `black`", "Обидва абзаци `black`"), ".text { color: black }"),
        check("final", L("Only the last paragraph is 24px", "Лише останній абзац 24px"), ".final { font-size: 24px }", ".text:not(.final) { font-size: 16px }"),
        check("clean", L("No `!important` and no id selectors", "Без `!important` та без селекторів id"), "css !/!important/", "css !/#promo/"),
      ],
    }),
    cssPractice({
      slug: "inherit-reset",
      title: L("Practice: Make form controls inherit", "Практика: Навчіть поля успадковувати"),
      html: `<div class="panel">
  <p>Questions? <a href="#">Read the guide</a></p>
  <input value="Your name">
  <button>Send</button>
</div>
`,
      solution: `.panel {
  font-family: Georgia, serif;
  font-size: 18px;
  color: darkslateblue;
}
.panel a {
  color: inherit;
}
.panel input,
.panel button {
  font: inherit;
  color: inherit;
}
`,
      checks: [
        check("panel", L("`.panel`: Georgia, 18px, `darkslateblue`", "`.panel`: Georgia, 18px, `darkslateblue`"), ".panel { font-family: ~Georgia; font-size: 18px; color: darkslateblue }"),
        check("link", L("The link has the panel's color and stays underlined", "Посилання має колір панелі та лишається підкресленим"), ".panel a { color: darkslateblue; text-decoration-line: underline }"),
        check("form", L("The input and the button have the panel's font, size and color", "Поле й кнопка мають шрифт, розмір і колір панелі"), ".panel input { font-family: ~Georgia; font-size: 18px; color: darkslateblue }", ".panel button { font-family: ~Georgia; font-size: 18px; color: darkslateblue }"),
        check("inherit", L("You used `inherit`", "Використано `inherit`"), "css /inherit/"),
      ],
    }),
    cssPractice({
      slug: "layers-order",
      title: L("Practice: Tame a library with layers", "Практика: Приборкайте бібліотеку шарами"),
      html: `<div id="app">
  <button class="btn">Buy</button>
</div>
`,
      starter: `/* library */
#app button.btn.btn { background-color: gray; color: white; border-radius: 0; padding: 12px; }

/* my styles */
.btn { background-color: seagreen; border-radius: 8px; }
`,
      solution: `@layer library, app;

@layer library {
  #app button.btn.btn { background-color: gray; color: white; border-radius: 0; padding: 12px; }
}

@layer app {
  .btn { background-color: seagreen; border-radius: 8px; }
}
`,
      checks: [
        check("win", L("The button is `seagreen` with 8px corners", "Кнопка `seagreen` із заокругленням 8px"), ".btn { background-color: seagreen; border-radius: 8px }"),
        check("keep", L("The library's white text and 12px padding still work", "Білий текст і padding 12px бібліотеки працюють"), ".btn { color: white; padding-top: 12px }"),
        check("layers", L("Both layers exist", "Обидва шари існують"), "css /@layer\\s+library/", "css /@layer\\s+app|@layer\\s+library\\s*,\\s*app/"),
        check("clean", L("No `!important`", "Без `!important`"), "css !/!important/"),
      ],
    }),
    quiz("cascade-quiz", L("Quiz: Cascade and inheritance", "Квіз: Каскад і успадкування"), [
      q(
        "order",
        L("What color is `<p class=\"a b\">`?\n\n```css\n.b { color: red; }\n.a { color: blue; }\np { color: green; }\n```", "Якого кольору `<p class=\"a b\">`?\n\n```css\n.b { color: red; }\n.a { color: blue; }\np { color: green; }\n```"),
        [
          L("Green", "Зеленого"),
          L("Blue", "Синього"),
          L("Black", "Чорного"),
          L("Red", "Червоного"),
        ],
        "b",
      ),
      q(
        "classorder",
        L("Does the order of classes in `class=\"b a\"` matter?", "Чи важливий порядок класів у `class=\"b a\"`?"),
        [
          L("Yes, the last class wins", "Так, перемагає останній клас"),
          L("Only for ids", "Лише для id"),
          L("No, only the rules' order", "Ні, лише порядок правил у CSS"),
          L("Yes, the first class wins", "Так, перемагає перший клас"),
        ],
        "c",
        L("No, only the order of rules in CSS does", "Ні, важливий лише порядок правил у CSS"),
      ),
      q(
        "spec",
        L("Which selector is the most specific?", "Який селектор найспецифічніший?"),
        [
          L("`.nav .list .item a:hover`", "`.nav .list .item a:hover`"),
          L("`a[href].link`", "`a[href].link`"),
          L("`#nav a`", "`#nav a`"),
          L("`body nav ul li a`", "`body nav ul li a`"),
        ],
        "c",
      ),
      q(
        "inherit",
        L("A `p` is inside `#page`. What color is it?\n\n```css\n#page { color: red; }\n* { color: black; }\n```", "Усередині `#page` є `p`. Якого він кольору?\n\n```css\n#page { color: red; }\n* { color: black; }\n```"),
        [
          L("Red", "Червоного"),
          L("Black", "Чорного"),
        ],
        "b",
      ),
      q(
        "notinherited",
        L("Which properties are inherited by default?", "Які властивості успадковуються за замовчуванням?"),
        [
          L("`padding`", "`padding`"),
          L("`line-height`", "`line-height`"),
          L("`border`", "`border`"),
          L("`color`", "`color`"),
        ],
        ["b", "d"],
      ),
      q(
        "layers",
        L("Which background wins?\n\n```css\n@layer a, b;\n@layer b { .x { background: green; } }\n@layer a { #id.x.x { background: red; } }\n```", "Яке тло переможе?\n\n```css\n@layer a, b;\n@layer b { .x { background: green; } }\n@layer a { #id.x.x { background: red; } }\n```"),
        [
          L("Red: it comes later in the file", "Червоне: пізніше у файлі"),
          L("Green: layer `b` comes later", "Зелене: шар `b` пізніший"),
          L("Neither", "Жодне"),
          L("Red: the selector is stronger", "Червоне: селектор сильніший"),
        ],
        "b",
      ),
      q(
        "unlayered",
        L("What beats all normal layered styles?", "Що сильніше за всі звичайні стилі в шарах?"),
        [
          L("The first layer", "Перший шар"),
          L("Styles in a nested layer", "Стилі у вкладеному шарі"),
          L("Styles outside any layer", "Стилі поза шарами"),
          L("The browser's styles", "Стилі браузера"),
        ],
        "c",
      ),
      q(
        "revert",
        L("Which keyword brings back the browser's default `display` of a `div`?", "Яке слово поверне `div` типовий для браузера `display`?"),
        [
          L("`inherit`", "`inherit`"),
          L("`initial`", "`initial`"),
          L("`unset`", "`unset`"),
          L("`revert`", "`revert`"),
        ],
        "d",
      ),
    ]),
  ],
};
