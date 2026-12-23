import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlLinksModule: ModuleDef = {
  slug: "html-links",
  title: L("Links", "Посилання"),
  slides: [
    lecture("links-paths", L("Addresses and paths", "Адреси й шляхи")),
    htmlPractice({
      slug: "paths-puzzle",
      title: L("Practice: A puzzle of paths", "Практика: Загадка шляхів"),
      starter: `<img src="" alt="Space Club">
<a href="">Home</a>
<a href="">About</a>
<a href="">Venus</a>
<a href="nasa.gov">NASA</a>
`,
      solution: `<img src="../img/logo.png" alt="Space Club">
<a href="../index.html">Home</a>
<a href="../about.html">About</a>
<a href="venus.html">Venus</a>
<a href="https://nasa.gov">NASA</a>
`,
      checks: [
        check("1", L("The logo is one folder up, then in `img`", "Логотип — на теку вище, тоді в `img`"), "img[src=\"../img/logo.png\"]"),
        check("2", L("`Home` and `About` are one folder up", "`Home` і `About` — на теку вище"), "a[href=\"../index.html\"] ~ /home/i", "a[href=\"../about.html\"] ~ /about/i"),
        check("3", L("`Venus` is in the same folder", "`Venus` — у цій самій теці"), "a:is([href=\"venus.html\"], [href=\"./venus.html\"]) ~ /venus/i"),
        check("4", L("`NASA` is an absolute address", "`NASA` — абсолютна адреса"), "a[href^=\"https://\"][href*=\"nasa.gov\"] ~ /nasa/i"),
      ],
    }),
    htmlPractice({
      slug: "page-toc",
      title: L("Practice: A table of contents", "Практика: Зміст сторінки"),
      starter: `<h1>Mars</h1>

<!-- The list goes here -->

<h2>History</h2>
<p>Known since ancient times.</p>
<h2>Climate</h2>
<p>Cold and dry.</p>
<h2>Moons</h2>
<p>Phobos and Deimos.</p>
`,
      solution: `<h1 id="top">Mars</h1>

<ul>
  <li><a href="#history">History</a></li>
  <li><a href="#climate">Climate</a></li>
  <li><a href="#moons">Moons</a></li>
</ul>

<h2 id="history">History</h2>
<p>Known since ancient times.</p>
<h2 id="climate">Climate</h2>
<p>Cold and dry.</p>
<h2 id="moons">Moons</h2>
<p>Phobos and Deimos.</p>

<p><a href="#top">Back to top</a></p>
`,
      checks: [
        check("1", L("A list of three links before the sections", "Список із трьох посилань перед розділами"), "3 li > a[href^=\"#\"]", "li >> h2"),
        check("2", L("All three sections have ids", "Усі три розділи мають id"), "h2 => [id]", "3 h2"),
        check("3", L("Every link finds its target", "Кожне посилання знаходить ціль"), "refs(a, href)", "4 a"),
        check("4", L("`Back to top` is at the bottom and leads to the `h1`", "`Back to top` унизу й веде до `h1`"), "h1[id]", "h2 + p + p a, h2 + p + a ~ /back to top/i"),
      ],
    }),
    htmlPractice({
      slug: "contact-links",
      title: L("Practice: Phone and email", "Практика: Телефон і пошта"),
      starter: `<p>Call us: (044) 123-45-67</p>
<p>Write to us: hello@spaceclub.ua</p>
<p>Price list</p>
`,
      solution: `<p>Call us: <a href="tel:+380441234567">(044) 123-45-67</a></p>
<p>Write to us: <a href="mailto:hello@spaceclub.ua?subject=Order">hello@spaceclub.ua</a></p>
<p><a href="price.pdf" download>Price list</a></p>
`,
      checks: [
        check("1", L("The phone: `tel:+380441234567`", "Телефон: `tel:+380441234567`"), "a[href=\"tel:+380441234567\"] ~ /123-45-67/"),
        check("2", L("The email: `mailto:` with the subject `Order`", "Пошта: `mailto:` із темою `Order`"), "a[href=\"mailto:hello@spaceclub.ua?subject=Order\"]"),
        check("3", L("The price list downloads", "Прайс завантажується"), "a[href=\"price.pdf\"][download] ~ /price list/i"),
      ],
    }),
    lecture("links-good", L("Good links", "Добрі посилання")),
    htmlPractice({
      slug: "link-text-fix",
      title: L("Practice: No more “click here”", "Практика: Жодних «натисніть тут»"),
      starter: `<p>To see our tents, click <a href="/tents">here</a>.</p>
<p>We wrote about Mars in the blog. <a href="/blog/mars">Read more</a></p>
<p>The photos are from NASA (<a href="https://www.nasa.gov">link</a>).</p>
`,
      solution: `<p>See <a href="/tents">our tents</a>.</p>
<p>In the blog: <a href="/blog/mars">Mars, the red planet</a></p>
<p>The photos are from <a href="https://www.nasa.gov" target="_blank" rel="noopener">NASA</a>.</p>
`,
      checks: [
        check("1", L("The text of the first link mentions tents", "Текст першого посилання згадує `tents`"), "a[href=\"/tents\"] ~ /tents/i"),
        check("2", L("The text of the second one mentions Mars", "Текст другого згадує `Mars`"), "a[href=\"/blog/mars\"] ~ /mars/i"),
        check("3", L("The third one mentions NASA and opens in a new tab with `noopener` (or `noreferrer`)", "Третє згадує `NASA` і відкривається в новій вкладці з `noopener` (або `noreferrer`)"), "a[href=\"https://www.nasa.gov\"][target=_blank]:is([rel~=noopener], [rel~=noreferrer]) ~ /nasa/i"),
        check("4", L("No `here`, `link` or `read more` in the links", "У посиланнях немає `here`, `link` чи `read more`"), "3 a", "a !~ /^(click )?here$|^link$|^read more$/i"),
      ],
    }),
    htmlPractice({
      slug: "card-link",
      title: L("Practice: A clickable card", "Практика: Клікабельна картка"),
      starter: `<article onclick="location = '/tents/nova'">
  <img src="nova.jpg" alt="">
  <h2>Tent Nova</h2>
  <a href="#" onclick="remove()">Remove</a>
</article>
`,
      solution: `<article>
  <a href="/tents/nova">
    <img src="nova.jpg" alt="">
    <h2>Tent Nova</h2>
  </a>
  <button type="button" onclick="remove()">Remove</button>
</article>
`,
      checks: [
        check("1", L("One link to `/tents/nova` wraps the picture and the heading", "Одне посилання на `/tents/nova` обгортає картинку й заголовок"), "1 a", "article a[href=\"/tents/nova\"]:has(img):has(h2)"),
        check("2", L("`Remove` is a button outside the link", "`Remove` — кнопка за межами посилання"), "article button ~ /remove/i", "! a button"),
        check("3", L("The article has no `onclick` any more", "`article` більше не має `onclick`"), "! article[onclick]", "a"),
      ],
    }),
    quiz("links-quiz", L("Quiz: Links", "Квіз: Посилання"), [
      q(
        "1",
        L("You're on `shop.com/tents/nova.html`. Where does `href=\"/boots\"` lead?", "Ви на `shop.com/tents/nova.html`. Куди веде `href=\"/boots\"`?"),
        [
          L("`boots.com`", "`boots.com`"),
          L("`shop.com/tents/nova.html/boots`", "`shop.com/tents/nova.html/boots`"),
          L("`shop.com/boots`", "`shop.com/boots`"),
          L("`shop.com/tents/boots`", "`shop.com/tents/boots`"),
        ],
        "c",
      ),
      q(
        "2",
        L("Why doesn't `<a href=\"google.com\">` work?", "Чому не працює `<a href=\"google.com\">`?"),
        [
          L("Google forbids links", "Google забороняє посилання"),
          L("`https://` is missing", "Бракує `https://`"),
          L("`target` is missing", "Бракує `target`"),
          L("`www` is required", "Обов'язково `www`"),
        ],
        "b",
        L("Without `https://` it's a path to a file in the current folder", "Без `https://` це шлях до файлу в поточній теці"),
      ),
      q(
        "3",
        L("What makes a link jump to the section “Reviews”?", "Що змусить посилання перейти до розділу «Reviews»?"),
        [
          L("`name=\"#reviews\"`", "`name=\"#reviews\"`"),
          L("`href=\"#reviews\"` and `class=\"reviews\"`", "`href=\"#reviews\"` та `class=\"reviews\"`"),
          L("`href=\"reviews\"` and `class=\"reviews\"`", "`href=\"reviews\"` та `class=\"reviews\"`"),
          L("`href=\"#reviews\"` and `id=\"reviews\"`", "`href=\"#reviews\"` та `id=\"reviews\"`"),
        ],
        "d",
      ),
      q(
        "4",
        L("A click opens a menu. Which element?", "Клік відкриває меню. Який елемент?"),
        [
          L("`<button>`", "`<button>`"),
          L("`<div onclick>`", "`<div onclick>`"),
          L("`<a href=\"#\">`", "`<a href=\"#\">`"),
          L("`<a>`", "`<a>`"),
        ],
        "a",
      ),
      q(
        "5",
        L("What does `rel=\"noopener\"` protect from?", "Від чого захищає `rel=\"noopener\"`?"),
        [
          L("Access through `window.opener`", "Від `window.opener`"),
          L("Being indexed by search engines", "Індексації пошуковиками"),
          L("Two identical tabs", "Двох однакових вкладок"),
          L("Viruses on the other site", "Вірусів на іншому сайті"),
        ],
        "a",
        L("The opened page gets access to yours through `window.opener`", "Відкрита сторінка дістане доступ до вашої через `window.opener`"),
      ),
      q(
        "6",
        L("What can't be inside `<a href>`?", "Чого не може бути всередині `<a href>`?"),
        [
          L("Another `<a>`", "Іншого `<a>`"),
          L("`<button>`", "`<button>`"),
          L("`<img>`", "`<img>`"),
          L("`<h3>`", "`<h3>`"),
        ],
        ["a", "b"],
      ),
      q(
        "7",
        L("Which phone link is right?", "Яке посилання на телефон правильне?"),
        [
          L("`<a href=\"phone://0501112233\">`", "`<a href=\"phone://0501112233\">`"),
          L("`<a href=\"call:050 111 22 33\">`", "`<a href=\"call:050 111 22 33\">`"),
          L("`<a href=\"tel:+380501112233\">`", "`<a href=\"tel:+380501112233\">`"),
          L("`<a tel=\"+380501112233\">`", "`<a tel=\"+380501112233\">`"),
        ],
        "c",
      ),
      q(
        "8",
        L("Why is an `<a>` without `href` bad?", "Чим поганий `<a>` без `href`?"),
        [
          L("It's always blue", "Він завжди синій"),
          L("Tab doesn't reach it", "Tab до нього не веде"),
          L("It breaks the page", "Він ламає сторінку"),
          L("It leads to the main page", "Він веде на головну"),
        ],
        "b",
        L("You can't reach it with Tab, and it isn't announced as a link", "До нього не дістатися через Tab, і його не оголошують посиланням"),
      ),
    ]),
  ],
};
