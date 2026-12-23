import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const transformsTransitionsModule: ModuleDef = {
  slug: "transforms-transitions",
  title: L("Transforms and transitions", "Трансформації та переходи"),
  slides: [
    lecture("transforms", L("Transforms", "Трансформації")),
    lecture("transitions", L("Transitions", "Плавні переходи")),
    cssPractice({
      slug: "hover-card",
      title: L("Practice: A card that lifts", "Практика: Картка, що піднімається"),
      html: `<div class="cards"><a class="card" href="#">One</a><a class="card" href="#">Two</a></div>
`,
      starter: `.cards { display: flex; gap: 20px; padding: 30px; }
.card { width: 160px; height: 120px; background: lavender; border-radius: 12px; }
`,
      solution: `.cards { display: flex; gap: 20px; padding: 30px; }
.card {
  width: 160px; height: 120px; background: lavender; border-radius: 12px;
  transition: translate 200ms ease-out, box-shadow 200ms ease-out;
}
.card:hover {
  translate: 0 -8px;
  box-shadow: 0 12px 24px rgb(0 0 0 / 20%);
}
`,
      checks: [
        check("lift", L("Hover: the card rises by 8px", "Наведення: картка піднімається на 8px"), "top(.card:hover) = top(.card) - 8"),
        check("shadow", L("Hover: a shadow appears", "Наведення: з'являється тінь"), ".card { box-shadow: none }", ".card:hover { box-shadow: !none }"),
        check("smooth", L("The transition takes 200ms and is on the card itself", "Перехід триває 200ms і заданий на самій картці"), ".card { transition-duration: ~^0\\.2s }"),
        check("noall", L("Properties are listed (no `all`)", "Властивості перелічено (без `all`)"), ".card { transition-property: !all }"),
        check("still", L("Moved with `transform` or `translate`, not with margins", "Зсунуто через `transform` або `translate`, не відступами"), "css /transform|translate/", "css !/margin-top:\\s*-/"),
      ],
    }),
    cssPractice({
      slug: "growing-underline",
      title: L("Practice: A growing underline", "Практика: Підкреслення, що росте"),
      html: `<nav><a href="#">Home</a> <a href="#">Projects</a> <a href="#">About</a></nav>
`,
      starter: `a { color: black; text-decoration: none; margin-right: 24px; }
`,
      solution: `a { color: black; text-decoration: none; margin-right: 24px; position: relative; }
a::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -4px;
  width: 100%;
  height: 2px;
  background: crimson;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 250ms ease-out;
}
a:hover::after,
a:focus-visible::after { transform: scaleX(1); }
`,
      checks: [
        check("line", L("`::after` is a 2px `crimson` line as wide as the link", "`::after` — лінія 2px `crimson` завширшки з посилання"), "a { position: relative }", "a::after { position: absolute; height: 2px; background-color: crimson }", "css /width:\\s*100%|right:\\s*0|inset/"),
        check("hidden", L("At first its horizontal scale is 0", "Спершу горизонтальний масштаб 0"), "css /scale[xX]?\\(\\s*0|scale:\\s*0/"),
        check("hover", L("On hover the scale becomes 1", "Під час наведення масштаб стає 1"), "a:hover::after { transform: ~none|matrix\\(1, 0, 0, 1, 0, 0\\); scale: ~none|^1 }"),
        check("origin", L("It grows from the left", "Росте зліва"), "a::after { transform-origin: ~^0px }"),
        check("smooth", L("Smoothly", "Плавно"), "a::after { transition-duration: >=0.1s }"),
      ],
    }),
    cssPractice({
      slug: "flip-card",
      title: L("Practice: A flipping card", "Практика: Картка, що перевертається"),
      html: `<div class="scene">
  <div class="inner">
    <div class="face front">Question</div>
    <div class="face back">Answer</div>
  </div>
</div>
`,
      starter: `.scene { width: 240px; height: 160px; margin: 40px; }
.inner { width: 100%; height: 100%; }
.face { border-radius: 12px; display: grid; place-items: center; }
.front { background: gold; }
.back { background: teal; color: white; }
`,
      solution: `.scene { width: 240px; height: 160px; margin: 40px; perspective: 800px; }
.inner {
  width: 100%; height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 600ms;
}
.face {
  border-radius: 12px; display: grid; place-items: center;
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
}
.front { background: gold; }
.back { background: teal; color: white; transform: rotateY(180deg); }
.scene:hover .inner { transform: rotateY(180deg); }
`,
      checks: [
        check("depth", L("The scene has `perspective`", "Сцена має `perspective`"), ".scene { perspective: ~\\d+px }"),
        check("space", L("The inner block keeps 3D and turns smoothly", "Внутрішній блок зберігає 3D і повертається плавно"), ".inner { transform-style: preserve-3d; transition-duration: >=0.2s }"),
        check("faces", L("Both sides lie on top of each other and hide their backs", "Обидва боки лежать один на одному й ховають зворот"), ".face { position: absolute; backface-visibility: hidden }", "cx(.front) = cx(.back)", "height(.front) = 160"),
        check("back", L("The back side is turned by 180°", "Зворотний бік повернуто на 180°"), ".back { transform: rotateY(180deg) }"),
        check("hover", L("On hover the inner block turns by 180°", "Під час наведення внутрішній блок повертається на 180°"), ".scene:hover .inner { transform: rotateY(180deg) }"),
      ],
    }),
    cssPractice({
      slug: "css-accordion",
      title: L("Practice: Smooth height", "Практика: Плавна висота"),
      html: `<div class="item">
  <label><input type="checkbox"> How long is delivery?</label>
  <div class="wrap"><div class="text">Two or three days by post.<br>One day by courier.</div></div>
</div>
<div class="item">
  <label><input type="checkbox" checked> Can I return it?</label>
  <div class="wrap"><div class="text">Yes, within fourteen days.<br>Keep the receipt.</div></div>
</div>
`,
      starter: `.item { border-bottom: 1px solid silver; padding: 12px; }
`,
      solution: `.item { border-bottom: 1px solid silver; padding: 12px; }
.wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 250ms;
}
.text { overflow: hidden; }
.item:has(:checked) .wrap { grid-template-rows: 1fr; }
`,
      checks: [
        check("closed", L("The first answer is closed: 0px tall", "Перша відповідь закрита: висота 0px"), "height(.item:first-child .wrap) = 0"),
        check("open", L("The second one is open", "Друга відкрита"), "height(.item:last-child .wrap) > 20"),
        check("clip", L("The text doesn't stick out of the closed block", "Текст не вилазить із закритого блока"), ".text { overflow-y: ~hidden|clip }"),
        check("smooth", L("`grid-template-rows` changes smoothly", "`grid-template-rows` змінюється плавно"), ".wrap { transition-property: ~grid-template-rows|all; transition-duration: >=0.1s }"),
      ],
    }),
    quiz("transitions-quiz", L("Quiz: Transforms and transitions", "Квіз: Трансформації та переходи"), [
      q(
        "flow",
        L("What happens to the neighbors when an element gets `transform: translateY(50px)`?", "Що станеться з сусідами, коли елемент отримає `transform: translateY(50px)`?"),
        [
          L("They take its place", "Займуть його місце"),
          L("Nothing", "Нічого"),
          L("They shrink", "Стиснуться"),
          L("They move down", "З'їдуть униз"),
        ],
        "b",
      ),
      q(
        "order",
        L("Where will the element go?\n\n```css\ntransform: rotate(90deg) translateX(100px);\n```", "Куди переміститься елемент?\n\n```css\ntransform: rotate(90deg) translateX(100px);\n```"),
        [
          L("Right", "Праворуч"),
          L("Left", "Ліворуч"),
          L("Down", "Униз"),
          L("Up", "Угору"),
        ],
        "c",
      ),
      q(
        "where",
        L("Where do you usually put `transition`?", "Де зазвичай пишуть `transition`?"),
        [
          L("On `:hover`", "На `:hover`"),
          L("On `body`", "На `body`"),
          L("On the element itself", "На самому елементі"),
          L("On the parent", "На батькові"),
        ],
        "c",
      ),
      q(
        "cheap",
        L("Which properties are the cheapest to animate?", "Які властивості найдешевше анімувати?"),
        [
          L("`opacity`", "`opacity`"),
          L("`top`", "`top`"),
          L("`transform`", "`transform`"),
          L("`width`", "`width`"),
        ],
        ["a", "c"],
      ),
      q(
        "display",
        L("Why doesn't the menu fade in?\n\n```css\n.menu { display: none; opacity: 0; transition: opacity 0.3s; }\n.nav:hover .menu { display: block; opacity: 1; }\n```", "Чому меню не з'являється плавно?\n\n```css\n.menu { display: none; opacity: 0; transition: opacity 0.3s; }\n.nav:hover .menu { display: block; opacity: 1; }\n```"),
        [
          L("0.3s is too fast", "0.3s — надто швидко"),
          L("`display` switches at once", "`display` перемикається миттєво"),
          L("`transition` must be on `:hover`", "`transition` має бути на `:hover`"),
          L("`opacity` can't be animated", "`opacity` не анімується"),
        ],
        "b",
        L("`display` switches at once, there's no starting state to animate from", "`display` перемикається миттєво, немає початкового стану для анімації"),
      ),
      q(
        "easing",
        L("Which timing function suits something that appears on the screen?", "Яка функція часу пасує тому, що з'являється на екрані?"),
        [
          L("`ease-out`", "`ease-out`"),
          L("`steps(4)`", "`steps(4)`"),
          L("`ease-in`", "`ease-in`"),
          L("`linear`", "`linear`"),
        ],
        "a",
      ),
      q(
        "percent",
        L("What is 100% in `transform: translateX(100%)`?", "Від чого 100% у `transform: translateX(100%)`?"),
        [
          L("The window's width", "Від ширини вікна"),
          L("The element's own width", "Від власної ширини елемента"),
          L("The font size", "Від розміру шрифту"),
          L("The parent's width", "Від ширини батька"),
        ],
        "b",
      ),
    ]),
  ],
};
