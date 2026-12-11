import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlContentModelModule: ModuleDef = {
  slug: "html-content-model",
  title: L("What goes inside what", "Що всередині чого"),
  slides: [
    lecture("content-categories", L("Categories of content", "Категорії вмісту")),
    htmlPractice({
      slug: "model-paragraphs",
      title: L("Practice: A paragraph that's too small", "Практика: Затісний абзац"),
      starter: `<p>
  <h2>Rovers</h2>
  <span>There are two of them on Mars now:</span>
  <ul>
    <li>Curiosity</li>
    <li>Perseverance</li>
  </ul>
  <span>
    <figure>
      <img src="rover.jpg" alt="A rover among rocks">
      <figcaption>Perseverance</figcaption>
    </figure>
  </span>
</p>
`,
      solution: `<h2>Rovers</h2>
<p>There are two of them on Mars now:</p>
<ul>
  <li>Curiosity</li>
  <li>Perseverance</li>
</ul>
<figure>
  <img src="rover.jpg" alt="A rover among rocks">
  <figcaption>Perseverance</figcaption>
</figure>
`,
      checks: [
        check("1", L("The heading and the paragraph are side by side", "Заголовок і абзац стоять поруч"), "h2 + p ~ /there are two of them/i"),
        check("2", L("A list after the paragraph", "Список після абзацу"), "2 p + ul > li"),
        check("3", L("A figure with a caption", "Figure з підписом"), "ul + figure > img + figcaption ~ /^perseverance$/i"),
        check("4", L("Exactly one paragraph, no `span`", "Рівно один абзац, без `span`"), "1 p", "! span"),
      ],
    }),
    htmlPractice({
      slug: "model-card-link",
      title: L("Practice: A card inside out", "Практика: Картка навиворіт"),
      starter: `<a href="/nova">
  <article>
    <h3>Nova</h3>
    <p>A tent for two</p>
    <button type="button">Compare</button>
  </article>
</a>
`,
      solution: `<article>
  <h3><a href="/nova">Nova</a></h3>
  <p>A tent for two</p>
  <button type="button">Compare</button>
</article>
`,
      checks: [
        check("1", L("The link is inside the heading", "Посилання — всередині заголовка"), "article > h3 > a[href=\"/nova\"] ~ /^nova$/i"),
        check("2", L("The paragraph and the button are beside it", "Абзац і кнопка — поруч"), "article > p ~ /tent for two/i", "article > button ~ /^compare$/i"),
        check("3", L("The only link", "Єдине посилання"), "1 a", "! a article"),
      ],
    }),
    htmlPractice({
      slug: "model-buttons",
      title: L("Practice: What's in a button?", "Практика: Що в кнопці?"),
      starter: `<button type="button">
  <h2>Report</h2>
  <img src="download.svg">
  <div>Download report</div>
  <ul>
    <li>PDF</li>
    <li>2 MB</li>
  </ul>
</button>
`,
      solution: `<h2>Report</h2>
<button type="button">
  <img src="download.svg" alt="">
  Download report
</button>
<ul>
  <li>PDF</li>
  <li>2 MB</li>
</ul>
`,
      checks: [
        check("1", L("The button's name is `Download report`", "Назва кнопки — `Download report`"), "name(button) ~ /^download report$/i"),
        check("2", L("The icon in it is silent", "Піктограма в ній мовчить"), "button img[alt=\"\"]"),
        check("3", L("The heading comes before the button, the list after it", "Заголовок — перед кнопкою, список — після"), "h2 >> button", "button >> ul", "2 ul > li"),
      ],
    }),
    htmlPractice({
      slug: "model-dl-table",
      title: L("Practice: Lists and tables inside", "Практика: Нутрощі списків і таблиць"),
      starter: `<dl>
  <h4>Weight</h4>
  <p>900 g</p>
  <h4>People</h4>
  <p>2</p>
</dl>
<table>
  <tr><th scope="col">Size</th><th scope="col">Price</th></tr>
  <tr><td>S</td><td>$99</td></tr>
  <tr>Prices with VAT</tr>
  <caption>Prices</caption>
</table>
`,
      solution: `<dl>
  <dt>Weight</dt>
  <dd>900 g</dd>
  <dt>People</dt>
  <dd>2</dd>
</dl>
<table>
  <caption>Prices</caption>
  <thead>
    <tr><th scope="col">Size</th><th scope="col">Price</th></tr>
  </thead>
  <tbody>
    <tr><td>S</td><td>$99</td></tr>
  </tbody>
  <tfoot>
    <tr><td colspan="2">Prices with VAT</td></tr>
  </tfoot>
</table>
`,
      checks: [
        check("1", L("The list of descriptions: two terms, two descriptions", "Список описів: два терміни, два описи"), "2 dl > dt", "2 dl > dd", "dt ~ /^weight$/i"),
        check("2", L("The caption comes first", "Назва таблиці — першою"), "table > caption:first-child ~ /^prices$/i"),
        check("3", L("The note is in a footer over two columns", "Примітка — в підвалі на дві колонки"), "tfoot td[colspan=\"2\"] ~ /prices with vat/i", "grid(table, 2x3)"),
      ],
    }),
    quiz("model-quiz", L("Quiz: What goes inside what", "Квіз: Що всередині чого"), [
      q(
        "1",
        L("What may be inside `<p>`?", "Що може бути всередині `<p>`?"),
        [
          L("`<button>`", "`<button>`"),
          L("`<ul>`", "`<ul>`"),
          L("`<img>`", "`<img>`"),
          L("`<h2>`", "`<h2>`"),
        ],
        ["a", "c"],
      ),
      q(
        "2",
        L("Why is `<p><a><h2>` wrong if `<div><a><h2>` is right?", "Чому `<p><a><h2>` — помилка, якщо `<div><a><h2>` — правильно?"),
        [
          L("A link can't be in a paragraph", "Посилання не може бути в абзаці"),
          L("There's no difference, both are wrong", "Різниці немає, обидва неправильні"),
          L("A link inherits the rules of its parent", "Посилання успадковує правила батька"),
          L("`h2` must be the first", "`h2` має бути першим"),
        ],
        "c",
      ),
      q(
        "3",
        L("What can't be in `<button>`?", "Чого не може бути в `<button>`?"),
        [
          L("`<input>`", "`<input>`"),
          L("`<div>`", "`<div>`"),
          L("`<svg>`", "`<svg>`"),
          L("`<span>`", "`<span>`"),
        ],
        ["a", "b"],
      ),
      q(
        "4",
        L("Which tree will the browser build?\n\n```html\n<p>A<ul><li>B</li></ul>C</p>\n```", "Яке дерево збудує браузер?\n\n```html\n<p>A<ul><li>B</li></ul>C</p>\n```"),
        [
          L("`p`, `ul`, the text `C`, an empty `p`", "`p`, `ul`, текст `C`, порожній `p`"),
          L("Only `p`", "Лише `p`"),
          L("`p` with `ul` inside", "`p` з `ul` всередині"),
          L("`p`, `ul`, `p` with the text `C`", "`p`, `ul`, `p` з текстом `C`"),
        ],
        "a",
      ),
      q(
        "5",
        L("A heading inside `<summary>`. Is it allowed?", "Заголовок усередині `<summary>`. Чи можна?"),
        [
          L("No", "Ні"),
          L("Only with `role`", "Лише з `role`"),
          L("Only `h1`", "Лише `h1`"),
          L("Yes", "Так"),
        ],
        "d",
      ),
      q(
        "6",
        L("Which wrapper may stand between `<ul>` and `<li>`?", "Яка обгортка може стояти між `<ul>` і `<li>`?"),
        [
          L("`<div>`", "`<div>`"),
          L("`<span>`", "`<span>`"),
          L("`<section>`", "`<section>`"),
          L("None", "Жодна"),
        ],
        "d",
      ),
    ]),
  ],
};
