import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const customPropertiesModule: ModuleDef = {
  slug: "custom-properties",
  title: L("Variables and themes", "Змінні та теми"),
  slides: [
    lecture("css-variables", L("Custom properties", "Власні властивості")),
    lecture("theming", L("Dark theme and design tokens", "Темна тема й дизайн-токени")),
    cssPractice({
      slug: "theme-tokens",
      title: L("Practice: Move values into variables", "Практика: Перенесіть значення у змінні"),
      html: `<h1>Shop</h1>
<div class="card"><p>Blue mug</p><button>Buy</button></div>
`,
      starter: `h1 { color: rebeccapurple; }
.card { border: 2px solid rebeccapurple; border-radius: 10px; padding: 24px; }
button { background: rebeccapurple; color: white; border: 0; border-radius: 10px; padding: 12px; }
`,
      solution: `:root {
  --brand: rebeccapurple;
  --space: 12px;
  --radius: 10px;
}
h1 { color: var(--brand); }
.card { border: 2px solid var(--brand); border-radius: var(--radius); padding: calc(var(--space) * 2); }
button { background: var(--brand); color: white; border: 0; border-radius: var(--radius); padding: var(--space); }
`,
      checks: [
        check("vars", L("The three variables are on `:root`", "Три змінні на `:root`"), "html { --brand: rebeccapurple; --space: 12px; --radius: 10px }"),
        check("look", L("The page looks the same", "Сторінка має той самий вигляд"), "h1 { color: rebeccapurple }", ".card { border-top-color: rebeccapurple; padding-top: 24px; border-top-left-radius: 10px }", "button { background-color: rebeccapurple; padding-top: 12px; border-top-left-radius: 10px }"),
        check("used", L("All three are used with `var()`", "Усі три використано через `var()`"), "css /var\\(\\s*--brand/", "css /var\\(\\s*--space/", "css /var\\(\\s*--radius/"),
        check("calc", L("The card's padding is calculated: `--space` × 2", "padding картки обчислено: `--space` × 2"), "css /calc\\([^)]*var\\(\\s*--space/"),
        check("once", L("`rebeccapurple` and `10px` are written only once", "`rebeccapurple` і `10px` написано лише раз"), "css !/rebeccapurple[\\s\\S]*rebeccapurple/", "css !/10px[\\s\\S]*10px/"),
      ],
    }),
    cssPractice({
      slug: "dark-theme",
      title: L("Practice: A dark theme", "Практика: Темна тема"),
      html: `<div class="card"><h2>Good evening</h2><p>The theme follows your system.</p><a href="#">Settings</a></div>
`,
      solution: `:root {
  color-scheme: light dark;
  --bg: white;
  --card: whitesmoke;
  --text: black;
  --link: mediumblue;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #111111;
    --card: #222222;
    --text: #eeeeee;
    --link: skyblue;
  }
}
body { background: var(--bg); color: var(--text); }
.card { background: var(--card); padding: 24px; }
a { color: var(--link); }
`,
      checks: [
        check("light", L("Light: `white` page, `whitesmoke` card, `black` text, `mediumblue` link", "Світла: сторінка `white`, картка `whitesmoke`, текст `black`, посилання `mediumblue`"), "body { background-color: white; color: black }", ".card { background-color: whitesmoke }", "a { color: mediumblue }"),
        check("dark", L("Dark: `#111111` page, `#222222` card, `#eeeeee` text, `skyblue` link", "Темна: сторінка `#111111`, картка `#222222`, текст `#eeeeee`, посилання `skyblue`"), "@dark body { background-color: #111111; color: #eeeeee }", "@dark .card { background-color: #222222 }", "@dark a { color: skyblue }"),
        check("text", L("The heading's color follows too", "Колір заголовка теж змінюється"), "@dark h2 { color: #eeeeee }"),
        check("scheme", L("The page declares `color-scheme: light dark`", "Сторінка оголошує `color-scheme: light dark`"), "html { color-scheme: light dark }"),
        check("vars", L("The themes are made with variables", "Теми зроблено на змінних"), "css /prefers-color-scheme/", "css /var\\(--/"),
      ],
    }),
    cssPractice({
      slug: "component-variants",
      title: L("Practice: Variants through variables", "Практика: Варіанти через змінні"),
      html: `<div class="alert"><b>Note</b> Just so you know.</div>
<div class="alert success"><b>Done</b> Saved.</div>
<div class="alert warning"><b>Careful</b> Low on space.</div>
<div class="alert error"><b>Oops</b> Something broke.</div>
`,
      starter: `.alert { padding: 16px; margin-bottom: 12px; }
`,
      solution: `.alert {
  padding: 16px; margin-bottom: 12px;
  border-left: 4px solid var(--tone, gray);
  background: color-mix(in srgb, var(--tone, gray) 15%, white);
}
.alert b { color: var(--tone, gray); }
.success { --tone: seagreen; }
.warning { --tone: darkorange; }
.error { --tone: crimson; }
`,
      checks: [
        check("default", L("Without a variant: `gray` (a spare value in `var()`)", "Без варіанта: `gray` (запасне значення у `var()`)"), ".alert:first-child { border-left-color: gray; border-left-width: 4px; border-left-style: solid }", "css /var\\(\\s*--tone\\s*,/"),
        check("tones", L("`seagreen`, `darkorange`, `crimson` borders", "Рамки `seagreen`, `darkorange`, `crimson`"), ".success { border-left-color: seagreen }", ".warning { border-left-color: darkorange }", ".error { border-left-color: crimson }"),
        check("heading", L("Headings have the same colors", "Заголовки тих самих кольорів"), ".success b { color: seagreen }", ".error b { color: crimson }"),
        check("bg", L("Every background is a pale tint, not white and not solid", "Кожне тло — блідий відтінок, не біле й не суцільне"), ".success { background-color: !rgba(0, 0, 0, 0) }", ".success { background-color: !seagreen }", ".error { background-color: !white }"),
        check("only", L("Variants set only `--tone`", "Варіанти задають лише `--tone`"), "css /\\.success\\s*\\{\\s*--tone:[^;}]*;?\\s*\\}/", "css /\\.error\\s*\\{\\s*--tone:[^;}]*;?\\s*\\}/"),
      ],
    }),
    cssPractice({
      slug: "progress-ring",
      title: L("Practice: A progress ring", "Практика: Кільце поступу"),
      html: `<div class="ring" style="--p: 75"><span>75%</span></div>
<div class="ring" style="--p: 30"><span>30%</span></div>
`,
      starter: `body { display: flex; gap: 24px; }
`,
      solution: `body { display: flex; gap: 24px; }
.ring {
  width: 120px;
  aspect-ratio: 1;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: conic-gradient(seagreen calc(var(--p) * 1%), lightgray 0);
}
.ring span {
  width: 90px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: white;
  display: grid;
  place-items: center;
}
`,
      checks: [
        check("circle", L("The ring is a 120px circle", "Кільце — коло 120px"), "width(.ring) = 120", "height(.ring) = 120", ".ring { border-top-left-radius: ~50%|[6-9]\\dpx|\\d{3,}px }"),
        check("value", L("75% and 30% are filled with `seagreen`, the rest is `lightgray`", "75% і 30% залито `seagreen`, решта `lightgray`"), ".ring:nth-child(1) { background-image: ~conic-gradient\\(.*rgb\\(46, 139, 87\\).*75%.*rgb\\(211, 211, 211\\) }", ".ring:nth-child(2) { background-image: ~conic-gradient\\(.*rgb\\(46, 139, 87\\).*30%.*rgb\\(211, 211, 211\\) }"),
        check("hole", L("The middle: a 90px white circle with the text in its center", "Середина: біле коло 90px із текстом по центру"), "width(.ring span) = 90", "height(.ring span) = 90", "cx(.ring span) = cx(.ring)", "cy(.ring span) = cy(.ring)", ".ring span { background-color: white }"),
        check("var", L("The value comes from `--p`", "Значення береться з `--p`"), "css /var\\(\\s*--p\\s*\\)/"),
      ],
    }),
    quiz("variables-quiz", L("Quiz: Variables and themes", "Квіз: Змінні та теми"), [
      q(
        "sass",
        L("How are custom properties different from Sass variables?", "Чим власні властивості відрізняються від змінних Sass?"),
        [
          L("They're faster to write", "Їх швидше писати"),
          L("They need a build step", "Потребують збирання"),
          L("They live in the browser", "Працюють у браузері"),
          L("They can't hold colors", "Не можуть містити кольори"),
        ],
        "c",
        L("They work in the browser and can change on the fly", "Працюють у браузері й можуть змінюватися на льоту"),
      ),
      q(
        "unit",
        L("How do you get 20px?\n\n```css\n:root { --n: 20; }\n```", "Як отримати 20px?\n\n```css\n:root { --n: 20; }\n```"),
        [
          L("`calc(var(--n) * 1px)`", "`calc(var(--n) * 1px)`"),
          L("`var(--n) px`", "`var(--n) px`"),
          L("`var(--n)px`", "`var(--n)px`"),
          L("`var(--n + px)`", "`var(--n + px)`"),
        ],
        "a",
      ),
      q(
        "fallback",
        L("What color is the text if `--c` isn't set?\n\n```css\np { color: var(--c, teal); }\n```", "Якого кольору текст, якщо `--c` не задано?\n\n```css\np { color: var(--c, teal); }\n```"),
        [
          L("Black", "Чорного"),
          L("Transparent", "Прозорий"),
          L("`teal`", "`teal`"),
          L("The rule is skipped, so inherited", "Правило пропущено, тож успадкований"),
        ],
        "c",
      ),
      q(
        "scope",
        L("What color is the paragraph inside `.box`?\n\n```css\n:root { --c: red; }\n.box { --c: blue; }\np { color: var(--c); }\n```", "Якого кольору абзац усередині `.box`?\n\n```css\n:root { --c: red; }\n.box { --c: blue; }\np { color: var(--c); }\n```"),
        [
          L("Purple", "Фіолетового"),
          L("Red", "Червоного"),
          L("Black", "Чорного"),
          L("Blue", "Синього"),
        ],
        "d",
      ),
      q(
        "media",
        L("Will it work?\n\n```css\n:root { --bp: 600px; }\n@media (min-width: var(--bp)) { p { color: red; } }\n```", "Чи спрацює?\n\n```css\n:root { --bp: 600px; }\n@media (min-width: var(--bp)) { p { color: red; } }\n```"),
        [
          L("Only for `:root`", "Лише для `:root`"),
          L("Yes", "Так"),
          L("Only in Chrome", "Лише в Chrome"),
          L("No", "Ні"),
        ],
        "d",
      ),
      q(
        "property",
        L("Why register a variable with `@property`?", "Навіщо реєструвати змінну через `@property`?"),
        [
          L("So that it's visible on the whole page", "Щоб її було видно на всій сторінці"),
          L("So that it can't be changed", "Щоб її не можна було змінити"),
          L("So that the browser can animate it", "Щоб браузер міг її анімувати"),
          L("So that JavaScript can read it", "Щоб її міг прочитати JavaScript"),
        ],
        "c",
      ),
      q(
        "scheme",
        L("What does `color-scheme: dark` change by itself?", "Що змінює сама лише `color-scheme: dark`?"),
        [
          L("All your colors", "Усі ваші кольори"),
          L("Only images", "Лише зображення"),
          L("Scrollbars and form fields", "Прокрутку й поля форм"),
          L("Nothing without JavaScript", "Нічого без JavaScript"),
        ],
        "c",
        L("Scrollbars, form fields and default colors", "Смуги прокрутки, поля форм і типові кольори"),
      ),
    ]),
  ],
};
