import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const visualEffectsModule: ModuleDef = {
  slug: "visual-effects",
  title: L("Visual effects", "Візуальні ефекти"),
  slides: [
    lecture("filters-clip", L("Filters, shapes and masks", "Фільтри, форми та маски")),
    lecture("scroll-counters", L("Scroll snap, counters and generated content", "Прокрутка, лічильники та згенерований вміст")),
    cssPractice({
      slug: "glass-card",
      title: L("Practice: Frosted glass", "Практика: Матове скло"),
      html: `<div class="photo"><div class="glass">Weather: +24°</div></div>
<div class="thumb"></div>
`,
      starter: `.photo { padding: 60px; background: linear-gradient(45deg, tomato, gold, teal); }
.glass { padding: 32px; border-radius: 16px; color: white; }
.thumb { height: 120px; margin-top: 16px; background: linear-gradient(90deg, tomato, gold, teal); }
`,
      solution: `.photo { padding: 60px; background: linear-gradient(45deg, tomato, gold, teal); }
.glass {
  padding: 32px; border-radius: 16px; color: white;
  background: rgb(255 255 255 / 20%);
  backdrop-filter: blur(12px);
  border: 1px solid rgb(255 255 255 / 40%);
}
.thumb {
  height: 120px; margin-top: 16px; background: linear-gradient(90deg, tomato, gold, teal);
  filter: grayscale(1);
  transition: filter 300ms;
}
.thumb:hover { filter: none; }
`,
      checks: [
        check("bg", L("The glass: half-transparent white", "Скло: напівпрозорий білий"), ".glass { background-color: ~rgba\\(255, 255, 255, 0\\.\\d+\\) }"),
        check("blur", L("The background behind it is blurred by 12px", "Тло позаду розмито на 12px"), ".glass { backdrop-filter: blur(12px) }"),
        check("gray", L("The thumbnail is black and white", "Мініатюра чорно-біла"), ".thumb { filter: ~grayscale\\((1|100%)\\) }"),
        check("hover", L("On hover it's in color, smoothly", "Під час наведення кольорова, плавно"), ".thumb:hover { filter: ~none|grayscale\\(0 }", ".thumb { transition-duration: >=0.1s }"),
      ],
    }),
    cssPractice({
      slug: "css-shapes",
      title: L("Practice: Cut out shapes", "Практика: Виріжте форми"),
      html: `<div class="banner">Slanted banner</div>
<div class="tri"></div>
<div class="hex"></div>
<p class="fade">This text slowly disappears at the bottom.<br>You have to pay<br>to read the rest<br>of the article.</p>
`,
      starter: `.banner { height: 120px; background: teal; color: white; padding: 16px; }
.tri, .hex { width: 100px; height: 100px; background: coral; margin: 16px 0; }
`,
      solution: `.banner { height: 120px; background: teal; color: white; padding: 16px; clip-path: polygon(0 0, 100% 0, 100% 70%, 0 100%); }
.tri, .hex { width: 100px; height: 100px; background: coral; margin: 16px 0; }
.tri { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.hex { clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
.fade { mask-image: linear-gradient(black, transparent); }
`,
      checks: [
        check("tri", L("`.tri` is a polygon of 3 points", "`.tri` — багатокутник із 3 точок"), ".tri { clip-path: ~^polygon\\([^,]+,[^,]+,[^,]+\\)$ }"),
        check("hex", L("`.hex` is a polygon of 6 points", "`.hex` — багатокутник із 6 точок"), ".hex { clip-path: ~^polygon\\([^,]+(,[^,]+){5}\\)$ }"),
        check("banner", L("The banner is a polygon of 4 points with one lower corner raised", "Банер — багатокутник із 4 точок, один нижній кут піднято"), ".banner { clip-path: ~^polygon\\([^,]+(,[^,]+){3}\\)$ }"),
        check("fade", L("The text fades with a gradient mask", "Текст зникає завдяки градієнтній масці"), ".fade { mask-image: ~gradient }"),
      ],
    }),
    cssPractice({
      slug: "snap-carousel",
      title: L("Practice: A carousel", "Практика: Карусель"),
      html: `<div class="carousel">
  <div class="slide">1</div><div class="slide">2</div><div class="slide">3</div><div class="slide">4</div>
</div>
`,
      starter: `.slide { height: 200px; background: lavender; border-radius: 16px; }
`,
      solution: `.carousel {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.slide {
  height: 200px; background: lavender; border-radius: 16px;
  flex: 0 0 80%;
  scroll-snap-align: center;
}
`,
      checks: [
        check("row", L("The slides are in one row, 16px apart", "Слайди в одному ряду, проміжок 16px"), "rows(.slide) = 1", "left(.slide:nth-child(2)) - right(.slide:nth-child(1)) = 16"),
        check("size", L("Each takes 80% of the width", "Кожен займає 80% ширини"), "width(.slide) = width(.carousel) * 0.8"),
        check("scroll", L("The carousel scrolls sideways, the page doesn't", "Вбік прокручується карусель, а не сторінка"), ".carousel { overflow-x: auto }", "sw(.carousel) > cw(.carousel)", "sw(html) <= vw"),
        check("snap", L("It must stick horizontally; slides stick by their center", "Прилипає обов'язково, по горизонталі; слайди — центром"), ".carousel { scroll-snap-type: x mandatory }", ".slide { scroll-snap-align: center }"),
      ],
    }),
    cssPractice({
      slug: "counter-steps",
      title: L("Practice: Automatic numbers", "Практика: Автоматичні номери"),
      html: `<div class="steps">
  <h3>Download</h3>
  <h3>Install</h3>
  <h3>Enjoy</h3>
</div>
`,
      solution: `.steps { counter-reset: step; }
.steps h3 { counter-increment: step; }
.steps h3::before {
  content: counter(step);
  display: inline-block;
  width: 32px;
  height: 32px;
  line-height: 32px;
  margin-right: 12px;
  border-radius: 50%;
  background: teal;
  color: white;
  text-align: center;
}
`,
      checks: [
        check("counter", L("The number comes from a counter", "Номер бере з лічильника"), ".steps h3::before { content: ~counter\\( }", ".steps h3 { counter-increment: ~\\w }"),
        check("reset", L("The counter starts anew in `.steps`", "Лічильник починається заново в `.steps`"), ".steps { counter-reset: ~\\w }"),
        check("badge", L("A round 32px `teal` badge with white text", "Круглий значок 32px `teal` із білим текстом"), ".steps h3::before { width: 32px; height: 32px; background-color: teal; color: white; border-top-left-radius: ~50%|(1[6-9]|[2-9]\\d)px }"),
      ],
    }),
    quiz("effects-quiz", L("Quiz: Visual effects", "Квіз: Візуальні ефекти"), [
      q(
        "glass",
        L("`backdrop-filter: blur(10px)` shows nothing. Why?", "`backdrop-filter: blur(10px)` нічого не дає. Чому?"),
        [
          L("It needs `position: absolute`", "Потрібен `position: absolute`"),
          L("10px is too little", "10px замало"),
          L("The element's own background is opaque", "Власне тло елемента непрозоре"),
          L("It works only on images", "Працює лише на зображеннях"),
        ],
        "c",
      ),
      q(
        "clip",
        L("How does `clip-path` differ from `mask`?", "Чим `clip-path` відрізняється від `mask`?"),
        [
          L("It changes the element's size", "Змінює розмір елемента"),
          L("Its edges are always sharp", "Краї завжди різкі"),
          L("It can't be animated", "Не анімується"),
          L("It works only on images", "Працює лише на зображеннях"),
        ],
        "b",
        L("Its edges are sharp, a mask can be half-transparent", "Краї різкі, а маска може бути напівпрозорою"),
      ),
      q(
        "triangle",
        L("What does this draw?\n\n```css\n.x { width: 0; height: 0; border: 10px solid transparent; border-top-color: red; }\n```", "Що це намалює?\n\n```css\n.x { width: 0; height: 0; border: 10px solid transparent; border-top-color: red; }\n```"),
        [
          L("A triangle pointing down", "Трикутник вістрям униз"),
          L("A red square", "Червоний квадрат"),
          L("A triangle pointing up", "Трикутник вістрям угору"),
          L("Nothing", "Нічого"),
        ],
        "a",
      ),
      q(
        "snap",
        L("What does `scroll-snap-type: x mandatory` do?", "Що робить `scroll-snap-type: x mandatory`?"),
        [
          L("Sticks to the nearest item", "Прилипає до найближчого елемента"),
          L("Scrolls by itself", "Прокручує сама"),
          L("Forbids vertical scrolling", "Забороняє вертикальну прокрутку"),
          L("Hides the scrollbar", "Ховає смугу прокрутки"),
        ],
        "a",
        L("After horizontal scrolling always sticks to the nearest element", "Після горизонтальної прокрутки завжди прилипає до найближчого елемента"),
      ),
      q(
        "counter",
        L("Which three things does a CSS counter need?", "Які три речі потрібні лічильнику CSS?"),
        [
          L("`counter-increment`", "`counter-increment`"),
          L("`content: counter()`", "`content: counter()`"),
          L("`counter-reset`", "`counter-reset`"),
          L("`list-style: counter`", "`list-style: counter`"),
        ],
        ["a", "b", "c"],
      ),
    ]),
  ],
};
