import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlAndWebModule: ModuleDef = {
  slug: "html-and-web",
  title: L("How the web delivers HTML", "Як веб доставляє HTML"),
  slides: [
    lecture("url-http", L("Addresses and requests", "Адреси та запити")),
    htmlPractice({
      slug: "url-parts",
      title: L("Practice: Build the addresses", "Практика: Складіть адреси"),
      solution: `<a href="/tents?color=green&amp;size=2">Green tents</a>
<a href="/tents/nova#reviews">Reviews</a>
<a href="/search?q=red%20tent">Find</a>
<a href="?page=2">Next</a>
`,
      checks: [
        check("1", L("Two parameters joined by `&amp;`", "Два параметри, з'єднані `&amp;`"), "a[href=\"/tents?color=green&size=2\"] ~ /^green tents$/i", "source /&amp;size/"),
        check("2", L("A place on another page", "Місце на іншій сторінці"), "a[href=\"/tents/nova#reviews\"] ~ /^reviews$/i"),
        check("3", L("The space is encoded", "Пробіл закодовано"), "a:is([href=\"/search?q=red%20tent\"], [href=\"/search?q=red+tent\"]) ~ /^find$/i"),
        check("4", L("A parameter of the current page", "Параметр поточної сторінки"), "a[href=\"?page=2\"] ~ /^next$/i"),
      ],
    }),
    lecture("devtools-html", L("DevTools for HTML", "DevTools для HTML")),
    htmlPractice({
      slug: "page-404",
      title: L("Practice: A 404 page", "Практика: Сторінка 404"),
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page not found — Space Club</title>
    <meta name="robots" content="noindex">
  </head>
  <body>
    <main>
      <h1>Page not found</h1>
      <p>Sorry, there's no such page.</p>
      <search>
        <form action="/search">
          <label>Search <input type="search" name="q"></label>
          <button>Find</button>
        </form>
      </search>
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/tents">Tents</a></li>
      </ul>
    </main>
  </body>
</html>
`,
      checks: [
        check("1", L("A complete English document", "Повний документ англійською"), "doctype()", "html[lang^=en]", "head > meta[charset]", "head > meta[name=viewport]"),
        check("2", L("A clear title, hidden from search", "Зрозуміла назва, сховано від пошуку"), "title ~ /^page not found\\b.*space club$/i", "meta[name=robots][content*=noindex]"),
        check("3", L("A heading and an apology", "Заголовок і вибачення"), "main h1 ~ /^page not found$/i", "main p"),
        check("4", L("A search form", "Форма пошуку"), "form[action=\"/search\"]:not([method=post i]) input[name=q]", "name(input) ~ /^search/i"),
        check("5", L("Two links in a list", "Два посилання у списку"), "li > a[href=\"/\"]", "li > a[href=\"/tents\"]"),
      ],
    }),
    quiz("web-quiz", L("Quiz: How the web delivers HTML", "Квіз: Як веб доставляє HTML"), [
      q(
        "1",
        L("Which part of an address doesn't reach the server?", "Яка частина адреси не потрапляє на сервер?"),
        [
          L("The path", "Шлях"),
          L("The query after `?`", "Параметри після `?`"),
          L("The fragment after `#`", "Фрагмент після `#`"),
          L("The port", "Порт"),
        ],
        "c",
      ),
      q(
        "2",
        L("Which addresses have the same origin as `https://a.com/x`?", "Які адреси мають той самий origin, що `https://a.com/x`?"),
        [
          L("`https://a.com:8080/x`", "`https://a.com:8080/x`"),
          L("`http://a.com/x`", "`http://a.com/x`"),
          L("`https://a.com/y?z=1`", "`https://a.com/y?z=1`"),
          L("`https://b.a.com/x`", "`https://b.a.com/x`"),
        ],
        "c",
      ),
      q(
        "3",
        L("A page was moved for good. Which status?", "Сторінка переїхала назавжди. Який статус?"),
        [
          L("404", "404"),
          L("200", "200"),
          L("301", "301"),
          L("302", "302"),
        ],
        "c",
      ),
      q(
        "4",
        L("The markup in *Elements* isn't the same as in *View source*. Why?", "Розмітка в *Elements* не така, як у *View source*. Чому?"),
        [
          L("The browser has repaired a mistake", "Браузер полагодив помилку"),
          L("The cache is full", "Кеш заповнено"),
          L("A script has changed the DOM", "Скрипт змінив DOM"),
          L("The page has no doctype", "На сторінці немає doctype"),
        ],
        ["a", "c"],
      ),
      q(
        "5",
        L("How do you find all the pictures without `alt` in the console?", "Як знайти в консолі всі картинки без `alt`?"),
        [
          L("`find(img, !alt)`", "`find(img, !alt)`"),
          L("`$(\"alt\")`", "`$(\"alt\")`"),
          L("`document.images.noAlt`", "`document.images.noAlt`"),
          L("`$$(\"img:not([alt])\")`", "`$$(\"img:not([alt])\")`"),
        ],
        "d",
      ),
      q(
        "6",
        L("How do you write `&` between parameters in `href`?", "Як записати `&` між параметрами в `href`?"),
        [
          L("`+`", "`+`"),
          L("`&amp;`", "`&amp;`"),
          L("`%`", "`%`"),
          L("`&&`", "`&&`"),
        ],
        "b",
      ),
    ]),
  ],
};
