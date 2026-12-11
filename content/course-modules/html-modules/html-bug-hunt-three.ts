import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture } from "./shared";

export const htmlBugHuntThreeModule: ModuleDef = {
  slug: "html-bug-hunt-three",
  title: L("Bug hunt: real life", "Полювання на помилки: як у житті"),
  slides: [
    lecture("reading-validator", L("What the validator says", "Що каже валідатор")),
    htmlPractice({
      slug: "ticket-1",
      title: L("Practice: “The form reloads the page”", "Практика: «Форма перезавантажує сторінку»"),
      starter: `<form action="/login" method="post">
  <label>Password <input type="password" name="password"></label>
  <button onclick="event.stopPropagation()">👁</button>
</form>
<button type="button">Log in</button>
`,
      solution: `<form action="/login" method="post">
  <label>Password <input type="password" name="password"></label>
  <button type="button" aria-label="Show password">👁</button>
  <button>Log in</button>
</form>
`,
      checks: [
        check("1", L("The eye doesn't send the form", "Око не надсилає форму"), "form button[type=button] ~ /👁/"),
        check("2", L("The eye is called `Show password`", "Око зветься `Show password`"), "name(form button[type=button]) ~ /^show password$/i"),
        check("3", L("`Log in` sends the form", "`Log in` надсилає форму"), "form button:not([type=button], [type=reset]) ~ /^log in$/i"),
      ],
    }),
    htmlPractice({
      slug: "ticket-2",
      title: L("Practice: “The wrong product is ordered”", "Практика: «Замовляється не той товар»"),
      starter: `<form action="/cart" method="post">
  <input type="hidden" name="product" value="nova">
  <input type="hidden" name="color" value="green">
  <input type="hidden" name="count" value="1">
  <label><input type="radio" name="col" checked> Green</label>
  <label><input type="radio" name="col"> Orange</label>
  <label>Quantity <input type="number" id="count" min="1" value="1"></label>
  <button>Buy</button>
</form>
`,
      solution: `<form action="/cart" method="post">
  <input type="hidden" name="product" value="nova">
  <label><input type="radio" name="color" value="green" checked> Green</label>
  <label><input type="radio" name="color" value="orange"> Orange</label>
  <label>Quantity <input type="number" name="count" min="1" value="1"></label>
  <button>Buy</button>
</form>
`,
      checks: [
        check("1", L("The colors have names and values", "Кольори мають назви й значення"), "input[type=radio][name=color][value=green]", "input[type=radio][name=color][value=orange]"),
        check("2", L("The quantity is sent from the field", "Кількість надсилається з поля"), "input[type=number][name=count]"),
        check("3", L("Nothing extra is sent", "Нічого зайвого не надсилається"), "sends(form, product=nova&color=green&count=1)", "1 input[type=hidden]"),
      ],
    }),
    htmlPractice({
      slug: "ticket-3",
      title: L("Practice: “The page is blank in Google”", "Практика: «У Google порожньо»"),
      starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Space Club</title>
    <meta name="robots" content="noindex, nofollow">
    <meta property="og:image" content="img/boots.jpg">
  </head>
  <body>
    <nav><span onclick="location='/tents'">Tents</span></nav>
    <h1>Boots</h1>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Boots — Space Club</title>
    <meta property="og:image" content="https://spaceclub.ua/img/boots.jpg">
  </head>
  <body>
    <nav><a href="/tents">Tents</a></nav>
    <h1>Boots</h1>
  </body>
</html>
`,
      checks: [
        check("1", L("The page is open for robots", "Сторінку відкрито для роботів"), "! meta[name=robots][content*=noindex]", "h1"),
        check("2", L("The title begins with what's unique", "Назва починається з унікального"), "title ~ /^boots\\b.*space club$/i"),
        check("3", L("The menu is a link", "Меню — посилання"), "nav a[href=\"/tents\"]:not([onclick]) ~ /^tents$/i"),
        check("4", L("The picture has an absolute address", "У картинки абсолютна адреса"), "meta[property=\"og:image\"][content=\"https://spaceclub.ua/img/boots.jpg\"]"),
      ],
    }),
    htmlPractice({
      slug: "ticket-4",
      title: L("Practice: “A blind client can't buy”", "Практика: «Незрячий клієнт не може купити»"),
      starter: `<div class="card">
  <img src="2847.jpg">
  <div class="title">Hiking boots</div>
  <div class="stars">4/5</div>
  <span onclick="like()">♥</span>
  <div onclick="buy()">Buy</div>
</div>
`,
      solution: `<article class="card">
  <img src="2847.jpg" alt="Brown hiking boots">
  <h3>Hiking boots</h3>
  <p class="stars" role="img" aria-label="4 out of 5">4/5</p>
  <button type="button" aria-label="Add to favorites" aria-pressed="false">♥</button>
  <button type="button">Buy</button>
</article>
`,
      checks: [
        check("1", L("The picture is described, the title is a heading", "Картинку описано, назва — заголовок"), "img[alt*=boots i]", ":is(h2, h3, h4) ~ /^hiking boots$/i"),
        check("2", L("The rating is read as `4 out of 5`", "Оцінка читається як `4 out of 5`"), "[aria-label=\"4 out of 5\" i][role=img], .sr-only ~ /4/"),
        check("3", L("The heart is a named toggle", "Серце — названий перемикач"), "button[aria-pressed=false]", "name(button[aria-pressed]) ~ /^add to favorites$/i"),
        check("4", L("`Buy` is a button, nothing else reacts to clicks", "`Buy` — кнопка, більше ніщо на кліки не реагує"), "button:not([aria-pressed]) ~ /^buy$/i", "! span[onclick], div[onclick]"),
      ],
    }),
    htmlPractice({
      slug: "ticket-5",
      title: L("Practice: “Emails come from nowhere”", "Практика: «Листи нізвідки»"),
      starter: `<a href="mailto:hello@spaceclub.ua&subject=Question about tents&cc=boss@spaceclub.ua">Write to us</a>
<a href="tel:044 (123) 45-67">Call us</a>
<a href="https://maps.example.com/q=Star Street 12">Map</a>
`,
      solution: `<a href="mailto:hello@spaceclub.ua?subject=Question%20about%20tents&amp;cc=boss@spaceclub.ua">Write to us</a>
<a href="tel:+380441234567">Call us</a>
<a href="https://maps.example.com/?q=Star%20Street%2012">Map</a>
`,
      checks: [
        check("1", L("The letter: a subject and a copy", "Лист: тема й копія"), "a[href=\"mailto:hello@spaceclub.ua?subject=Question%20about%20tents&cc=boss@spaceclub.ua\"]", "source /&amp;cc/"),
        check("2", L("The phone in the international format", "Телефон у міжнародному форматі"), "a[href=\"tel:+380441234567\"]"),
        check("3", L("The map with a parameter", "Карта з параметром"), "a:is([href=\"https://maps.example.com/?q=Star%20Street%2012\"], [href=\"https://maps.example.com/?q=Star+Street+12\"])"),
      ],
    }),
    htmlPractice({
      slug: "ticket-6",
      title: L("Practice: “Everything moved”", "Практика: «Усе поїхало»"),
      starter: `<p class="MsoNormal" style="margin: 0cm"><b><span style="font-size: 18pt"><font color="#000000">How to wash a tent</font></span></b></p>
<p class="MsoNormal">&nbsp;</p>
<p class="MsoNormal"><span style="font-family: Calibri"><b>Never</b>&nbsp;use&nbsp;hot&nbsp;water.</span></p>
<p class="MsoListParagraph">·&nbsp;&nbsp;Shake it</p>
<p class="MsoListParagraph">·&nbsp;&nbsp;Wash it by hand</p>
<p class="MsoNormal">&nbsp;</p>
`,
      solution: `<h2>How to wash a tent</h2>
<p><strong>Never</strong> use hot water.</p>
<ul>
  <li>Shake it</li>
  <li>Wash it by hand</li>
</ul>
`,
      checks: [
        check("1", L("A heading", "Заголовок"), "h2 ~ /^how to wash a tent$/i"),
        check("2", L("One paragraph with an important word", "Один абзац із важливим словом"), "1 p", "p > strong ~ /^never$/i", "p ~ /^never use hot water\\.$/i"),
        check("3", L("A list without typed dots", "Список без надрукованих крапок"), "2 ul > li", "li ~ /^shake it$/i"),
        check("4", L("No garbage from Word", "Жодного сміття з Word"), "! [style], [class], font, span", "source !/&nbsp;/", "ul"),
      ],
    }),
    htmlPractice({
      slug: "ticket-7",
      title: L("Practice: “It's slow”", "Практика: «Повільно»"),
      starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Space Club</title>
    <script src="app.js"></script>
  </head>
  <body>
    <img src="hero-4000.jpg" alt="A tent in the mountains">
    <img src="a.jpg" alt="Boots">
    <img src="b.jpg" alt="A backpack">
    <video src="film.mp4" controls preload="auto"></video>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Space Club</title>
    <script src="app.js" defer></script>
  </head>
  <body>
    <img src="hero-800.jpg" srcset="hero-800.jpg 800w, hero-1600.jpg 1600w" sizes="100vw" alt="A tent in the mountains" fetchpriority="high">
    <img src="a.jpg" alt="Boots" width="400" height="300" loading="lazy">
    <img src="b.jpg" alt="A backpack" width="400" height="300" loading="lazy">
    <video src="film.mp4" controls preload="none"></video>
  </body>
</html>
`,
      checks: [
        check("1", L("The script doesn't block", "Скрипт не блокує"), "script[src=\"app.js\"]:is([defer], [async], [type=module])"),
        check("2", L("The first picture has a choice of sizes", "Перша картинка має вибір розмірів"), "img[srcset*=\"hero-800.jpg 800w\"][srcset*=\"hero-1600.jpg 1600w\"][sizes=\"100vw\"]:not([loading=lazy], [src*=\"4000\"])"),
        check("3", L("The others are lazy and have sizes", "Інші «ліниві» й мають розміри"), "2 img[loading=lazy][width=\"400\"][height=\"300\"]"),
        check("4", L("The video waits", "Відео чекає"), "video[controls]:is([preload=none], [preload=metadata])"),
      ],
    }),
    htmlPractice({
      slug: "ticket-8",
      title: L("Practice: “An attack through a name”", "Практика: «Атака через ім'я»"),
      starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Profile</title>
  </head>
  <body>
    <h1>"><img src=x onerror=alert(1)></h1>
    <form>
      <label>Name <input name="name" value=""><img src=x onerror=alert(1)>"></label>
    </form>
    <a href="javascript:alert(2)">My site</a>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'">
    <title>Profile</title>
  </head>
  <body>
    <h1>&quot;&gt;&lt;img src=x onerror=alert(1)&gt;</h1>
    <form>
      <label>Name <input name="name" value="&quot;&gt;&lt;img src=x onerror=alert(1)&gt;"></label>
    </form>
    <p>My site</p>
  </body>
</html>
`,
      checks: [
        check("1", L("The name is text in the heading", "Ім'я — текст у заголовку"), "h1 ~ /^\"><img src=x onerror=alert\\(1\\)>$/", "! img"),
        check("2", L("The name is whole in the field", "Ім'я в полі цілим"), "input[value='\"><img src=x onerror=alert(1)>']"),
        check("3", L("A CSP", "CSP"), "meta[http-equiv=\"Content-Security-Policy\" i][content*=\"default-src 'self'\"]"),
        check("4", L("The dangerous link isn't a link", "Небезпечне посилання — не посилання"), "! a[href^=\"javascript\"]", "body ~ /my site/i"),
      ],
    }),
  ],
};
