import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const responsiveModule: ModuleDef = {
  slug: "responsive",
  title: L("Responsive design", "Адаптивний дизайн"),
  slides: [
    lecture("media-queries", L("Media queries and mobile first", "Медіазапити та mobile first")),
    lecture("responsive-images", L("Responsive images", "Адаптивні зображення")),
    lecture("container-queries", L("Container queries", "Контейнерні запити")),
    cssPractice({
      slug: "mobile-first",
      title: L("Practice: Mobile first", "Практика: Спершу телефон"),
      html: `<h1>Our team</h1>
<div class="cards"><div>Anna</div><div>Bohdan</div><div>Clara</div><div>Dmytro</div><div>Eva</div><div>Fedir</div></div>
`,
      starter: `h1 { font-size: 24px; }
.cards > * { background: lavender; padding: 24px; }
`,
      solution: `h1 { font-size: 24px; }
.cards > * { background: lavender; padding: 24px; }
.cards {
  display: grid;
  gap: 16px;
}
@media (min-width: 600px) {
  .cards { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 900px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
  h1 { font-size: 40px; }
}
`,
      checks: [
        check("phone", L("400px: one column, 24px heading", "400px: один стовпець, заголовок 24px"), "@400 cols(.cards > *) = 1", "@400 h1 { font-size: 24px }"),
        check("tablet", L("600px: two columns", "600px: два стовпці"), "@599 cols(.cards > *) = 1", "@600 cols(.cards > *) = 2"),
        check("desktop", L("900px: three columns, 40px heading", "900px: три стовпці, заголовок 40px"), "@899 cols(.cards > *) = 2", "@900 cols(.cards > *) = 3", "@900 h1 { font-size: 40px }"),
        check("gap", L("16px gaps", "Проміжки 16px"), "@600 left(.cards > :nth-child(2)) - right(.cards > :nth-child(1)) = 16"),
        check("first", L("Mobile first: no `max-width` queries", "Mobile first: без запитів `max-width`"), "css !/max-width|width\\s*<=?/"),
      ],
    }),
    cssPractice({
      slug: "responsive-nav",
      title: L("Practice: A responsive menu", "Практика: Адаптивне меню"),
      html: `<nav class="nav">
  <strong>Logo</strong>
  <input type="checkbox" id="m1" class="toggle" hidden>
  <label for="m1" class="burger">☰</label>
  <div class="links"><a href="#">Home</a><a href="#">Shop</a><a href="#">Contacts</a></div>
</nav>
<nav class="nav open">
  <strong>The same menu, opened</strong>
  <input type="checkbox" id="m2" class="toggle" hidden checked>
  <label for="m2" class="burger">☰</label>
  <div class="links"><a href="#">Home</a><a href="#">Shop</a><a href="#">Contacts</a></div>
</nav>
`,
      starter: `.nav { background: honeydew; padding: 12px; margin-bottom: 16px; }
.burger { font-size: 24px; cursor: pointer; }
`,
      solution: `.nav { background: honeydew; padding: 12px; margin-bottom: 16px; }
.burger { font-size: 24px; cursor: pointer; }
.links {
  display: none;
  flex-direction: column;
  gap: 12px;
}
.toggle:checked ~ .links { display: flex; }

@media (min-width: 600px) {
  .burger { display: none; }
  .links { display: flex; flex-direction: row; }
}
`,
      checks: [
        check("closed", L("Phone: links are hidden, the button is visible", "Телефон: посилання сховані, кнопку видно"), "@400 .nav:not(.open) .links { display: none }", "@400 .nav:not(.open) .burger { display: !none }"),
        check("open", L("Phone, checked: links are in a column", "Телефон, позначено: посилання стовпчиком"), "@400 .open .links { display: !none }", "@400 rows(.open .links a) = 3"),
        check("wide", L("From 600px: the links are in a row, the button is gone", "Від 600px: посилання в ряд, кнопки немає"), "@600 rows(.nav:not(.open) .links a) = 1", "@600 cols(.nav:not(.open) .links a) = 3", "@600 .burger { display: none }"),
        check("checked", L("Opened with `:checked`, no JavaScript", "Відкрито через `:checked`, без JavaScript"), "css /:checked/"),
      ],
    }),
    cssPractice({
      slug: "image-frames",
      title: L("Practice: Images in frames", "Практика: Картинки в рамках"),
      html: `<img class="avatar" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200'%3E%3Crect width='400' height='200' fill='teal'/%3E%3Ccircle cx='200' cy='100' r='90' fill='gold'/%3E%3C/svg%3E">
<img class="cover" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200'%3E%3Crect width='400' height='200' fill='plum'/%3E%3Ccircle cx='200' cy='100' r='90' fill='gold'/%3E%3C/svg%3E">
<img class="fluid" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200'%3E%3Crect width='400' height='200' fill='salmon'/%3E%3Ccircle cx='200' cy='100' r='90' fill='gold'/%3E%3C/svg%3E">
`,
      starter: `img { display: block; margin-bottom: 16px; }
`,
      solution: `img { display: block; margin-bottom: 16px; }
.avatar { width: 96px; height: 96px; border-radius: 50%; object-fit: cover; }
.cover { width: 300px; aspect-ratio: 1; object-fit: contain; background: black; }
.fluid { max-width: 100%; height: auto; }
`,
      checks: [
        check("avatar", L("`.avatar`: a 96px circle, the picture is cropped", "`.avatar`: коло 96px, картинку обрізано"), "width(.avatar) = 96", "height(.avatar) = 96", ".avatar { object-fit: cover; border-top-left-radius: ~50%|(4[89]|[5-9]\\d)px }"),
        check("cover", L("`.cover`: 300px wide, square (`aspect-ratio`), the whole picture is visible on black", "`.cover`: ширина 300px, квадрат (`aspect-ratio`), картинку видно цілком на чорному"), "width(.cover) = 300", "height(.cover) = 300", ".cover { object-fit: contain; background-color: black }", "css /aspect-ratio/"),
        check("fluid", L("`.fluid`: shrinks on narrow screens, keeping 2:1, but never grows over 400px", "`.fluid`: стискається на вузьких екранах зі збереженням 2:1, але не більша за 400px"), "@300 width(.fluid) <= 300", "@300 width(.fluid) = height(.fluid) * 2", "width(.fluid) = 400"),
      ],
    }),
    cssPractice({
      slug: "container-card",
      title: L("Practice: A card that knows its place", "Практика: Картка, що знає своє місце"),
      html: `<div class="layout">
  <div class="slot narrow"><article class="card"><div class="pic"></div><p>Narrow place</p></article></div>
  <div class="slot wide"><article class="card"><div class="pic"></div><p>Wide place</p></article></div>
</div>
`,
      starter: `.layout { display: grid; grid-template-columns: 200px 1fr; gap: 16px; }
.card { display: grid; gap: 12px; background: lavender; padding: 12px; }
.pic { height: 80px; background: slateblue; }
`,
      solution: `.layout { display: grid; grid-template-columns: 200px 1fr; gap: 16px; }
.card { display: grid; gap: 12px; background: lavender; padding: 12px; }
.pic { height: 80px; background: slateblue; }
.slot { container-type: inline-size; }
@container (min-width: 400px) {
  .card { grid-template-columns: 100px 1fr; }
}
`,
      checks: [
        check("container", L("`.slot` is a container", "`.slot` — контейнер"), ".slot { container-type: inline-size }"),
        check("narrow", L("In the narrow column: the picture above the text", "У вузькій колонці: картинка над текстом"), "bottom(.narrow .pic) <= top(.narrow p)"),
        check("wide", L("In the wide column: a 100px picture on the left", "У широкій колонці: картинка 100px ліворуч"), "width(.wide .pic) = 100", "right(.wide .pic) <= left(.wide p)"),
        check("small", L("When the window is 500px, both cards are columns", "Коли вікно 500px, обидві картки — стовпчики"), "@500 bottom(.wide .pic) <= top(.wide p)"),
        check("query", L("You used `@container` and no `@media`", "Використано `@container`, без `@media`"), "css /@container/", "css !/@media/"),
      ],
    }),
    quiz("responsive-quiz", L("Quiz: Responsive design", "Квіз: Адаптивний дизайн"), [
      q(
        "viewport",
        L("Why do you need `<meta name=\"viewport\">`?", "Навіщо потрібен `<meta name=\"viewport\">`?"),
        [
          L("Phones assume a wide screen", "Інакше телефон вважає екран широким"),
          L("It speeds up loading", "Він пришвидшує завантаження"),
          L("It turns on media queries", "Він вмикає медіазапити"),
          L("It's needed only for zooming", "Він потрібен лише для масштабування"),
        ],
        "a",
        L("Without it a phone lays the page out as if it were a wide screen", "Без нього телефон верстає сторінку, ніби екран широкий"),
      ),
      q(
        "mobilefirst",
        L("Which query is mobile first?", "Який запит — mobile first?"),
        [
          L("`@media (device: phone)`", "`@media (device: phone)`"),
          L("`@media (min-width: 600px)`", "`@media (min-width: 600px)`"),
          L("`@media mobile`", "`@media mobile`"),
          L("`@media (max-width: 600px)`", "`@media (max-width: 600px)`"),
        ],
        "b",
      ),
      q(
        "or",
        L("What does a comma in `@media print, (max-width: 500px)` mean?", "Що означає кома в `@media print, (max-width: 500px)`?"),
        [
          L("Not", "Не"),
          L("And", "І"),
          L("Nothing, it's an error", "Нічого, це помилка"),
          L("Or", "Або"),
        ],
        "d",
      ),
      q(
        "cq",
        L("Why is a container query better than a media query for a card?", "Чим контейнерний запит для картки кращий за медіазапит?"),
        [
          L("It's faster", "Він швидший"),
          L("It works in old browsers", "Він працює у старих браузерах"),
          L("It depends on the card's place", "Залежить від місця картки"),
          L("It knows the size of the picture", "Він знає розмір картинки"),
        ],
        "c",
        L("It depends on the card's place, not on the window", "Залежить від місця картки, а не від вікна"),
      ),
      q(
        "self",
        L("Can a container style itself in its own `@container` query?", "Чи може контейнер оформити сам себе у власному запиті `@container`?"),
        [
          L("No, only its descendants", "Ні, лише нащадків"),
          L("Only its color", "Лише колір"),
          L("Yes", "Так"),
          L("Only with a name", "Лише з ім'ям"),
        ],
        "a",
      ),
      q(
        "objectfit",
        L("A photo in a square frame is stretched. What's the fix?", "Фото у квадратній рамці розтягнуте. Як виправити?"),
        [
          L("`overflow: hidden`", "`overflow: hidden`"),
          L("`object-fit: cover`", "`object-fit: cover`"),
          L("`image-fit: crop`", "`image-fit: crop`"),
          L("`background-size: cover`", "`background-size: cover`"),
        ],
        "b",
      ),
      q(
        "cls",
        L("How do you keep the page from jumping while images load?", "Як зробити, щоб сторінка не стрибала під час завантаження зображень?"),
        [
          L("Add `loading=\"lazy\"`", "Додати `loading=\"lazy\"`"),
          L("Set `aspect-ratio` in CSS", "Задати `aspect-ratio` у CSS"),
          L("Add `display: inline`", "Додати `display: inline`"),
          L("Set `width` and `height` in the HTML", "Вказати `width` і `height` в HTML"),
        ],
        ["b", "d"],
      ),
    ]),
  ],
};
