import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlModernModule: ModuleDef = {
  slug: "html-modern",
  title: L("Modern HTML", "Сучасний HTML"),
  slides: [
    lecture("html-baseline", L("Baseline and progressive enhancement", "Baseline і поступове покращення")),
    lecture("html-new-features", L("What's new", "Що нового")),
    htmlPractice({
      slug: "dark-ready",
      title: L("Practice: Ready for the dark", "Практика: Готова до темряви"),
      starter: `<head>
  <title>Space Club</title>

</head>
`,
      solution: `<head>
  <title>Space Club</title>
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#111111" media="(prefers-color-scheme: dark)">
  <link rel="apple-touch-icon" href="icon-180.png">
</head>
`,
      checks: [
        check("1", L("Both color schemes", "Обидві колірні схеми"), "meta[name=color-scheme][content=\"light dark\"]"),
        check("2", L("The panel's color in the dark theme", "Колір панелі в темній темі"), "meta[name=theme-color][content=\"#111111\"][media*=\"prefers-color-scheme: dark\"]"),
        check("3", L("The panel's color in the light theme", "Колір панелі у світлій темі"), "meta[name=theme-color][content=\"#ffffff\" i]"),
        check("4", L("The icon for a home screen", "Піктограма для домашнього екрана"), "link[rel=apple-touch-icon][href=\"icon-180.png\"]"),
      ],
    }),
    htmlPractice({
      slug: "commands-dialog",
      title: L("Practice: Commands", "Практика: Команди"),
      starter: `<button type="button">Help</button>
`,
      solution: `<button type="button" commandfor="help" command="show-modal">Help</button>
<dialog id="help" closedby="any" aria-labelledby="help-title">
  <h2 id="help-title">Help</h2>
  <p>Press F1.</p>
  <button type="button" commandfor="help" command="close">Got it</button>
</dialog>
`,
      checks: [
        check("1", L("`Help` opens a modal window", "`Help` відкриває модальне вікно"), "button[commandfor=help][command=show-modal] ~ /^help$/i", "dialog#help:not([open])"),
        check("2", L("A click outside closes it", "Клік поза вікном його закриває"), "dialog[closedby=any]"),
        check("3", L("It's named by its heading", "Його називає заголовок"), "refs(dialog, aria-labelledby)"),
        check("4", L("`Got it` closes it with a command", "`Got it` закриває командою"), "dialog button[commandfor=help]:is([command=close], [command=request-close]) ~ /^got it$/i"),
      ],
    }),
    htmlPractice({
      slug: "speculation",
      title: L("Practice: Instant pages", "Практика: Миттєві сторінки"),
      starter: `<ul>
  <li><a href="/tents/nova">Nova</a></li>
  <li><a href="/tents/luna">Luna</a></li>
  <li><a href="/logout">Log out</a></li>
</ul>
`,
      solution: `<ul>
  <li><a href="/tents/nova">Nova</a></li>
  <li><a href="/tents/luna">Luna</a></li>
  <li><a href="/logout">Log out</a></li>
</ul>

<script type="speculationrules">
{
  "prerender": [
    { "where": { "href_matches": "/tents/*" }, "eagerness": "moderate" }
  ]
}
</script>
`,
      checks: [
        check("1", L("A script of the type `speculationrules` with correct JSON", "Скрипт типу `speculationrules` із правильним JSON"), "json(script[type=speculationrules], prerender=*)"),
        check("2", L("The addresses: `/tents/*`", "Адреси: `/tents/*`"), "json(script[type=speculationrules], prerender.0.where.href_matches=/tents/*)"),
        check("3", L("The eagerness is `moderate`", "Терплячість — `moderate`"), "json(script[type=speculationrules], prerender.0.eagerness=moderate)"),
      ],
    }),
    htmlPractice({
      slug: "fallback-popover",
      title: L("Practice: If it isn't supported", "Практика: Якщо не підтримується"),
      starter: `<button type="button">Menu</button>
<ul>
  <li><a href="/">Home</a></li>
</ul>
`,
      solution: `<style>
  [popover]:not(:popover-open) { display: none; }
</style>
<button type="button" popovertarget="menu">Menu</button>
<ul id="menu" popover>
  <li><a href="/">Home</a></li>
</ul>
<noscript>
  <p><a href="/map">Site map</a></p>
</noscript>
`,
      checks: [
        check("1", L("The menu is a popover with a button", "Меню — popover із кнопкою"), "ul[popover][id] > li > a", "refs(button[popovertarget], popovertarget)"),
        check("2", L("A rule hides it while it's closed", "Правило ховає його, поки закрите"), "style ~ /\\[popover\\]:not\\(:popover-open\\)\\s*\\{\\s*display:\\s*none/"),
        check("3", L("A way for those without scripts", "Шлях для тих, у кого немає скриптів"), "noscript ~ /site map/i", "source /<noscript>[^]*href=\"\\/map\"[^]*<\\/noscript>/"),
      ],
    }),
    quiz("modern-quiz", L("Quiz: Modern HTML", "Квіз: Сучасний HTML"), [
      q(
        "1",
        L("What does *Baseline: widely available* mean?", "Що означає *Baseline: widely available*?"),
        [
          L("It's in Chrome", "Це є в Chrome"),
          L("It's in the standard but not in browsers", "Це є у стандарті, але не в браузерах"),
          L("Everyone can use the internet", "Інтернет доступний усім"),
          L("Browsers have had it for 2.5 years", "Браузери мають це 2,5 року"),
        ],
        "d",
        L("All the main browsers have had it for at least 2.5 years", "Усі головні браузери мають це щонайменше 2,5 року"),
      ),
      q(
        "2",
        L("What will an old browser do with `<search>`?", "Що зробить старий браузер із `<search>`?"),
        [
          L("Show its content", "Покаже його вміст"),
          L("Show an error", "Покаже помилку"),
          L("Open Google", "Відкриє Google"),
          L("Hide it", "Сховає"),
        ],
        "a",
        L("Show the content as an ordinary element", "Покаже вміст як звичайний елемент"),
      ),
      q(
        "3",
        L("What's the danger of `popover` in an old browser?", "Чим небезпечний `popover` у старому браузері?"),
        [
          L("The button will vanish", "Кнопка зникне"),
          L("The content will always be visible", "Вміст буде видно завжди"),
          L("Nothing", "Нічим"),
          L("The page won't open", "Сторінка не відкриється"),
        ],
        "b",
      ),
      q(
        "4",
        L("What does `closedby=\"any\"` do?", "Що робить `closedby=\"any\"`?"),
        [
          L("Lets another site close it", "Дозволяє закрити іншому сайту"),
          L("Closes the window after a minute", "Закриває вікно за хвилину"),
          L("Lets a click outside close the `<dialog>`", "Дозволяє закрити `<dialog>` кліком поза ним"),
          L("Forbids closing", "Забороняє закривати"),
        ],
        "c",
      ),
      q(
        "5",
        L("Who develops the HTML standard?", "Хто розвиває стандарт HTML?"),
        [
          L("Microsoft", "Microsoft"),
          L("WHATWG", "WHATWG"),
          L("ISO", "ISO"),
          L("Google", "Google"),
        ],
        "b",
      ),
      q(
        "6",
        L("Which version of HTML is current?", "Яка версія HTML поточна?"),
        [
          L("XHTML 2", "XHTML 2"),
          L("HTML 5.2", "HTML 5.2"),
          L("HTML 6", "HTML 6"),
          L("None", "Жодна"),
        ],
        "d",
        L("There are no versions: it's a living standard", "Версій немає: це living standard"),
      ),
    ]),
  ],
};
