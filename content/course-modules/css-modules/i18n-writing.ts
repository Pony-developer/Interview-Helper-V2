import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const i18nWritingModule: ModuleDef = {
  slug: "i18n-writing",
  title: L("Languages and writing modes", "Мови й напрямки письма"),
  slides: [
    lecture("i18n-css", L("CSS for any language", "CSS для будь-якої мови")),
    cssPractice({
      slug: "lang-quotes",
      title: L("Practice: Quotes by language", "Практика: Лапки за мовою"),
      html: `<p lang="uk">Він сказав: <q>Добрий день</q>.</p>
<p lang="de">Er sagte: <q>Guten Tag</q>.</p>
<p lang="en">He said: <q>Good day</q>.</p>
`,
      solution: `q:lang(en) { quotes: "“" "”"; }
q:lang(uk) { quotes: "«" "»"; }
q:lang(de) { quotes: "„" "“"; }
`,
      checks: [
        check("uk", L("Ukrainian: «…»", "Українська: «…»"), "[lang=\"uk\"] q { quotes: ~^\"«\" \"»\" }"),
        check("de", L("German: „…“", "Німецька: „…“"), "[lang=\"de\"] q { quotes: ~^\"„\" \"“\" }"),
        check("en", L("English: “…”", "Англійська: “…”"), "p[lang=\"en\"] q { quotes: ~^\"“\" \"”\" }"),
        check("lang", L("Made with `:lang()`", "Зроблено через `:lang()`"), "css /:lang\\(/"),
      ],
    }),
    cssPractice({
      slug: "rtl-arrows",
      title: L("Practice: Mirror the arrows", "Практика: Віддзеркальте стрілки"),
      html: `<p><button class="next">Next <span class="arrow">→</span></button></p>
<p dir="rtl"><button class="next">التالي <span class="arrow">→</span></button></p>
`,
      solution: `.next { display: inline-flex; align-items: center; }
.arrow { display: inline-block; margin-inline-start: 8px; }
.arrow:dir(rtl) { scale: -1 1; }
`,
      checks: [
        check("ltr", L("English: the arrow on the right, 8px from the text, not mirrored", "Англійська: стрілка праворуч, за 8px від тексту, не віддзеркалена"), "p:first-child .arrow { margin-left: 8px; scale: none; transform: none }"),
        check("rtl", L("Arabic: the arrow is mirrored with an 8px margin on its right", "Арабська: стрілку віддзеркалено, відступ 8px праворуч від неї"), "[dir=\"rtl\"] .arrow { margin-right: 8px }", "[dir=\"rtl\"] .arrow { transform: ~matrix\\(-1|none; scale: ~^-1|none }", "css /:dir\\(\\s*rtl\\s*\\)|\\[dir=.?rtl/"),
        check("mirror", L("It's really mirrored (`scale` or `transform`)", "Справді віддзеркалено (`scale` або `transform`)"), "css /scale(X)?\\(\\s*-1|scale:\\s*-1/"),
        check("logical", L("Logical margin, not `margin-left`", "Логічний відступ, а не `margin-left`"), "css /margin-inline-start/", "css !/margin-left/"),
      ],
    }),
    cssPractice({
      slug: "vertical-headers",
      title: L("Practice: Vertical table headers", "Практика: Вертикальні заголовки таблиці"),
      html: `<table class="t"><tr><th>Name</th><th class="v">Monday</th><th class="v">Tuesday</th><th class="v">Wednesday</th></tr><tr><td>Olena</td><td>✓</td><td></td><td>✓</td></tr></table>
`,
      starter: `.t { border-collapse: collapse; }
.t th, .t td { border: 1px solid silver; padding: 4px 8px; }
`,
      solution: `.t { border-collapse: collapse; }
.t th, .t td { border: 1px solid silver; padding: 4px 8px; }
.v { writing-mode: vertical-rl; rotate: 180deg; white-space: nowrap; }
`,
      checks: [
        check("mode", L("The headers are vertical", "Заголовки вертикальні"), ".v { writing-mode: vertical-rl }"),
        check("up", L("They read from bottom to top (turned by 180°, or `sideways-lr`)", "Читаються знизу вгору (повернуто на 180° або `sideways-lr`)"), "css /rotate[:(]\\s*180deg|sideways-lr/"),
        check("narrow", L("A header cell is taller than it is wide", "Клітинка заголовка вища, ніж широка"), "height(.v) > width(.v)", "width(.v) < 50"),
      ],
    }),
    quiz("i18n-quiz", L("Quiz: Languages and writing modes", "Квіз: Мови й напрямки письма"), [
      q(
        "width",
        L("Why is `width: 80px` on a button a risk?", "Чим ризикований `width: 80px` у кнопки?"),
        [
          L("Widths are ignored on buttons", "Ширину кнопок ігнорують"),
          L("In another language the text may not fit", "Іншою мовою текст може не вміститися"),
          L("It's slow", "Це повільно"),
          L("80px is too small for a click", "80px замало для кліка"),
        ],
        "b",
      ),
      q(
        "rtl",
        L("What changes by itself with `dir=\"rtl\"`?", "Що змінюється саме з `dir=\"rtl\"`?"),
        [
          L("`margin-inline-start`", "`margin-inline-start`"),
          L("The direction of arrow icons", "Напрямок іконок-стрілок"),
          L("The order of flex items", "Порядок flex-елементів"),
          L("`margin-left`", "`margin-left`"),
        ],
        ["a", "c"],
      ),
      q(
        "lang",
        L("What does `hyphens: auto` need?", "Чого потребує `hyphens: auto`?"),
        [
          L("The `lang` attribute", "Атрибута `lang`"),
          L("`text-align: justify`", "`text-align: justify`"),
          L("A font with hyphens", "Шрифту з дефісами"),
          L("JavaScript", "JavaScript"),
        ],
        "a",
      ),
      q(
        "vertical",
        L("In `writing-mode: vertical-rl`, what does `inline-size` set?", "Що задає `inline-size` у `writing-mode: vertical-rl`?"),
        [
          L("Nothing", "Нічого"),
          L("The width", "Ширину"),
          L("The font size", "Розмір шрифту"),
          L("The height", "Висоту"),
        ],
        "d",
      ),
      q(
        "dir",
        L("Which selector finds elements in right-to-left text?", "Який селектор знайде елементи в тексті справа наліво?"),
        [
          L("`[direction=rtl]`", "`[direction=rtl]`"),
          L("`:dir(rtl)`", "`:dir(rtl)`"),
          L("`:lang(rtl)`", "`:lang(rtl)`"),
          L("`:rtl`", "`:rtl`"),
        ],
        "b",
      ),
    ]),
  ],
};
