import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlImagesModule: ModuleDef = {
  slug: "html-images",
  title: L("Images", "Зображення"),
  slides: [
    lecture("images-basics", L("The img element and alt", "Елемент img і текст alt")),
    htmlPractice({
      slug: "alt-texts",
      title: L("Practice: Write the alt texts", "Практика: Напишіть alt"),
      starter: `<img src="IMG_2847.jpg">
<img src="wave.svg">
<a href="/"><img src="logo.svg"></a>
<img src="chart.png">
`,
      solution: `<img src="IMG_2847.jpg" alt="A tent on the shore of a lake">
<img src="wave.svg" alt="">
<a href="/"><img src="logo.svg" alt="Space Club, home page"></a>
<img src="chart.png" alt="Sales doubled in a year">
`,
      checks: [
        check("1", L("The photo says what's in it", "Фото каже, що на ньому"), "img[src=\"IMG_2847.jpg\"][alt*=tent i][alt*=lake i]"),
        check("2", L("No `Image of…` in the alt texts", "У текстах немає `Image of…`"), "img => [alt]:not([alt^=\"image\" i], [alt^=\"photo\" i], [alt^=\"picture\" i])"),
        check("3", L("The decoration has an empty `alt`", "Прикраса має порожній `alt`"), "img[src=\"wave.svg\"][alt=\"\"]"),
        check("4", L("The logo says where the link leads", "Логотип каже, куди веде посилання"), "a > img[alt*=home i]"),
        check("5", L("The chart says its point", "Графік каже свою суть"), "img[src=\"chart.png\"][alt*=sales i][alt*=doubled i]"),
      ],
    }),
    htmlPractice({
      slug: "figure-caption",
      title: L("Practice: A photo with a caption", "Практика: Фото з підписом"),
      starter: `<img src="curiosity.jpg">
<p>Curiosity, 2015. Photo: NASA</p>
`,
      solution: `<figure>
  <img src="curiosity.jpg" alt="A six-wheeled rover on red sand" width="1200" height="800">
  <figcaption>Curiosity, 2015. Photo: NASA</figcaption>
</figure>
`,
      checks: [
        check("1", L("The photo is in `<figure>`", "Фото в `<figure>`"), "figure img[src=\"curiosity.jpg\"]"),
        check("2", L("The caption is in `<figcaption>`", "Підпис у `<figcaption>`"), "figure > figcaption ~ /curiosity, 2015/i"),
        check("3", L("The `alt` mentions `rover`", "`alt` згадує `rover`"), "figure img[alt*=rover i]"),
        check("4", L("The size is 1200 by 800, without units", "Розмір 1200 на 800, без одиниць"), "img[width=\"1200\"][height=\"800\"]"),
      ],
    }),
    htmlPractice({
      slug: "lazy-images",
      title: L("Practice: Fast images", "Практика: Швидкі зображення"),
      starter: `<img src="hero.jpg" alt="Mountains at dawn">
<p>A long, long article…</p>
<img src="tent.jpg" alt="A tent in the snow">
<img src="fire.jpg" alt="A campfire">
`,
      solution: `<img src="hero.jpg" alt="Mountains at dawn" width="800" height="600" fetchpriority="high">
<p>A long, long article…</p>
<img src="tent.jpg" alt="A tent in the snow" width="800" height="600" loading="lazy">
<img src="fire.jpg" alt="A campfire" width="800" height="600" loading="lazy">
`,
      checks: [
        check("1", L("All three have `width` and `height`", "Усі три мають `width` і `height`"), "3 img[width=\"800\"][height=\"600\"]"),
        check("2", L("The first one has a high priority and isn't lazy", "Перша має високий пріоритет і не «лінива»"), "img[src=\"hero.jpg\"][fetchpriority=high]:not([loading=lazy])"),
        check("3", L("The others are lazy", "Інші «ліниві»"), "img[src=\"tent.jpg\"][loading=lazy]", "img[src=\"fire.jpg\"][loading=lazy]"),
      ],
    }),
    lecture("responsive-images-html", L("Responsive images and formats", "Адаптивні зображення та формати")),
    htmlPractice({
      slug: "srcset-sizes",
      title: L("Practice: A choice of sizes", "Практика: Вибір розмірів"),
      starter: `<img src="lake-1600.jpg" alt="A lake in the mountains">
`,
      solution: `<img
  src="lake-800.jpg"
  srcset="lake-400.jpg 400w, lake-800.jpg 800w, lake-1600.jpg 1600w"
  sizes="(min-width: 900px) 50vw, 100vw"
  alt="A lake in the mountains">
`,
      checks: [
        check("1", L("`srcset` has all three files with their widths", "`srcset` має всі три файли з ширинами"), "img[srcset*=\"lake-400.jpg 400w\"][srcset*=\"lake-800.jpg 800w\"][srcset*=\"lake-1600.jpg 1600w\"]"),
        check("2", L("`sizes`: `50vw` from 900px, otherwise `100vw`", "`sizes`: `50vw` від 900px, інакше `100vw`"), "img[sizes^=\"(\"][sizes*=\"900px) 50vw\"][sizes$=\"100vw\"]"),
        check("3", L("The fallback is `lake-800.jpg`, and `alt` is in place", "Запасний файл — `lake-800.jpg`, `alt` на місці"), "img[src=\"lake-800.jpg\"][alt]"),
      ],
    }),
    htmlPractice({
      slug: "picture-formats",
      title: L("Practice: Formats and crops", "Практика: Формати та кадрування"),
      solution: `<picture>
  <source media="(max-width: 600px)" srcset="tent-square.jpg">
  <source type="image/avif" srcset="tent.avif">
  <source type="image/webp" srcset="tent.webp">
  <img src="tent.jpg" alt="A tent in a forest">
</picture>
`,
      checks: [
        check("1", L("The square crop is first, for screens up to 600px", "Квадратне кадрування — першим, для екранів до 600px"), "picture > source:first-child[media*=\"max-width: 600px\"][srcset*=\"tent-square.jpg\"]"),
        check("2", L("AVIF is before WebP, both with `type`", "AVIF перед WebP, обидва з `type`"), "source[type=\"image/avif\"][srcset=\"tent.avif\"] >> source[type=\"image/webp\"][srcset=\"tent.webp\"]"),
        check("3", L("`<img>` with `alt` is last", "`<img>` з `alt` — останнім"), "picture > img:last-child[src=\"tent.jpg\"][alt]:not([alt=\"\"])"),
      ],
    }),
    htmlPractice({
      slug: "icon-text",
      title: L("Practice: Icons next to text", "Практика: Піктограми біля тексту"),
      starter: `<button><img src="cart.svg" alt="Cart icon"> Cart</button>
<button><img src="search.svg" alt=""></button>
<p><img src="olena.jpg" alt="olena.jpg"> Olena Koval</p>
`,
      solution: `<button><img src="cart.svg" alt=""> Cart</button>
<button><img src="search.svg" alt="Search"></button>
<p><img src="olena.jpg" alt=""> Olena Koval</p>
`,
      checks: [
        check("1", L("The cart icon is silent", "Піктограма кошика мовчить"), "button > img[src=\"cart.svg\"][alt=\"\"]"),
        check("2", L("The second button is called `Search`", "Друга кнопка зветься `Search`"), "name(button:has(img[src=\"search.svg\"])) ~ /^search$/i"),
        check("3", L("The photo is silent", "Фото мовчить"), "img[src=\"olena.jpg\"][alt=\"\"]"),
      ],
    }),
    quiz("images-quiz", L("Quiz: Images", "Квіз: Зображення"), [
      q(
        "1",
        L("What does `alt=\"\"` mean?", "Що означає `alt=\"\"`?"),
        [
          L("The text hasn't been written yet", "Текст ще не написали"),
          L("The same as no `alt`", "Те саме, що без `alt`"),
          L("The image won't load", "Зображення не завантажиться"),
          L("The image is decorative", "Зображення декоративне"),
        ],
        "d",
        L("The image is decorative, a screen reader skips it", "Зображення декоративне, екранний читач його пропускає"),
      ),
      q(
        "2",
        L("Why are `width` and `height` needed if CSS sets the size?", "Навіщо `width` і `height`, якщо розмір задає CSS?"),
        [
          L("For old browsers", "Для старих браузерів"),
          L("So that the page doesn't jump", "Щоб сторінка не стрибала"),
          L("Otherwise the picture isn't shown", "Інакше картинки не видно"),
          L("For printing", "Для друку"),
        ],
        "b",
        L("The browser knows the proportions in advance, and the page doesn't jump", "Браузер наперед знає пропорції, і сторінка не стрибає"),
      ),
      q(
        "3",
        L("Which picture must not be `loading=\"lazy\"`?", "Яка картинка не має бути `loading=\"lazy\"`?"),
        [
          L("One in the footer", "У підвалі"),
          L("The main one, seen right after opening", "Головна, яку видно одразу"),
          L("A map at the bottom of the page", "Карта внизу сторінки"),
          L("The tenth one in a gallery", "Десята в галереї"),
        ],
        "b",
      ),
      q(
        "4",
        L("What does `800w` mean in `srcset`?", "Що означає `800w` у `srcset`?"),
        [
          L("The picture will be 800px on the screen", "На екрані картинка буде 800px"),
          L("Show it on windows of 800px", "Показувати у вікнах 800px"),
          L("The file is 800 pixels wide", "Файл завширшки 800 пікселів"),
          L("The weight is 800 KB", "Вага 800 КБ"),
        ],
        "c",
      ),
      q(
        "5",
        L("What's obligatory in `<picture>`?", "Що обов'язкове в `<picture>`?"),
        [
          L("`media`", "`media`"),
          L("`<source>`", "`<source>`"),
          L("`<img>`", "`<img>`"),
          L("`<figcaption>`", "`<figcaption>`"),
        ],
        "c",
      ),
      q(
        "6",
        L("The best `alt` for a picture of a magnifying glass in a search button without text?", "Найкращий `alt` для лупи в кнопці пошуку без тексту?"),
        [
          L("`icon`", "`icon`"),
          L("`Magnifying glass`", "`Magnifying glass`"),
          L("`Search`", "`Search`"),
          L("An empty one", "Порожній"),
        ],
        "c",
      ),
      q(
        "7",
        L("Which format is best for a logo?", "Який формат найкращий для логотипа?"),
        [
          L("AVIF", "AVIF"),
          L("JPEG", "JPEG"),
          L("GIF", "GIF"),
          L("SVG", "SVG"),
        ],
        "d",
      ),
      q(
        "8",
        L("What's `<figcaption>`?", "Що таке `<figcaption>`?"),
        [
          L("A hint when the mouse is over", "Підказка під час наведення"),
          L("A caption that everyone sees", "Підпис, який бачать усі"),
          L("A title for search engines only", "Назва лише для пошуковиків"),
          L("A replacement for `alt`", "Заміна `alt`"),
        ],
        "b",
      ),
    ]),
  ],
};
