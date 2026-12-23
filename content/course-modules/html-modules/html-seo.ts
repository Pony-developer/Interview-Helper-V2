import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlSeoModule: ModuleDef = {
  slug: "html-seo",
  title: L("Search engines and social networks", "Пошук і соцмережі"),
  slides: [
    lecture("seo-head", L("What a search engine needs", "Що потрібно пошуковику")),
    htmlPractice({
      slug: "seo-head-practice",
      title: L("Practice: The head of a catalog", "Практика: Head каталогу"),
      starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Space Club</title>
    <meta name="keywords" content="tents, tent, buy a tent, cheap tents">
  </head>
  <body>
    <h1>Tents for two</h1>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Tents for two — Space Club</title>
    <meta name="description" content="12 light tents for two people: from 900 grams, with delivery in a day.">
    <link rel="canonical" href="https://spaceclub.ua/tents">
  </head>
  <body>
    <h1>Tents for two</h1>
  </body>
</html>
`,
      checks: [
        check("1", L("The title: about tents, then the site, up to 60 characters", "Назва: про намети, тоді сайт, до 60 символів"), "title ~ /tent.*[—–|-]\\s*space club$/i", "title ~ /^.{10,60}$/"),
        check("2", L("A description of 50–160 characters mentions tents", "Опис на 50–160 символів згадує намети"), "meta[name=description][content*=tent i]", "source /name=\"description\"\\s+content=\"[^\"]{50,160}\"/i"),
        check("3", L("The canonical address", "Канонічна адреса"), "head > link[rel=canonical][href=\"https://spaceclub.ua/tents\"]"),
        check("4", L("No `keywords` tag", "Немає `keywords`"), "! meta[name=keywords]", "title"),
      ],
    }),
    htmlPractice({
      slug: "hreflang-robots",
      title: L("Practice: Languages and a closed page", "Практика: Мови й закрита сторінка"),
      starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Thank you! — Space Club</title>
  </head>
  <body>
    <h1>Thank you!</h1>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Thank you! — Space Club</title>
    <meta name="robots" content="noindex">
    <link rel="alternate" hreflang="uk" href="https://spaceclub.ua/uk/thanks">
    <link rel="alternate" hreflang="en" href="https://spaceclub.ua/en/thanks">
    <link rel="alternate" hreflang="x-default" href="https://spaceclub.ua/en/thanks">
  </head>
  <body>
    <h1>Thank you!</h1>
  </body>
</html>
`,
      checks: [
        check("1", L("The Ukrainian and English versions", "Українська й англійська версії"), "link[rel=alternate][hreflang=uk][href=\"https://spaceclub.ua/uk/thanks\"]", "link[rel=alternate][hreflang=en][href=\"https://spaceclub.ua/en/thanks\"]"),
        check("2", L("The default version", "Типова версія"), "link[rel=alternate][hreflang=x-default][href=\"https://spaceclub.ua/en/thanks\"]"),
        check("3", L("The page is closed from search", "Сторінку закрито від пошуку"), "head > meta[name=robots][content*=noindex]"),
      ],
    }),
    lecture("social-structured", L("Cards and structured data", "Картки та структуровані дані")),
    htmlPractice({
      slug: "og-card",
      title: L("Practice: A card for a link", "Практика: Картка посилання"),
      starter: `<head>
  <title>Tents for two — Space Club</title>

</head>
`,
      solution: `<head>
  <title>Tents for two — Space Club</title>
  <meta property="og:title" content="Tents for two">
  <meta property="og:description" content="12 models from 900 grams">
  <meta property="og:image" content="https://spaceclub.ua/og/tents.jpg">
  <meta property="og:url" content="https://spaceclub.ua/tents">
  <meta property="og:type" content="website">
  <meta name="twitter:card" content="summary_large_image">
</head>
`,
      checks: [
        check("1", L("The title and the description", "Назва й опис"), "meta[property=\"og:title\"][content=\"Tents for two\"]", "meta[property=\"og:description\"][content=\"12 models from 900 grams\"]"),
        check("2", L("The picture has an absolute address", "У картинки абсолютна адреса"), "meta[property=\"og:image\"][content=\"https://spaceclub.ua/og/tents.jpg\"]"),
        check("3", L("The address and the type", "Адреса й тип"), "meta[property=\"og:url\"][content=\"https://spaceclub.ua/tents\"]", "meta[property=\"og:type\"][content=website]"),
        check("4", L("A large picture on X", "Велика картинка в X"), "meta[name=\"twitter:card\"][content=summary_large_image]"),
      ],
    }),
    htmlPractice({
      slug: "json-ld-article",
      title: L("Practice: Facts about an article", "Практика: Факти про статтю"),
      starter: `<article>
  <h1>How we flew to Mars</h1>
  <p>Olena Koval, <time datetime="2026-05-12">May 12</time></p>
</article>
`,
      solution: `<article>
  <h1>How we flew to Mars</h1>
  <p>Olena Koval, <time datetime="2026-05-12">May 12</time></p>
</article>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "How we flew to Mars",
  "datePublished": "2026-05-12",
  "author": {
    "@type": "Person",
    "name": "Olena Koval"
  }
}
</script>
`,
      checks: [
        check("1", L("A JSON-LD script with the context of schema.org", "Скрипт JSON-LD з контекстом schema.org"), "json(script[type=\"application/ld+json\"], @context=https://schema.org)"),
        check("2", L("The type, the headline and the date", "Тип, заголовок і дата"), "json(script[type=\"application/ld+json\"], @type=Article)", "json(script[type=\"application/ld+json\"], headline=How we flew to Mars)", "json(script[type=\"application/ld+json\"], datePublished=2026-05-12)"),
        check("3", L("The author is a person with a name", "Автор — людина з іменем"), "json(script[type=\"application/ld+json\"], author.@type=Person)", "json(script[type=\"application/ld+json\"], author.name=Olena Koval)"),
      ],
    }),
    htmlPractice({
      slug: "breadcrumbs-json",
      title: L("Practice: Breadcrumbs", "Практика: Хлібні крихти"),
      solution: `<nav aria-label="Breadcrumbs">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/tents">Tents</a></li>
    <li aria-current="page">Nova</li>
  </ol>
</nav>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://spaceclub.ua/" },
    { "@type": "ListItem", "position": 2, "name": "Tents", "item": "https://spaceclub.ua/tents" },
    { "@type": "ListItem", "position": 3, "name": "Nova" }
  ]
}
</script>
`,
      checks: [
        check("1", L("Navigation with a numbered list of three items", "Навігація з нумерованим списком із трьох пунктів"), "nav[aria-label=\"Breadcrumbs\" i]", "3 nav ol > li"),
        check("2", L("Two links, then the current page", "Два посилання, далі поточна сторінка"), "2 nav li > a[href]", "nav li:last-child[aria-current=page]:not(:has(a)), nav li:last-child > [aria-current=page]:not(a) ~ /^nova$/i"),
        check("3", L("JSON-LD: `BreadcrumbList` with three items", "JSON-LD: `BreadcrumbList` із трьох пунктів"), "json(script, @type=BreadcrumbList)", "json(script, itemListElement.0.@type=ListItem)", "json(script, itemListElement.0.name=Home)", "json(script, itemListElement.1.position=2)", "json(script, itemListElement.2.position=3)", "json(script, itemListElement.2.name=Nova)"),
      ],
    }),
    quiz("seo-quiz", L("Quiz: Search and social networks", "Квіз: Пошук і соцмережі"), [
      q(
        "1",
        L("The same page opens at `/tents` and `/tents?sort=price`. What helps?", "Та сама сторінка відкривається за `/tents` і `/tents?sort=price`. Що допоможе?"),
        [
          L("`noindex`", "`noindex`"),
          L("`rel=\"canonical\"`", "`rel=\"canonical\"`"),
          L("Two titles", "Дві назви"),
          L("`rel=\"alternate\"`", "`rel=\"alternate\"`"),
        ],
        "b",
      ),
      q(
        "2",
        L("Which tag do search engines ignore?", "Який тег ігнорують пошуковики?"),
        [
          L("`<meta name=\"keywords\">`", "`<meta name=\"keywords\">`"),
          L("`<h1>`", "`<h1>`"),
          L("`<title>`", "`<title>`"),
          L("`<meta name=\"robots\">`", "`<meta name=\"robots\">`"),
        ],
        "a",
      ),
      q(
        "3",
        L("Why doesn't the messenger show the picture?\n\n```html\n<meta property=\"og:image\" content=\"/img/tent.jpg\">\n```", "Чому месенджер не показує картинку?\n\n```html\n<meta property=\"og:image\" content=\"/img/tent.jpg\">\n```"),
        [
          L("An absolute address is needed", "Потрібна абсолютна адреса"),
          L("There's no `alt`", "Немає `alt`"),
          L("`name` is needed instead of `property`", "Потрібен `name` замість `property`"),
          L("JPEG isn't supported", "JPEG не підтримується"),
        ],
        "a",
      ),
      q(
        "4",
        L("What is JSON-LD for?", "Для чого JSON-LD?"),
        [
          L("It speeds up the page", "Прискорює сторінку"),
          L("It loads data for JavaScript", "Завантажує дані для JavaScript"),
          L("It replaces `<meta>`", "Замінює `<meta>`"),
          L("It tells robots facts", "Повідомляє роботам факти"),
        ],
        "d",
        L("It tells robots facts: the price, the rating, the date", "Повідомляє роботам факти: ціну, рейтинг, дату"),
      ),
      q(
        "5",
        L("Will a robot open `<button onclick=\"location='/tents'\">`?", "Чи перейде робот за `<button onclick=\"location='/tents'\">`?"),
        [
          L("No, it follows only `<a href>`", "Ні, він іде лише за `<a href>`"),
          L("Yes", "Так"),
          L("Only Google's", "Лише робот Google"),
          L("Only with `rel=\"follow\"`", "Лише з `rel=\"follow\"`"),
        ],
        "a",
      ),
      q(
        "6",
        L("How do you hide a page from search results?", "Як приховати сторінку з результатів пошуку?"),
        [
          L("`<html hidden>`", "`<html hidden>`"),
          L("`<meta name=\"keywords\" content=\"none\">`", "`<meta name=\"keywords\" content=\"none\">`"),
          L("`rel=\"nofollow\"` on every link", "`rel=\"nofollow\"` на всіх посиланнях"),
          L("`<meta name=\"robots\" content=\"noindex\">`", "`<meta name=\"robots\" content=\"noindex\">`"),
        ],
        "d",
      ),
    ]),
  ],
};
