import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlHeadGymModule: ModuleDef = {
  slug: "html-head-gym",
  title: L("Gym: head and structured data", "Тренажер: head і структуровані дані"),
  slides: [
    htmlPractice({
      slug: "head-complete",
      title: L("Practice: The perfect head", "Практика: Ідеальний head"),
      solution: `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Boots — Space Club</title>
  <meta name="description" content="Hiking boots for any weather: 20 models, waterproof, with delivery in a day.">
  <link rel="canonical" href="https://spaceclub.ua/boots">
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/style.css">
  <script src="/app.js" defer></script>
  <meta property="og:title" content="Boots">
  <meta property="og:image" content="https://spaceclub.ua/og/boots.jpg">
  <meta property="og:url" content="https://spaceclub.ua/boots">
</head>
`,
      checks: [
        check("1", L("Encoding first, then the viewport", "Спершу кодування, далі viewport"), "head > meta[charset=\"utf-8\" i]:first-child", "meta[name=viewport][content*=\"width=device-width\"]"),
        check("2", L("The title and the description", "Назва й опис"), "title ~ /^boots — space club$/i", "meta[name=description]", "source /content=\"[^\"]{50,160}\"/"),
        check("3", L("The canonical address and the icon", "Канонічна адреса й піктограма"), "link[rel=canonical][href=\"https://spaceclub.ua/boots\"]", "link[rel~=icon][href]"),
        check("4", L("The styles and the script", "Стилі та скрипт"), "link[rel=stylesheet][href=\"/style.css\"]", "script[src=\"/app.js\"]:is([defer], [type=module])"),
        check("5", L("The card for messengers", "Картка для месенджерів"), "meta[property=\"og:title\"][content]", "meta[property=\"og:image\"][content^=\"https://\"]", "meta[property=\"og:url\"][content=\"https://spaceclub.ua/boots\"]"),
      ],
    }),
    htmlPractice({
      slug: "ld-product",
      title: L("Practice: A product in search", "Практика: Товар у пошуку"),
      starter: `<script type="application/ld+json">
{
  "@context": "https://schema.org"
}
</script>
`,
      solution: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Tent Nova",
  "brand": { "@type": "Brand", "name": "Space Club" },
  "offers": {
    "@type": "Offer",
    "price": "149.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "120"
  }
}
</script>
`,
      checks: [
        check("1", L("A product with a name and a brand", "Товар із назвою та брендом"), "json(script, @type=Product)", "json(script, name=Tent Nova)", "json(script, brand.name=Space Club)"),
        check("2", L("The offer: price, currency, availability", "Пропозиція: ціна, валюта, наявність"), "json(script, offers.@type=Offer)", "json(script, offers.price=149.00)", "json(script, offers.priceCurrency=USD)", "json(script, offers.availability=https://schema.org/InStock)"),
        check("3", L("The rating", "Рейтинг"), "json(script, aggregateRating.@type=AggregateRating)", "json(script, aggregateRating.ratingValue=4.8)", "json(script, aggregateRating.reviewCount=120)"),
      ],
    }),
    htmlPractice({
      slug: "ld-event",
      title: L("Practice: An event in search", "Практика: Подія в пошуку"),
      solution: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "Jazz in the Park",
  "startDate": "2026-08-20T19:00",
  "location": { "@type": "Place", "name": "Star Park" },
  "offers": {
    "@type": "Offer",
    "price": "300",
    "priceCurrency": "UAH",
    "url": "https://spaceclub.ua/jazz"
  }
}
</script>
`,
      checks: [
        check("1", L("A JSON-LD script with an event", "Скрипт JSON-LD із подією"), "json(script[type=\"application/ld+json\"], @context=https://schema.org)", "json(script, @type=Event)", "json(script, name=Jazz in the Park)"),
        check("2", L("The beginning and the place", "Початок і місце"), "json(script, startDate=2026-08-20T19:00)", "json(script, location.@type=Place)", "json(script, location.name=Star Park)"),
        check("3", L("The tickets", "Квитки"), "json(script, offers.price=300)", "json(script, offers.priceCurrency=UAH)", "json(script, offers.url=https://spaceclub.ua/jazz)"),
      ],
    }),
    htmlPractice({
      slug: "ld-fix",
      title: L("Practice: Broken JSON-LD", "Практика: Зламаний JSON-LD"),
      starter: `<script type="application/json">
{
  // a recipe
  '@context': 'https://schema.org',
  "@type": "recipe",
  "name": "Borscht",
  "author": { "@type": "Person", "name": "Olena" },
  "recipeIngredient": ["beets", "cabbage"],
  "totalTime": "1 hour 30 minutes",
}
</script>
`,
      solution: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Recipe",
  "name": "Borscht",
  "author": { "@type": "Person", "name": "Olena" },
  "recipeIngredient": ["beets", "cabbage"],
  "totalTime": "PT1H30M"
}
</script>
`,
      checks: [
        check("1", L("The type of the script is right", "Тип скрипту правильний"), "script[type=\"application/ld+json\"]"),
        check("2", L("The JSON is valid: it has a context", "JSON правильний: має контекст"), "json(script, @context=https://schema.org)", "json(script, name=Borscht)"),
        check("3", L("The type is `Recipe` with a capital letter", "Тип — `Recipe` з великої літери"), "json(script, @type=Recipe)"),
        check("4", L("The ingredients and the author are in place", "Інгредієнти й авторка на місці"), "json(script, recipeIngredient.1=cabbage)", "json(script, author.name=Olena)"),
        check("5", L("The time is in the machine format", "Час — у машинному форматі"), "json(script, totalTime=PT1H30M)"),
      ],
    }),
    htmlPractice({
      slug: "head-order",
      title: L("Practice: What goes first?", "Практика: Що йде першим?"),
      starter: `<head>
  <script src="stats.js"></script>
  <script src="app.js"></script>
  <title>Space Club</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="print.css">
  <link rel="preconnect" href="https://fonts.example.com">
  <meta charset="utf-8">
</head>
`,
      solution: `<head>
  <meta charset="utf-8">
  <title>Space Club</title>
  <link rel="preconnect" href="https://fonts.example.com">
  <link rel="preload" href="hero.avif" as="image" fetchpriority="high">
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="print.css" media="print">
  <script src="app.js" defer></script>
  <script src="stats.js" async></script>
</head>
`,
      checks: [
        check("1", L("The encoding is first", "Кодування — перше"), "head > meta[charset]:first-child"),
        check("2", L("The connection is before the styles", "З'єднання — перед стилями"), "link[rel=preconnect] >> link[rel=stylesheet]"),
        check("3", L("The statistics don't hold up the page", "Статистика не затримує сторінку"), "script[src=\"stats.js\"][async]"),
        check("4", L("The print styles don't either", "Стилі друку — теж"), "link[href=\"print.css\"][media=print]"),
        check("5", L("The app is deferred, the picture is preloaded", "Застосунок відкладено, картинку передзавантажено"), "script[src=\"app.js\"]:is([defer], [type=module])", "link[rel=preload][href=\"hero.avif\"][as=image][fetchpriority=high]"),
      ],
    }),
  ],
};
