import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const sassToolingModule: ModuleDef = {
  slug: "sass-tooling",
  title: L("Sass and tools", "Sass та інструменти"),
  slides: [
    lecture("sass-language", L("Sass in half an hour", "Sass за пів години")),
    lecture("css-tooling", L("Tools, support and tests", "Інструменти, підтримка й тести")),
    cssPractice({
      slug: "sass-compile",
      title: L("Practice: Be the Sass compiler", "Практика: Станьте компілятором Sass"),
      html: `<div class="card"><h3 class="card__title">Card</h3></div>
<div class="card card--big"><h3 class="card__title">Big card</h3></div>
<div class="wide"><div class="card"><h3 class="card__title">Inside .wide</h3></div></div>
`,
      solution: `.card { padding: 16px; }
.card__title { color: teal; }
.card--big { padding: 32px; }
.card:hover .card__title { color: crimson; }
.wide .card { max-width: 200px; }
`,
      checks: [
        check("base", L("`.card` has 16px, `.card--big` 32px of padding", "У `.card` padding 16px, у `.card--big` 32px"), ".card:not(.card--big) { padding-top: 16px }", ".card--big { padding-top: 32px }"),
        check("title", L("The title is `teal`", "Заголовок `teal`"), ".card__title { color: teal }"),
        check("hover", L("When the card is hovered, its title is `crimson`", "Під час наведення на картку її заголовок `crimson`"), ".card:hover .card__title { color: crimson }"),
        check("wide", L("Only inside `.wide` a card is at most 200px", "Лише всередині `.wide` картка щонайбільше 200px"), ".wide .card { max-width: 200px }", ".card--big { max-width: none }"),
        check("plain", L("Plain CSS: no `$` and no `&`", "Звичайний CSS: без `$` і `&`"), "css !/[$&]/"),
      ],
    }),
    cssPractice({
      slug: "sass-loop",
      title: L("Practice: Unroll a loop", "Практика: Розгорніть цикл"),
      html: `<p class="row gap-1"><b class="badge badge--info">info</b><b class="badge badge--info">info</b></p>
<p class="row gap-2"><b class="badge badge--ok">ok</b><b class="badge badge--ok">ok</b></p>
<p class="row gap-3"><b class="badge badge--error">error</b><b class="badge badge--error">error</b></p>
`,
      starter: `.row { display: flex; }
.badge { color: white; padding: 4px 8px; }
`,
      solution: `.row { display: flex; }
.badge { color: white; padding: 4px 8px; }
.badge--info { background: steelblue; }
.badge--ok { background: seagreen; }
.badge--error { background: crimson; }
.gap-1 { gap: 8px; }
.gap-2 { gap: 16px; }
.gap-3 { gap: 24px; }
`,
      checks: [
        check("colors", L("Three badge colors", "Три кольори бейджів"), ".badge--info { background-color: steelblue }", ".badge--ok { background-color: seagreen }", ".badge--error { background-color: crimson }"),
        check("gaps", L("The gaps are 8, 16 and 24px", "Проміжки 8, 16 і 24px"), ".gap-1 { column-gap: 8px }", ".gap-2 { column-gap: 16px }", ".gap-3 { column-gap: 24px }"),
        check("names", L("The classes are named as in the loop", "Класи названо, як у циклі"), "css /\\.badge--info/", "css /\\.gap-3/"),
      ],
    }),
    quiz("sass-quiz", L("Quiz: Sass and tools", "Квіз: Sass та інструменти"), [
      q(
        "amp",
        L("What does Sass turn it into?\n\n```css\n.btn { &-big { color: red; } }\n```", "На що це перетворить Sass?\n\n```css\n.btn { &-big { color: red; } }\n```"),
        [
          L("`.btn .big { color: red; }`", "`.btn .big { color: red; }`"),
          L("`.btn-big { color: red; }`", "`.btn-big { color: red; }`"),
          L("An error", "На помилку"),
          L("`.btn -big { color: red; }`", "`.btn -big { color: red; }`"),
        ],
        "b",
      ),
      q(
        "use",
        L("What replaced `@import` in Sass?", "Що замінило `@import` у Sass?"),
        [
          L("`@use`", "`@use`"),
          L("`@extend`", "`@extend`"),
          L("`@include`", "`@include`"),
          L("`@require`", "`@require`"),
        ],
        "a",
      ),
      q(
        "mixin",
        L("What's the difference between `@mixin` and `@function`?", "Яка різниця між `@mixin` і `@function`?"),
        [
          L("A function can't have arguments", "Функція не має аргументів"),
          L("Only a function returns a value", "Лише функція повертає"),
          L("None", "Ніякої"),
          L("A mixin is faster", "Mixin швидший"),
        ],
        "b",
        L("A mixin inserts declarations, a function returns a value", "Mixin вставляє оголошення, функція повертає значення"),
      ),
      q(
        "theme",
        L("Why can't a dark theme be switched by a `$` variable?", "Чому темну тему не перемкнути змінною `$`?"),
        [
          L("It's only for numbers", "Вона лише для чисел"),
          L("It's gone after the build", "Після збирання її вже немає"),
          L("It needs JavaScript", "Вона потребує JavaScript"),
          L("It can't hold colors", "Не може містити кольорів"),
        ],
        "b",
      ),
      q(
        "hash",
        L("Why does a file name have a hash, such as `style.8f3a1.css`?", "Навіщо в назві файлу хеш, як-от `style.8f3a1.css`?"),
        [
          L("To make it load in parallel", "Щоб вантажився паралельно"),
          L("For long caching with updates", "Для кешу з оновленнями"),
          L("It's a mistake", "Це помилка"),
          L("For protection from hackers", "Для захисту від хакерів"),
        ],
        "b",
        L("To cache it forever and still get updates", "Щоб кешувати назавжди й усе ж отримувати оновлення"),
      ),
      q(
        "visual",
        L("What does a visual test check?", "Що перевіряє візуальний тест?"),
        [
          L("The contrast", "Контраст"),
          L("Whether the CSS has errors", "Чи є помилки в CSS"),
          L("The loading speed", "Швидкість завантаження"),
          L("Whether the look changed", "Чи змінився вигляд"),
        ],
        "d",
        L("Whether a screenshot differs from the previous one", "Чи відрізняється знімок від попереднього"),
      ),
      q(
        "baseline",
        L("What does *Baseline: Widely available* mean?", "Що означає *Baseline: Widely available*?"),
        [
          L("Half of sites use it", "Ним користується половина сайтів"),
          L("It works in Chrome", "Працює в Chrome"),
          L("It's in the standard draft", "Є в чернетці стандарту"),
          L("Browsers have long had it", "Браузери давно це підтримують"),
        ],
        "d",
        L("It's worked in all main browsers for at least 30 months", "Уже щонайменше 30 місяців працює в усіх головних браузерах"),
      ),
    ]),
  ],
};
