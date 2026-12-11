import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const selectorsModule: ModuleDef = {
  slug: "selectors",
  title: L("Selectors", "Селектори"),
  slides: [
    lecture("basic-selectors", L("Types, classes and combinators", "Теги, класи та комбінатори")),
    lecture("attribute-pseudo", L("Attributes, pseudo-classes and pseudo-elements", "Атрибути, псевдокласи та псевдоелементи")),
    cssPractice({
      slug: "class-power",
      title: L("Practice: Style with classes", "Практика: Оформлення класами"),
      html: `<a class="btn primary" href="#">Save</a>
<a class="btn danger" href="#">Delete</a>
<a class="btn" href="#">Cancel</a>
<p>Read the <a class="primary" href="#">help page</a>.</p>
`,
      solution: `.btn {
  color: white;
  background-color: gray;
  font-weight: bold;
  text-decoration: none;
}
.btn.primary {
  background-color: seagreen;
}
.btn.danger {
  background-color: crimson;
}
`,
      checks: [
        check("common", L("Every `.btn` has bold white text without an underline", "Кожна `.btn`: жирний білий текст без підкреслення"), ".btn { color: white; font-weight: 700; text-decoration-line: none }"),
        check("plain", L("A plain `.btn` has a `gray` background", "Звичайна `.btn` має тло `gray`"), ".btn:not(.primary):not(.danger) { background-color: gray }"),
        check("colors", L("Primary is `seagreen`, danger is `crimson`", "Primary — `seagreen`, danger — `crimson`"), ".btn.primary { background-color: seagreen }", ".btn.danger { background-color: crimson }"),
        check("help", L("The help link has no background", "Посилання на довідку без тла"), "p a { background-color: transparent; text-decoration-line: underline }"),
      ],
    }),
    cssPractice({
      slug: "menu-combinators",
      title: L("Practice: Combinators in a menu", "Практика: Комбінатори в меню"),
      html: `<nav class="menu">
  <a href="#">Home</a>
  <ul>
    <li><a href="#">Shirts</a></li>
    <li><a href="#">Shoes</a></li>
    <li><a href="#">Hats</a></li>
  </ul>
</nav>
<p>See also <a href="#">our blog</a>.</p>
`,
      solution: `.menu a {
  color: darkgreen;
}
.menu > a {
  font-weight: bold;
}
.menu li + li {
  border-top: 1px solid silver;
}
`,
      checks: [
        check("inside", L("Links inside the menu are `darkgreen`", "Посилання в меню `darkgreen`"), ".menu a { color: darkgreen }"),
        check("outside", L("The blog link keeps its default color", "Посилання на блог зберігає типовий колір"), "p a { color: !darkgreen }"),
        check("direct", L("Only the menu's direct child link is bold", "Жирне лише посилання — пряма дитина меню"), ".menu > a { font-weight: 700 }", ".menu li a { font-weight: 400 }"),
        check("between", L("A 1px solid `silver` line between the items (none above the first)", "Лінія 1px solid `silver` між пунктами (над першим немає)"), ".menu li + li { border-top-width: 1px; border-top-style: solid; border-top-color: silver }", ".menu li:first-child { border-top-style: none }"),
      ],
    }),
    cssPractice({
      slug: "zebra-table",
      title: L("Practice: A zebra table", "Практика: Таблиця-зебра"),
      html: `<table>
  <tbody>
    <tr><td>1</td><td>Anna</td><td>92</td></tr>
    <tr><td>2</td><td>Ben</td><td>88</td></tr>
    <tr><td>3</td><td>Clara</td><td>85</td></tr>
    <tr><td>4</td><td>Danylo</td><td>79</td></tr>
    <tr><td>5</td><td>Eva</td><td>71</td></tr>
    <tr><td>6</td><td>Total</td><td>83</td></tr>
  </tbody>
</table>
`,
      solution: `tr:nth-child(even) {
  background-color: whitesmoke;
}
tr:nth-child(-n + 3) {
  color: green;
}
tr:last-child {
  font-weight: bold;
}
td:last-child {
  text-align: right;
}
`,
      checks: [
        check("even", L("Even rows are `whitesmoke`, odd rows have no background", "Парні рядки `whitesmoke`, непарні без тла"), "tr:nth-child(even) { background-color: whitesmoke }", "tr:nth-child(odd) { background-color: transparent }"),
        check("top", L("The text of the first three rows is `green`", "Текст перших трьох рядків `green`"), "tr:nth-child(-n + 3) { color: green }", "tr:nth-child(n + 4) { color: !green }"),
        check("last", L("The last row is bold", "Останній рядок жирний"), "tr:last-child { font-weight: 700 }", "tr:first-child { font-weight: 400 }"),
        check("right", L("The last cell of each row is aligned right", "Остання клітинка кожного рядка вирівняна праворуч"), "td:last-child { text-align: right }", "td:first-child { text-align: !right }"),
      ],
    }),
    cssPractice({
      slug: "smart-links",
      title: L("Practice: Smart links", "Практика: Розумні посилання"),
      html: `<ul>
  <li><a href="/about">About us</a></li>
  <li><a href="/files/price.pdf">Price list</a></li>
  <li><a href="https://example.com">Our partner</a></li>
  <li><a href="mailto:hi@example.com">Write to us</a></li>
</ul>
`,
      solution: `a[href$=".pdf"]::after {
  content: " (PDF)";
  color: crimson;
}
a[href^="https"]::after {
  content: " ↗";
}
a[href^="mailto:"] {
  font-style: italic;
}
`,
      checks: [
        check("pdf", L("Links to PDF files end with ` (PDF)` in `crimson`", "Посилання на PDF закінчуються на ` (PDF)` кольору `crimson`"), "a[href$=\".pdf\"]::after { content: \" (PDF)\"; color: crimson }"),
        check("ext", L("Links that start with `https` end with ` ↗`", "Посилання, що починаються з `https`, закінчуються на ` ↗`"), "a[href^=\"https\"]::after { content: \" ↗\" }"),
        check("mail", L("The email link is italic", "Поштове посилання курсивом"), "a[href^=\"mailto\"] { font-style: italic }"),
        check("plain", L("The About link has no marks", "Посилання About без позначок"), "a[href=\"/about\"]::after { content: none }", "a[href=\"/about\"] { font-style: normal }"),
        check("attr", L("You used attribute selectors", "Використано селектори атрибутів"), "css /\\[href/"),
      ],
    }),
    quiz("selectors-quiz", L("Quiz: Selectors", "Квіз: Селектори"), [
      q(
        "space",
        L("What does `.card .title` find?", "Що знайде `.card .title`?"),
        [
          L("An element with both classes", "Елемент з обома класами"),
          L("Every `.card` and every `.title`", "Кожен `.card` і кожен `.title`"),
          L("A `.title` anywhere inside a `.card`", "`.title` будь-де всередині `.card`"),
          L("A `.card` that contains a `.title`", "`.card`, що містить `.title`"),
        ],
        "c",
      ),
      q(
        "child",
        L("Which links does `nav > a` style?", "Які посилання оформить `nav > a`?"),
        [
          L("All links inside `nav`", "Усі посилання всередині `nav`"),
          L("The first link of `nav`", "Перше посилання в `nav`"),
          L("Direct children of `nav`", "Прямих дітей `nav`"),
          L("Links right after `nav`", "Посилання одразу після `nav`"),
        ],
        "c",
      ),
      q(
        "nth",
        L("The second child of `div` is an `h2`, the third is the first `p`. What does `p:nth-child(2)` find?", "Друга дитина `div` — `h2`, третя — перший `p`. Що знайде `p:nth-child(2)`?"),
        [
          L("Nothing", "Нічого"),
          L("The second `p`", "Другий `p`"),
          L("The first `p`", "Перший `p`"),
          L("The `h2`", "The `h2`"),
        ],
        "a",
      ),
      q(
        "minusn",
        L("Which items does `li:nth-child(-n + 2)` find?", "Які пункти знайде `li:nth-child(-n + 2)`?"),
        [
          L("The last two", "Останні два"),
          L("All except the first two", "Усі, крім перших двох"),
          L("The first two", "Перші два"),
          L("Every second one", "Кожен другий"),
        ],
        "c",
      ),
      q(
        "pdf",
        L("Which selector finds links to PDF files?", "Який селектор знайде посилання на файли PDF?"),
        [
          L("`a[href^=\".pdf\"]`", "`a[href^=\".pdf\"]`"),
          L("`a[href=\".pdf\"]`", "`a[href=\".pdf\"]`"),
          L("`a[href$=\".pdf\"]`", "`a[href$=\".pdf\"]`"),
          L("`a:pdf`", "`a:pdf`"),
        ],
        "c",
      ),
      q(
        "content",
        L("A `::before` doesn't appear. What is most likely missing?", "`::before` не з'являється. Чого найімовірніше бракує?"),
        [
          L("`display: block`", "`display: block`"),
          L("`width`", "`width`"),
          L("`content`", "`content`"),
          L("`position: absolute`", "`position: absolute`"),
        ],
        "c",
      ),
      q(
        "has",
        L("What does `.card:has(img)` style?", "Що оформлює `.card:has(img)`?"),
        [
          L("Cards without images", "Картки без зображень"),
          L("Images inside cards", "Зображення в картках"),
          L("Cards right before an image", "Картки перед зображенням"),
          L("Cards that contain an image", "Картки, що містять зображення"),
        ],
        "d",
      ),
      q(
        "where",
        L("How is `:where(.a, .b)` different from `:is(.a, .b)`?", "Чим `:where(.a, .b)` відрізняється від `:is(.a, .b)`?"),
        [
          L("It works only with ids", "Працює лише з id"),
          L("It adds no specificity", "Не додає специфічності"),
          L("It needs JavaScript", "Потребує JavaScript"),
          L("It matches parents", "Знаходить батьків"),
        ],
        "b",
      ),
    ]),
  ],
};
