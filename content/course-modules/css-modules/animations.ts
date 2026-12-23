import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const animationsModule: ModuleDef = {
  slug: "animations",
  title: L("Animations", "Анімації"),
  slides: [
    lecture("keyframes", L("Keyframes", "Ключові кадри")),
    lecture("animation-performance", L("Smooth animations and scroll", "Плавність і прокрутка")),
    cssPractice({
      slug: "css-spinner",
      title: L("Practice: A spinner", "Практика: Спінер"),
      html: `<div class="spinner" role="status" aria-label="Loading"></div>
`,
      solution: `.spinner {
  width: 48px;
  height: 48px;
  border: 6px solid lightgray;
  border-top-color: teal;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
`,
      checks: [
        check("ring", L("A circle with a 6px border: `lightgray`, the top is `teal`", "Коло з рамкою 6px: `lightgray`, верх `teal`"), ".spinner { border-top-width: 6px; border-top-color: teal; border-right-color: lightgray; border-bottom-color: lightgray; border-top-left-radius: ~50%|[2-9]\\d }", ".spinner { width: 48px; height: 48px }"),
        check("spin", L("Spins forever, evenly, one turn per second", "Крутиться нескінченно, рівномірно, оберт за секунду"), ".spinner { animation-duration: 1s; animation-iteration-count: infinite; animation-timing-function: linear; animation-name: !none }"),
        check("frames", L("The keyframes turn it by 360° (or `1turn`)", "Кадри повертають на 360° (або `1turn`)"), "css /@keyframes[\\s\\S]*(360deg|1turn)/"),
      ],
    }),
    cssPractice({
      slug: "skeleton-loading",
      title: L("Practice: A skeleton", "Практика: Скелетон"),
      html: `<div class="card">
  <div class="sk avatar"></div>
  <div class="sk line"></div>
  <div class="sk line short"></div>
</div>
`,
      starter: `.card { width: 300px; padding: 16px; }
.sk { height: 16px; margin-bottom: 12px; border-radius: 8px; }
.avatar { width: 64px; height: 64px; border-radius: 50%; }
.short { width: 60%; }
`,
      solution: `.card { width: 300px; padding: 16px; }
.sk {
  height: 16px; margin-bottom: 12px; border-radius: 8px;
  background: linear-gradient(90deg, #e0e0e0 25%, #f5f5f5 50%, #e0e0e0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s linear infinite;
}
.avatar { width: 64px; height: 64px; border-radius: 50%; }
.short { width: 60%; }
@keyframes shimmer {
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
}
@media (prefers-reduced-motion: reduce) {
  .sk { animation: none; }
}
`,
      checks: [
        check("gradient", L("The blocks have a gradient twice as wide as the block", "Блоки мають градієнт, удвічі ширший за блок"), ".sk { background-image: ~linear-gradient; background-size: ~^200% }"),
        check("move", L("`background-position` is animated forever", "`background-position` анімується нескінченно"), ".sk { animation-iteration-count: infinite; animation-duration: >=0.5s; animation-name: !none }", "css /@keyframes[\\s\\S]*background-position/"),
        check("calm", L("With \"reduce motion\" there's no animation", "З «зменшити рух» анімації немає"), "@reduce .sk { animation-name: none }"),
      ],
    }),
    cssPractice({
      slug: "stagger-list",
      title: L("Practice: One after another", "Практика: Один за одним"),
      html: `<ul>
  <li style="--i: 0">Install</li>
  <li style="--i: 1">Sign in</li>
  <li style="--i: 2">Invite friends</li>
  <li style="--i: 3">Play</li>
</ul>
`,
      starter: `li { background: lavender; padding: 12px; margin-bottom: 8px; list-style: none; }
`,
      solution: `li {
  background: lavender; padding: 12px; margin-bottom: 8px; list-style: none;
  animation: appear 400ms ease-out both;
  animation-delay: calc(var(--i) * 100ms);
}
@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
}
@media (prefers-reduced-motion: reduce) {
  li { animation: none; }
}
`,
      checks: [
        check("anim", L("Items are animated for 400ms", "Пункти анімуються 400ms"), "li { animation-duration: 0.4s; animation-name: !none }"),
        check("delays", L("The delays are 0, 100, 200 and 300ms", "Затримки 0, 100, 200 і 300ms"), "li:nth-child(1) { animation-delay: 0s }", "li:nth-child(2) { animation-delay: 0.1s }", "li:nth-child(3) { animation-delay: 0.2s }", "li:nth-child(4) { animation-delay: 0.3s }"),
        check("fill", L("Before its turn an item shows the first frame (`fill-mode`)", "До своєї черги пункт показує перший кадр (`fill-mode`)"), "li { animation-fill-mode: ~backwards|both }"),
        check("frames", L("The first frame is transparent and 20px lower", "Перший кадр прозорий і на 20px нижче"), "css /@keyframes[\\s\\S]*opacity:\\s*0/", "css /20px/"),
        check("calm", L("With \"reduce motion\" there's no animation", "З «зменшити рух» анімації немає"), "@reduce li { animation-name: none }"),
      ],
    }),
    cssPractice({
      slug: "typing-dots",
      title: L("Practice: Typing dots", "Практика: Крапки «друкує…»"),
      html: `<div class="typing"><span></span><span></span><span></span></div>
`,
      starter: `.typing { display: inline-flex; gap: 6px; background: whitesmoke; padding: 20px; border-radius: 20px; }
`,
      solution: `.typing { display: inline-flex; gap: 6px; background: whitesmoke; padding: 20px; border-radius: 20px; }
.typing span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: gray;
  animation: jump 1s ease-in-out infinite;
}
.typing span:nth-child(2) { animation-delay: 0.15s; }
.typing span:nth-child(3) { animation-delay: 0.3s; }
@keyframes jump {
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-8px); }
}
`,
      checks: [
        check("dots", L("Three round `gray` dots, 10px each", "Три круглі крапки `gray` по 10px"), ".typing span { width: 10px; height: 10px; background-color: gray; border-top-left-radius: ~50%|[5-9]px|\\d\\dpx }"),
        check("loop", L("An endless one-second animation", "Нескінченна анімація на одну секунду"), ".typing span { animation-iteration-count: infinite; animation-duration: 1s }"),
        check("delays", L("The second dot is 0.15s late, the third 0.3s", "Друга крапка запізнюється на 0.15s, третя на 0.3s"), ".typing span:nth-child(2) { animation-delay: 0.15s }", ".typing span:nth-child(3) { animation-delay: 0.3s }"),
        check("jump", L("They jump by 8px with `transform` or `translate`", "Підстрибують на 8px через `transform` або `translate`"), "css /@keyframes[\\s\\S]*(translate)[^;]*-8px/"),
      ],
    }),
    quiz("animations-quiz", L("Quiz: Animations", "Квіз: Анімації"), [
      q(
        "nothing",
        L("Why isn't it moving?\n\n```css\n.x { animation-name: spin; animation-iteration-count: infinite; }\n```", "Чому нічого не рухається?\n\n```css\n.x { animation-name: spin; animation-iteration-count: infinite; }\n```"),
        [
          L("The name needs quotes", "Назві потрібні лапки"),
          L("The duration is 0s by default", "Тривалість типово 0s"),
          L("`infinite` isn't allowed", "`infinite` не дозволено"),
          L("There's no `animation-delay`", "Немає `animation-delay`"),
        ],
        "b",
      ),
      q(
        "fill",
        L("What does `animation-fill-mode: forwards` do?", "Що робить `animation-fill-mode: forwards`?"),
        [
          L("Repeats it", "Повторює її"),
          L("Keeps the last frame after the end", "Лишає останній кадр після кінця"),
          L("Starts it immediately", "Запускає її одразу"),
          L("Plays the animation forwards only", "Програє анімацію лише вперед"),
        ],
        "b",
      ),
      q(
        "negative",
        L("What does `animation-delay: -1s` do for a 2s animation?", "Що робить `animation-delay: -1s` для анімації на 2s?"),
        [
          L("Delays it by 1s", "Затримує на 1s"),
          L("Starts it halfway", "Починає з середини"),
          L("It's an error", "Це помилка"),
          L("Plays it backwards", "Програє її назад"),
        ],
        "b",
        L("Starts it at once, from the middle", "Починає одразу, з середини"),
      ),
      q(
        "vs",
        L("When do you need an animation rather than a transition?", "Коли потрібна анімація, а не перехід?"),
        [
          L("It must be smooth", "Має бути плавною"),
          L("It must repeat", "Має повторюватися"),
          L("The color must change on hover", "Колір має змінитися під час наведення"),
          L("It must start by itself", "Має початися сама"),
        ],
        ["b", "d"],
      ),
      q(
        "composite",
        L("Which one animates without layout and paint?", "Що анімується без layout і paint?"),
        [
          L("`width`", "`width`"),
          L("`left`", "`left`"),
          L("`margin-left`", "`margin-left`"),
          L("`transform: translateX()`", "`transform: translateX()`"),
        ],
        "d",
      ),
      q(
        "reduce",
        L("What is `prefers-reduced-motion` for?", "Для чого `prefers-reduced-motion`?"),
        [
          L("For slow computers", "Для слабких комп'ютерів"),
          L("For old browsers", "Для старих браузерів"),
          L("For motion sickness", "Для тих, кому від руху зле"),
          L("For saving battery", "Для економії заряду"),
        ],
        "c",
        L("For people who feel unwell because of movement", "Для людей, яким від руху зле"),
      ),
      q(
        "steps",
        L("Which function gives frame-by-frame movement, like a sprite?", "Яка функція дає покадровий рух, як у спрайта?"),
        [
          L("`linear`", "`linear`"),
          L("`cubic-bezier()`", "`cubic-bezier()`"),
          L("`steps()`", "`steps()`"),
          L("`ease`", "`ease`"),
        ],
        "c",
      ),
    ]),
  ],
};
