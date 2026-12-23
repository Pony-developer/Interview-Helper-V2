import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlPerformanceModule: ModuleDef = {
  slug: "html-performance",
  title: L("Fast loading", "Швидке завантаження"),
  slides: [
    lecture("critical-path", L("What slows a page down", "Що сповільнює сторінку")),
    htmlPractice({
      slug: "script-order",
      title: L("Practice: Scripts that don't block", "Практика: Скрипти, що не блокують"),
      starter: `<head>
  <title>Space Club</title>
  <script src="stats.js"></script>
  <script src="app.js"></script>
  <script src="library.js"></script>
</head>
`,
      solution: `<head>
  <title>Space Club</title>
  <script src="stats.js" async></script>
  <script src="library.js" defer></script>
  <script src="app.js" defer></script>
</head>
`,
      checks: [
        check("1", L("The library and the app run after the page is read", "Бібліотека й застосунок — після читання сторінки"), "head > script[src=\"library.js\"][defer]:not([async])", "head > script[src=\"app.js\"][defer]:not([async])"),
        check("2", L("The library is first", "Бібліотека — першою"), "script[src=\"library.js\"] >> script[src=\"app.js\"]"),
        check("3", L("The statistics are asynchronous", "Статистика асинхронна"), "head > script[src=\"stats.js\"][async]"),
      ],
    }),
    htmlPractice({
      slug: "resource-hints",
      title: L("Practice: Hints", "Практика: Підказки"),
      starter: `<head>
  <title>Cart — Space Club</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="print.css">
</head>
`,
      solution: `<head>
  <title>Cart — Space Club</title>
  <link rel="preconnect" href="https://cdn.spaceclub.ua">
  <link rel="preload" href="fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="print.css" media="print">
  <link rel="prefetch" href="/checkout">
</head>
`,
      checks: [
        check("1", L("A connection with the server beforehand", "Завчасне з'єднання із сервером"), "link[rel~=preconnect][href=\"https://cdn.spaceclub.ua\"]"),
        check("2", L("The font is preloaded: `as`, `crossorigin`", "Шрифт передзавантажено: `as`, `crossorigin`"), "link[rel=preload][href=\"fonts/inter.woff2\"][as=font][crossorigin]"),
        check("3", L("The next page is prepared", "Наступну сторінку підготовано"), "link[rel=prefetch][href=\"/checkout\"]"),
        check("4", L("The print styles don't hold up the drawing", "Стилі друку не затримують малювання"), "link[rel=stylesheet][href=\"print.css\"][media=print]"),
      ],
    }),
    htmlPractice({
      slug: "lcp-cls",
      title: L("Practice: The page jumps", "Практика: Сторінка стрибає"),
      starter: `<img src="hero.jpg" alt="A tent under the stars" loading="lazy">
<p>A very long article…</p>
<img src="avatar.jpg" alt="Olena Koval">
<iframe src="https://www.youtube-nocookie.com/embed/abc" title="A film about Mars"></iframe>
`,
      solution: `<img src="hero.jpg" alt="A tent under the stars" width="1200" height="600" fetchpriority="high">
<p>A very long article…</p>
<img src="avatar.jpg" alt="Olena Koval" width="64" height="64" loading="lazy">
<iframe src="https://www.youtube-nocookie.com/embed/abc" title="A film about Mars" width="560" height="315" loading="lazy"></iframe>
`,
      checks: [
        check("1", L("The main picture loads first", "Головна картинка завантажується першою"), "img[src=\"hero.jpg\"][fetchpriority=high]:not([loading=lazy])"),
        check("2", L("Both pictures have sizes", "Обидві картинки мають розміри"), "img[src=\"hero.jpg\"][width=\"1200\"][height=\"600\"]", "img[src=\"avatar.jpg\"][width=\"64\"][height=\"64\"]"),
        check("3", L("The frame has a size and is lazy", "Фрейм має розмір і «лінивий»"), "iframe[width=\"560\"][height=\"315\"][loading=lazy]"),
      ],
    }),
    quiz("performance-quiz", L("Quiz: Fast loading", "Квіз: Швидке завантаження"), [
      q(
        "1",
        L("What holds up the first drawing of a page?", "Що затримує перше малювання сторінки?"),
        [
          L("`<img>`", "`<img>`"),
          L("`<script defer>`", "`<script defer>`"),
          L("`<link rel=\"stylesheet\">` in the head", "`<link rel=\"stylesheet\">` у head"),
          L("`<script src>` in the head", "`<script src>` у head"),
        ],
        ["c", "d"],
      ),
      q(
        "2",
        L("What does CLS measure?", "Що міряє CLS?"),
        [
          L("The size of the CSS", "Розмір CSS"),
          L("The number of clicks", "Кількість кліків"),
          L("The loading time", "Час завантаження"),
          L("How much the page jumps", "Наскільки сторінка стрибає"),
        ],
        "d",
      ),
      q(
        "3",
        L("How does `defer` differ from `async`?", "Чим `defer` відрізняється від `async`?"),
        [
          L("Nothing", "Нічим"),
          L("It keeps the order", "Зберігає порядок"),
          L("It loads the file later", "Завантажує файл пізніше"),
          L("It's only for modules", "Лише для модулів"),
        ],
        "b",
        L("It waits for the whole page and keeps the order", "Чекає на всю сторінку й зберігає порядок"),
      ),
      q(
        "4",
        L("How does `preload` differ from `prefetch`?", "Чим `preload` відрізняється від `prefetch`?"),
        [
          L("`prefetch` is for the next page", "`prefetch` — для наступної"),
          L("They're the same", "Це те саме"),
          L("`preload` is only for pictures", "`preload` лише для картинок"),
          L("`prefetch` is faster", "`prefetch` швидший"),
        ],
        "a",
        L("`preload` is for this page, `prefetch` for the next one", "`preload` — для цієї сторінки, `prefetch` — для наступної"),
      ),
      q(
        "5",
        L("Which picture is usually the LCP?", "Яка картинка зазвичай дає LCP?"),
        [
          L("The icon of the tab", "Піктограма вкладки"),
          L("The large one on the first screen", "Велика на першому екрані"),
          L("Any lazy one", "Будь-яка «лінива»"),
          L("The last one in the footer", "Остання в підвалі"),
        ],
        "b",
      ),
    ]),
  ],
};
