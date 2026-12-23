import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const colorDeepModule: ModuleDef = {
  slug: "color-deep",
  title: L("Color in depth", "Колір глибше"),
  slides: [
    lecture("color-spaces", L("oklch, color-mix and relative colors", "oklch, color-mix і відносні кольори")),
    cssPractice({
      slug: "oklch-scale",
      title: L("Practice: A palette in oklch", "Практика: Палітра в oklch"),
      html: `<div class="s s1">50</div><div class="s s2">200</div><div class="s s3">500</div><div class="s s4">700</div><div class="s s5">900</div>
`,
      starter: `.s { padding: 12px; }
`,
      solution: `.s { padding: 12px; }
:root { --h: 250; }
.s1 { background: oklch(0.95 0.05 var(--h)); }
.s2 { background: oklch(0.85 0.1 var(--h)); }
.s3 { background: oklch(0.65 0.15 var(--h)); color: white; }
.s4 { background: oklch(0.45 0.12 var(--h)); color: white; }
.s5 { background: oklch(0.3 0.08 var(--h)); color: white; }
`,
      checks: [
        check("light", L("The light steps", "Світлі кроки"), ".s1 { background-color: oklch(0.95 0.05 250) }", ".s2 { background-color: oklch(0.85 0.1 250) }"),
        check("mid", L("The middle step", "Середній крок"), ".s3 { background-color: oklch(0.65 0.15 250) }"),
        check("dark", L("The dark steps", "Темні кроки"), ".s4 { background-color: oklch(0.45 0.12 250) }", ".s5 { background-color: oklch(0.3 0.08 250) }"),
        check("text", L("White text from 500 on, the default text on 50 and 200", "Білий текст від 500, звичайний на 50 і 200"), ".s3 { color: white }", ".s5 { color: white }", ".s1 { color: black }"),
      ],
    }),
    cssPractice({
      slug: "color-mix-states",
      title: L("Practice: States from one color", "Практика: Стани з одного кольору"),
      html: `<div class="theme" style="--brand: teal"><button class="btn">Teal</button> <span class="soft">Soft</span> <span class="outline">Outline</span></div>
<div class="theme" style="--brand: crimson"><button class="btn">Crimson</button> <span class="soft">Soft</span> <span class="outline">Outline</span></div>
`,
      starter: `.theme { margin-bottom: 16px; }
.btn { color: white; border: 0; padding: 8px 16px; }
.soft, .outline { padding: 6px 12px; }
`,
      solution: `.theme { margin-bottom: 16px; }
.btn { color: white; border: 0; padding: 8px 16px; background: var(--brand); }
.btn:hover { background: color-mix(in srgb, var(--brand), black 20%); }
.soft, .outline { padding: 6px 12px; }
.soft { background: color-mix(in srgb, var(--brand) 15%, white); color: var(--brand); }
.outline { border: 2px solid var(--brand); color: var(--brand); }
`,
      checks: [
        check("btn", L("The button is the brand color", "Кнопка кольору бренду"), ".theme:first-child .btn { background-color: teal }", ".theme:last-child .btn { background-color: crimson }"),
        check("hover", L("Hover: the brand mixed with 20% black", "Наведення: бренд із 20% чорного"), ".theme:first-child .btn:hover { background-color: color-mix(in srgb, teal, black 20%) }", ".theme:last-child .btn:hover { background-color: color-mix(in srgb, crimson, black 20%) }"),
        check("soft", L("`.soft`: 15% of the brand with white, the text is the brand", "`.soft`: 15% бренду з білим, текст кольору бренду"), ".theme:first-child .soft { background-color: color-mix(in srgb, teal 15%, white); color: teal }"),
        check("outline", L("`.outline`: a 2px solid border of the brand", "`.outline`: рамка 2px solid кольору бренду"), ".theme:last-child .outline { border-top-width: 2px; border-top-style: solid; border-top-color: crimson }"),
        check("mix", L("Built with `color-mix` and `var(--brand)`", "Зібрано через `color-mix` і `var(--brand)`"), "css /color-mix\\([^)]*var\\(\\s*--brand/", "css !/teal|crimson/"),
      ],
    }),
    cssPractice({
      slug: "relative-colors",
      title: L("Practice: Relative colors", "Практика: Відносні кольори"),
      html: `<div style="--accent: oklch(0.7 0.15 30)"><p class="glass">Glass</p><p class="text">Darker text</p></div>
`,
      solution: `.glass { background: oklch(from var(--accent) l c h / 20%); padding: 12px; }
.text { color: oklch(from var(--accent) 0.4 c h); }
`,
      checks: [
        check("glass", L("`.glass`: the accent at 20% opacity", "`.glass`: акцент із прозорістю 20%"), ".glass { background-color: oklch(0.7 0.15 30 / 0.2) }"),
        check("text", L("`.text`: lightness 0.4, the same chroma and hue", "`.text`: світлість 0.4, та сама насиченість і відтінок"), ".text { color: oklch(0.4 0.15 30) }"),
        check("from", L("Relative color syntax with `var(--accent)`", "Синтаксис відносного кольору з `var(--accent)`"), "css /from\\s+var\\(\\s*--accent\\s*\\)/"),
      ],
    }),
    quiz("color-deep-quiz", L("Quiz: Color in depth", "Квіз: Колір глибше"), [
      q(
        "why",
        L("Why is oklch better than hsl for a palette?", "Чим oklch кращий за hsl для палітри?"),
        [
          L("Its lightness is even", "Світлість рівномірна"),
          L("It's shorter", "Він коротший"),
          L("It has more names", "У нього більше назв"),
          L("It works without a screen", "Працює без екрана"),
        ],
        "a",
        L("Equal lightness numbers look equally light", "Однакова світлість у числах здається однаково світлою"),
      ),
      q(
        "l",
        L("Which part of `oklch(0.6 0.2 30)` is lightness?", "Яка частина `oklch(0.6 0.2 30)` — світлість?"),
        [
          L("None", "Жодна"),
          L("`0.2`", "`0.2`"),
          L("`30`", "`30`"),
          L("`0.6`", "`0.6`"),
        ],
        "d",
      ),
      q(
        "mix",
        L("What does `color-mix(in srgb, teal 25%, white)` give?", "Що дасть `color-mix(in srgb, teal 25%, white)`?"),
        [
          L("A pale teal", "Блідий бірюзовий"),
          L("White with 25% opacity", "Білий із прозорістю 25%"),
          L("A dark teal", "Темний бірюзовий"),
          L("An error", "Помилку"),
        ],
        "a",
        L("A pale teal: a quarter of teal, three quarters of white", "Блідий бірюзовий: чверть бірюзового, три чверті білого"),
      ),
      q(
        "from",
        L("What does `rgb(from red r g b / 50%)` do?", "Що робить `rgb(from red r g b / 50%)`?"),
        [
          L("Half of red and half of black", "Пів червоного й пів чорного"),
          L("Nothing", "Нічого"),
          L("Red at half opacity", "Червоний із половинною прозорістю"),
          L("Red that's 50% lighter", "Червоний на 50% світліший"),
        ],
        "c",
      ),
      q(
        "computed",
        L("A test compares `getComputedStyle(el).color` with `\"rgb(…)\"` and fails for an oklch color. Why?", "Тест порівнює `getComputedStyle(el).color` з `\"rgb(…)\"` і падає для кольору oklch. Чому?"),
        [
          L("`getComputedStyle` doesn't return colors", "`getComputedStyle` не повертає кольорів"),
          L("oklch doesn't work in tests", "oklch не працює в тестах"),
          L("The color is wrong", "Колір хибний"),
          L("The browser returns it as `oklch(...)`", "Браузер повертає його як `oklch(...)`"),
        ],
        "d",
        L("The browser returns such colors as `oklch(...)`, not `rgb`", "Браузер повертає такі кольори як `oklch(...)`, а не `rgb`"),
      ),
    ]),
  ],
};
