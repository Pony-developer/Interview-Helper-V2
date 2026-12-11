import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture } from "./shared";

export const htmlBugHuntModule: ModuleDef = {
  slug: "html-bug-hunt",
  title: L("Bug hunt: the markup", "Полювання на помилки: розмітка"),
  slides: [
    lecture("bug-hunting", L("How to look for mistakes", "Як шукати помилки")),
    htmlPractice({
      slug: "bug-vanished",
      title: L("Practice: Half the page vanished", "Практика: Пів сторінки зникло"),
      starter: `<h1>Space Club</h1>
<!-- The menu --
<nav>
  <a href="/tents>Tents</a>
</nav>
<!-- The content -->
<p>Welcome!</p>
`,
      solution: `<h1>Space Club</h1>
<!-- The menu -->
<nav>
  <a href="/tents">Tents</a>
</nav>
<!-- The content -->
<p>Welcome!</p>
`,
      checks: [
        check("1", L("The menu with the link `Tents` is visible", "Меню з посиланням `Tents` видно"), "nav > a[href=\"/tents\"] ~ /^tents$/i"),
        check("2", L("The paragraph is visible", "Абзац видно"), "body > p ~ /^welcome!$/i"),
      ],
    }),
    htmlPractice({
      slug: "bug-bold-page",
      title: L("Practice: Everything is bold", "Практика: Усе жирне"),
      starter: `<p>A <strong>sale<strong> until Friday!</p>
<p><a href="/sale">All goods<a></p>
<ul>
  <li>Tents
  <li>Boots
</ul>
`,
      solution: `<p>A <strong>sale</strong> until Friday!</p>
<p><a href="/sale">All goods</a></p>
<ul>
  <li>Tents</li>
  <li>Boots</li>
</ul>
`,
      checks: [
        check("1", L("Only the word `sale` is bold", "Жирне лише слово `sale`"), "1 strong", "strong ~ /^sale$/i"),
        check("2", L("One link, `All goods`", "Одне посилання, `All goods`"), "1 a", "a[href=\"/sale\"] ~ /^all goods$/i"),
        check("3", L("A list of two items", "Список із двох пунктів"), "2 ul > li", "li ~ /^tents$/i"),
      ],
    }),
    htmlPractice({
      slug: "bug-table-text",
      title: L("Practice: Text ran out of the table", "Практика: Текст утік із таблиці"),
      starter: `<table>
  Prices in dollars
  <tr><th>Item</th><th>Price</th><th>Delivery</th></tr>
  <tr><td>Tent</td><td>149</td><td>10</td></tr>
  <tr><td>Boots</td><td>89</td></tr>
</table>
`,
      solution: `<table>
  <caption>Prices in dollars</caption>
  <tr><th>Item</th><th>Price</th><th>Delivery</th></tr>
  <tr><td>Tent</td><td>149</td><td>10</td></tr>
  <tr><td>Boots</td><td>89</td><td></td></tr>
</table>
`,
      checks: [
        check("1", L("The phrase is the name of the table", "Фраза — назва таблиці"), "table > caption ~ /^prices in dollars$/i"),
        check("2", L("All rows have three cells", "У всіх рядках три клітинки"), "grid(table, 3x3)"),
        check("3", L("The delivery of boots is an empty cell", "Доставка черевиків — порожня клітинка"), "tr:last-child > td:last-child:empty"),
      ],
    }),
    htmlPractice({
      slug: "bug-duplicate-ids",
      title: L("Practice: Two identical ids", "Практика: Два однакові id"),
      starter: `<a href="#contact">To the contacts</a>

<form id="contact">
  <label for="field">Name</label>
  <input id="field" name="name">
  <label for="field">Email</label>
  <input id="field" name="email" type="email">
</form>

<section id="contact">
  <h2>Contacts</h2>
  <p>Kyiv, Star Street</p>
</section>
`,
      solution: `<a href="#contact">To the contacts</a>

<form id="form">
  <label for="name">Name</label>
  <input id="name" name="name">
  <label for="email">Email</label>
  <input id="email" name="email" type="email">
</form>

<section id="contact">
  <h2>Contacts</h2>
  <p>Kyiv, Star Street</p>
</section>
`,
      checks: [
        check("1", L("The link leads to the section of contacts", "Посилання веде до розділу контактів"), "a[href=\"#contact\"]", "section#contact ~ /star street/i"),
        check("2", L("`Name` is the label of the name", "`Name` — підпис імені"), "name(input[name=name]) ~ /^name$/i"),
        check("3", L("`Email` is the label of the email", "`Email` — підпис пошти"), "name(input[name=email]) ~ /^email$/i"),
      ],
    }),
    htmlPractice({
      slug: "bug-nested-interactive",
      title: L("Practice: A button in a link", "Практика: Кнопка в посиланні"),
      starter: `<article>
  <a href="/mars">
    <h2>Mars <p>The red planet</p></h2>
    <button type="button">Like</button>
    <a href="/olena">Olena</a>
  </a>
</article>
`,
      solution: `<article>
  <h2><a href="/mars">Mars</a></h2>
  <p>The red planet</p>
  <button type="button">Like</button>
  <a href="/olena">Olena</a>
</article>
`,
      checks: [
        check("1", L("The heading has a link to `/mars`", "У заголовку — посилання на `/mars`"), "h2 > a[href=\"/mars\"] ~ /^mars$/i"),
        check("2", L("The paragraph is separate", "Абзац окремо"), "article > p ~ /^the red planet$/i"),
        check("3", L("The button and the link to the author are outside", "Кнопка й посилання на автора — зовні"), "article > button ~ /^like$/i", "article > a[href=\"/olena\"]"),
      ],
    }),
    htmlPractice({
      slug: "bug-paths",
      title: L("Practice: Nothing is connected", "Практика: Нічого не під'єднано"),
      starter: `<link rel="style" src="css\\style.css">
<img href="C:\\Users\\olena\\site\\img\\mars.jpg" alt="Mars">
<a href="www.nasa.gov">NASA</a>
<a href="+380441234567">Call us</a>
`,
      solution: `<link rel="stylesheet" href="css/style.css">
<img src="img/mars.jpg" alt="Mars">
<a href="https://www.nasa.gov">NASA</a>
<a href="tel:+380441234567">Call us</a>
`,
      checks: [
        check("1", L("The stylesheet is connected", "Стилі під'єднано"), "link[rel=stylesheet]:is([href=\"css/style.css\"], [href=\"./css/style.css\"], [href=\"/css/style.css\"])"),
        check("2", L("The picture has the right path", "У картинки правильний шлях"), "img:is([src=\"img/mars.jpg\"], [src=\"./img/mars.jpg\"], [src=\"/img/mars.jpg\"])"),
        check("3", L("The link leads to NASA's site", "Посилання веде на сайт NASA"), "a[href^=\"https://www.nasa.gov\"]"),
        check("4", L("The phone dials", "Телефон набирається"), "a[href=\"tel:+380441234567\"]"),
      ],
    }),
    htmlPractice({
      slug: "bug-head-body",
      title: L("Practice: The head got mixed up", "Практика: Голова переплуталася"),
      starter: `<!DOCTYPE html>
<html lang="english">
  <head>
    <h1>Kyiv Planetarium</h1>
    <link rel="stylesheet" href="style.css"></link>
    <meta name="charset" content="utf-8">
    <meta name="viewport" width="device-width">
  </head>
  <body>
    <p>Shows every day</p>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kyiv Planetarium</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Kyiv Planetarium</h1>
    <p>Shows every day</p>
  </body>
</html>
`,
      checks: [
        check("1", L("The right code of the language", "Правильний код мови"), "html:is([lang=en], [lang^=\"en-\"])"),
        check("2", L("The encoding is right and comes first", "Кодування правильне і йде першим"), "head > meta[charset=\"utf-8\" i]:first-child"),
        check("3", L("The viewport is right", "Viewport правильний"), "head > meta[name=viewport][content*=\"width=device-width\"]"),
        check("4", L("The title is in the head, the heading in the body", "Назва — у head, заголовок — у body"), "head > title ~ /^kyiv planetarium$/i", "body > h1 ~ /^kyiv planetarium$/i"),
        check("5", L("The styles are in the head", "Стилі — у head"), "head > link[rel=stylesheet]"),
      ],
    }),
    htmlPractice({
      slug: "bug-media",
      title: L("Practice: Media don't work", "Практика: Медіа не працюють"),
      starter: `<video autoplay="false" loop src="fire.mp4"></video>

<picture>
  <img src="tent.jpg" alt="A tent">
  <source type="image/webp" srcset="tent.webp">
  <source media="(max-width: 600px)" srcset="tent-phone.jpg">
</picture>

<iframe src="/map"></iframe>
`,
      solution: `<video autoplay muted loop src="fire.mp4"></video>

<picture>
  <source media="(max-width: 600px)" srcset="tent-phone.jpg">
  <source type="image/webp" srcset="tent.webp">
  <img src="tent.jpg" alt="A tent">
</picture>

<iframe src="/map" title="Map"></iframe>
`,
      checks: [
        check("1", L("The video starts by itself, silently", "Відео починається само, без звуку"), "video[autoplay][muted][loop]:not([autoplay=\"false\"])"),
        check("2", L("The picture for phones is checked first", "Картинка для телефонів перевіряється першою"), "picture > source:first-child[media][srcset=\"tent-phone.jpg\"]"),
        check("3", L("Then WebP, and `<img>` is last", "Далі WebP, а `<img>` — останнім"), "source + source[type=\"image/webp\"]", "picture > img:last-child[alt]"),
        check("4", L("The frame has a name", "Фрейм має назву"), "iframe[title]:not([title=\"\"])"),
      ],
    }),
  ],
};
