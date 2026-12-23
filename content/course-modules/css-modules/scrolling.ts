import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const scrollingModule: ModuleDef = {
  slug: "scrolling",
  title: L("Scrolling", "Прокрутка"),
  slides: [
    lecture("scroll-features", L("Everything about scrolling", "Усе про прокрутку")),
    cssPractice({
      slug: "reading-progress",
      title: L("Practice: A reading progress bar", "Практика: Смуга поступу читання"),
      html: `<div class="progress"></div>
<article class="long">A very long article</article>
`,
      starter: `body { margin: 0; }
.long { height: 3000px; padding: 24px; }
`,
      solution: `body { margin: 0; }
.long { height: 3000px; padding: 24px; }
.progress {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: teal;
  transform-origin: left;
  animation: fill linear;
  animation-timeline: scroll(root);
}
@keyframes fill { from { scale: 0 1; } }
@media (prefers-reduced-motion: reduce) { .progress { animation: none; } }
`,
      checks: [
        check("bar", L("A fixed `teal` bar, 4px, full width, at the top", "Закріплена смуга `teal` 4px на всю ширину вгорі"), ".progress { position: fixed; background-color: teal }", "height(.progress) = 4", "top(.progress) = 0"),
        check("origin", L("It grows from the left", "Росте зліва"), ".progress { transform-origin: ~^0px }"),
        check("timeline", L("The animation follows the page's scrolling", "Анімація йде за прокруткою сторінки"), ".progress { animation-timeline: ~scroll; animation-name: !none }"),
        check("frames", L("The keyframes scale it horizontally from 0", "Кадри масштабують по горизонталі від 0"), "css /@keyframes[\\s\\S]*(scale:\\s*0|scaleX\\(\\s*0)/"),
      ],
    }),
    cssPractice({
      slug: "scroll-margins",
      title: L("Practice: A sticky header that doesn't cover", "Практика: Липка шапка, що не закриває"),
      html: `<header class="top">Header</header>
<h2 id="a">Section A</h2><div class="gap"></div>
<h2 id="b">Section B</h2><div class="gap"></div>
`,
      starter: `body { margin: 0; }
.top { height: 64px; background: teal; color: white; }
.gap { height: 800px; }
`,
      solution: `body { margin: 0; }
html { scrollbar-gutter: stable; }
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
.top { height: 64px; background: teal; color: white; position: sticky; top: 0; }
h2 { scroll-margin-top: 80px; }
.gap { height: 800px; }
`,
      checks: [
        check("sticky", L("The header sticks", "Шапка липка"), ".top { position: sticky; top: 0px }"),
        check("margin", L("Headings stop 80px from the top", "Заголовки зупиняються за 80px від верху"), "h2 { scroll-margin-top: 80px }"),
        check("smooth", L("Smooth jumps, but not with \"reduce motion\"", "Плавні переходи, але не за «зменшити рух»"), "html { scroll-behavior: smooth }", "@reduce html { scroll-behavior: auto }"),
        check("gutter", L("The space for the scrollbar is always kept", "Місце для смуги прокрутки завжди зарезервоване"), "html { scrollbar-gutter: stable }"),
      ],
    }),
    cssPractice({
      slug: "scroll-modal",
      title: L("Practice: A scrolling window", "Практика: Вікно з прокруткою"),
      html: `<div class="dlg"><h3>Choose a city</h3><ul class="list"><li>Kyiv</li><li>Lviv</li><li>Odesa</li><li>Dnipro</li><li>Kharkiv</li><li>Vinnytsia</li><li>Poltava</li><li>Chernihiv</li><li>Uzhhorod</li><li>Lutsk</li><li>Rivne</li><li>Sumy</li></ul></div>
`,
      starter: `.dlg { width: 280px; border: 1px solid silver; padding: 16px; }
.list li { padding: 8px 0; }
`,
      solution: `.dlg { width: 280px; border: 1px solid silver; padding: 16px; }
.list { max-height: 200px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; margin: 0; padding: 0; list-style: none; }
.list li { padding: 8px 0; }
`,
      checks: [
        check("height", L("The list is at most 200px tall and scrolls", "Список щонайбільше 200px заввишки й прокручується"), "height(.list) <= 200", "sh(.list) > ch(.list)", ".list { overflow-y: auto }"),
        check("chain", L("Scrolling doesn't pass to the page", "Прокрутка не переходить на сторінку"), ".list { overscroll-behavior-y: contain }"),
        check("thin", L("A thin scrollbar", "Тонка смуга прокрутки"), ".list { scrollbar-width: thin }"),
      ],
    }),
    quiz("scrolling-quiz", L("Quiz: Scrolling", "Квіз: Прокрутка"), [
      q(
        "margin",
        L("A heading hides under a sticky header after clicking `#link`. The fix?", "Після кліка на `#посилання` заголовок ховається під липкою шапкою. Як виправити?"),
        [
          L("`position: fixed` on the header", "`position: fixed` у шапки"),
          L("`z-index` on the header", "`z-index` у шапки"),
          L("`overflow: hidden` on `body`", "`overflow: hidden` на `body`"),
          L("`scroll-margin-top` on the headings", "`scroll-margin-top` на заголовках"),
        ],
        "d",
      ),
      q(
        "overscroll",
        L("A modal's list reached its end and the page behind started to scroll. What helps?", "Список у вікні дійшов до кінця, і почала прокручуватися сторінка позаду. Що допоможе?"),
        [
          L("`overscroll-behavior: contain`", "`overscroll-behavior: contain`"),
          L("`scrollbar-width: none`", "`scrollbar-width: none`"),
          L("`scroll-behavior: smooth`", "`scroll-behavior: smooth`"),
          L("`overflow: visible`", "`overflow: visible`"),
        ],
        "a",
      ),
      q(
        "timeline",
        L("What does `animation-timeline: scroll()` change?", "Що змінює `animation-timeline: scroll()`?"),
        [
          L("The animation follows scrolling, not time", "Анімація йде за прокруткою, а не за часом"),
          L("The animation starts after scrolling", "Анімація починається після прокрутки"),
          L("The page scrolls by itself", "Сторінка прокручується сама"),
          L("Nothing without JavaScript", "Нічого без JavaScript"),
        ],
        "a",
      ),
      q(
        "view",
        L("What is `view()` for?", "Для чого `view()`?"),
        [
          L("Looking at the page's code", "Дивитися код сторінки"),
          L("Viewing an image", "Переглядати зображення"),
          L("Animating an element on scroll", "Анімувати під час прокрутки"),
          L("Checking whether the element exists", "Перевіряти, чи елемент існує"),
        ],
        "c",
        L("Animating an element as it passes through the screen", "Анімувати елемент, поки він проходить через екран"),
      ),
      q(
        "clip",
        L("Why `overflow: clip` instead of `hidden` near a sticky element?", "Чому біля липкого елемента `overflow: clip` замість `hidden`?"),
        [
          L("`hidden` doesn't cut off", "`hidden` не обрізає"),
          L("`clip` keeps sticky working", "`clip` не ламає `sticky`"),
          L("There's no difference", "Різниці немає"),
          L("`clip` is faster", "`clip` швидший"),
        ],
        "b",
        L("`clip` doesn't make a scroll container, so `sticky` keeps working", "`clip` не створює контейнера прокрутки, тож `sticky` працює далі"),
      ),
    ]),
  ],
};
