import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const a11yDeepModule: ModuleDef = {
  slug: "a11y-deep",
  title: L("Accessibility in depth", "Доступність глибше"),
  slides: [
    lecture("a11y-modes", L("Focus, contrast modes and motion", "Фокус, режими контрасту й рух")),
    cssPractice({
      slug: "focus-ring",
      title: L("Practice: A focus ring for every background", "Практика: Кільце фокуса для будь-якого тла"),
      html: `<div class="light"><button>Light</button> <a href="#">Link</a></div>
<div class="dark"><button>Dark</button> <a href="#">Link</a></div>
`,
      starter: `.light, .dark { padding: 24px; }
.dark { background: #222222; }
`,
      solution: `.light, .dark { padding: 24px; }
.dark { background: #222222; }
:focus-visible {
  outline: 2px solid transparent;
  box-shadow: 0 0 0 2px white, 0 0 0 4px #111111;
}
`,
      checks: [
        check("ring", L("A ring of two shadows: 2px white, then 4px `#111111`", "Кільце з двох тіней: 2px білого, далі 4px `#111111`"), ".dark button:focus-visible { box-shadow: ~rgb\\(255, 255, 255\\) 0px 0px 0px 2px, rgb\\(17, 17, 17\\) 0px 0px 0px 4px }", ".light a:focus-visible { box-shadow: ~rgb\\(255, 255, 255\\) 0px 0px 0px 2px, rgb\\(17, 17, 17\\) 0px 0px 0px 4px }"),
        check("forced", L("A transparent solid outline is there for high contrast", "Для високого контрасту є прозорий суцільний outline"), ".dark button:focus-visible { outline-style: solid; outline-color: transparent; outline-width: >=1px }"),
        check("rest", L("No ring without focus", "Без фокуса кільця немає"), ".light button { box-shadow: none }"),
      ],
    }),
    cssPractice({
      slug: "target-size",
      title: L("Practice: Big enough to click", "Практика: Досить великі, щоб натиснути"),
      html: `<div class="tools"><button class="i" aria-label="Bold">B</button><button class="i" aria-label="Italic">I</button><button class="i" aria-label="Underline">U</button></div>
`,
      starter: `.tools { display: flex; gap: 8px; padding: 40px; }
.i { width: 16px; height: 16px; padding: 0; border: 0; font-size: 12px; }
`,
      solution: `.tools { display: flex; gap: 8px; padding: 40px; }
.i { width: 16px; height: 16px; padding: 0; border: 0; font-size: 12px; position: relative; }
.i::after { content: ""; position: absolute; inset: -14px; }
`,
      checks: [
        check("icons", L("The icons stay 16px, 8px apart", "Іконки лишаються 16px, проміжок 8px"), "width(.i) = 16", "left(.i:nth-child(2)) - right(.i:nth-child(1)) = 8"),
        check("area", L("A pseudo-element enlarges each target to 44×44", "Псевдоелемент збільшує кожну ціль до 44×44"), ".i { position: relative }", ".i::after { position: absolute; top: -14px; left: -14px; right: -14px; bottom: -14px }"),
      ],
    }),
    cssPractice({
      slug: "forced-colors",
      title: L("Practice: Survive high contrast mode", "Практика: Переживіть режим високого контрасту"),
      html: `<span class="chip">Active</span> <span class="chip">Closed</span> <span class="toggle"></span>
`,
      starter: `.chip { background: lightgreen; padding: 4px 10px; border-radius: 999px; }
.toggle { display: inline-block; width: 40px; height: 20px; border-radius: 999px; box-shadow: inset 0 0 0 2px gray; }
`,
      solution: `.chip { background: lightgreen; padding: 4px 10px; border-radius: 999px; border: 1px solid transparent; }
.toggle { display: inline-block; width: 40px; height: 20px; border-radius: 999px; box-shadow: inset 0 0 0 2px gray; }
@media (forced-colors: active) {
  .chip { border-color: CanvasText; }
  .toggle { border: 2px solid ButtonText; }
}
`,
      checks: [
        check("border", L("The chips have a 1px transparent border in normal mode", "У звичайному режимі чипи мають прозору рамку 1px"), ".chip { border-top-width: 1px; border-top-style: solid; border-top-color: transparent }"),
        check("block", L("A `forced-colors: active` block exists", "Є блок `forced-colors: active`"), "css /@media\\s*\\(\\s*forced-colors:\\s*active\\s*\\)/"),
        check("system", L("Inside it, borders use system colors", "Усередині рамки мають системні кольори"), "css /forced-colors[\\s\\S]*(CanvasText|ButtonText|ButtonBorder)/"),
        check("toggle", L("The toggle gets a real border there", "Перемикач отримує там справжню рамку"), "css /forced-colors[\\s\\S]*\\.toggle\\s*\\{[^}]*border/"),
      ],
    }),
    quiz("a11y-deep-quiz", L("Quiz: Accessibility in depth", "Квіз: Доступність глибше"), [
      q(
        "ring",
        L("Why `outline-offset: 2px` on a focus ring?", "Навіщо `outline-offset: 2px` у кільця фокуса?"),
        [
          L("It separates the ring", "Відокремлює кільце"),
          L("It's required by HTML", "Цього вимагає HTML"),
          L("It makes the ring thinner", "Робить кільце тоншим"),
          L("It moves the element", "Зсуває елемент"),
        ],
        "a",
        L("It separates the ring from the element, so it's visible on any background", "Відокремлює кільце від елемента, тож його видно на будь-якому тлі"),
      ),
      q(
        "forced",
        L("What disappears in forced colors mode?", "Що зникає в режимі forced colors?"),
        [
          L("Text", "Текст"),
          L("Your background colors", "Ваші кольори тла"),
          L("Borders", "Рамки"),
          L("Box shadows", "Тіні"),
        ],
        ["b", "d"],
      ),
      q(
        "sys",
        L("Which one is a system color?", "Що з цього — системний колір?"),
        [
          L("`CanvasText`", "`CanvasText`"),
          L("`windowtext-2`", "`windowtext-2`"),
          L("`SystemBlue`", "`SystemBlue`"),
          L("`--text`", "`--text`"),
        ],
        "a",
      ),
      q(
        "target",
        L("The icon is 16px. How do you make the target 44px without changing the look?", "Іконка 16px. Як зробити ціль 44px, не змінюючи вигляду?"),
        [
          L("`transform: scale(3)`", "`transform: scale(3)`"),
          L("`zoom: 3`", "`zoom: 3`"),
          L("A larger pseudo-element", "Більший псевдоелемент"),
          L("`font-size: 44px`", "`font-size: 44px`"),
        ],
        "c",
        L("A transparent pseudo-element with negative `inset`", "Прозорий псевдоелемент із від'ємним `inset`"),
      ),
      q(
        "transparency",
        L("Which query asks for less glass and transparency?", "Який запит просить менше скла й прозорості?"),
        [
          L("`prefers-contrast: less`", "`prefers-contrast: less`"),
          L("`forced-colors`", "`forced-colors`"),
          L("`prefers-reduced-transparency`", "`prefers-reduced-transparency`"),
          L("`opacity: reduce`", "`opacity: reduce`"),
        ],
        "c",
      ),
    ]),
  ],
};
