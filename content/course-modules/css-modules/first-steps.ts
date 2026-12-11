import type { ModuleDef } from "../types";
import { check, cssPractice, L, lecture, q, quiz } from "./shared";

export const firstStepsModule: ModuleDef = {
  slug: "first-steps",
  title: L("First steps", "Перші кроки"),
  slides: [
    lecture("what-is-css", L("What CSS does", "Що робить CSS")),
    lecture("syntax-errors", L("Syntax, comments and broken rules", "Синтаксис, коментарі та зламані правила")),
    cssPractice({
      slug: "first-rule",
      title: L("Practice: Your first rules", "Практика: Перші правила"),
      html: `<h1>Hello, CSS!</h1>
<p>This is my first stylesheet.</p>
<p>It already looks better.</p>
`,
      starter: `h1 {

}
`,
      solution: `body {
  background-color: ivory;
}
h1 {
  color: teal;
  text-align: center;
}
p {
  color: dimgray;
  font-size: 18px;
}
`,
      checks: [
        check("bg", L("The page background is `ivory`", "Тло сторінки `ivory`"), "body { background-color: ivory }"),
        check("h1", L("The heading is `teal` and centered", "Заголовок кольору `teal` і по центру"), "h1 { color: teal; text-align: center }"),
        check("p", L("Paragraphs are `dimgray`, 18px", "Абзаци кольору `dimgray`, 18px"), "p { color: dimgray; font-size: 18px }"),
      ],
    }),
    cssPractice({
      slug: "broken-sheet",
      title: L("Practice: Fix a broken stylesheet", "Практика: Полагодьте зламану таблицю"),
      html: `<h1>Menu</h1>
<p>Soup of the day</p>
<a href="#">Book a table</a>
`,
      starter: `// heading
h1 {
  color: crimson
  font-size: 40px;
}

p {
  colour: navy;
  font-size: 20;
}

a {
  color; green;
  text-decoration: none;
}
`,
      solution: `/* heading */
h1 {
  color: crimson;
  font-size: 40px;
}

p {
  color: navy;
  font-size: 20px;
}

a {
  color: green;
  text-decoration: none;
}
`,
      checks: [
        check("h1", L("The heading is `crimson` and 40px", "Заголовок `crimson`, 40px"), "h1 { color: crimson; font-size: 40px }"),
        check("p", L("The paragraph is `navy` and 20px", "Абзац `navy`, 20px"), "p { color: navy; font-size: 20px }"),
        check("a", L("The link is `green` and not underlined", "Посилання `green` і без підкреслення"), "a { color: green; text-decoration-line: none }"),
      ],
    }),
    quiz("first-steps-quiz", L("Quiz: First steps", "Квіз: Перші кроки"), [
      q(
        "selector",
        L("What is `h1` in this rule?\n\n```css\nh1 { color: teal; }\n```", "Чим є `h1` у цьому правилі?\n\n```css\nh1 { color: teal; }\n```"),
        [
          L("A property", "Властивістю"),
          L("A declaration", "Оголошенням"),
          L("A selector", "Селектором"),
          L("A value", "Значенням"),
        ],
        "c",
      ),
      q(
        "semicolon",
        L("What will the paragraph look like?\n\n```css\np {\n  color: red\n  font-size: 30px;\n}\n```", "Який вигляд матиме абзац?\n\n```css\np {\n  color: red\n  font-size: 30px;\n}\n```"),
        [
          L("Red, default size", "Червоний, звичайного розміру"),
          L("Red, 30px", "Червоний, 30px"),
          L("As if the rule were empty", "Так, ніби правило порожнє"),
          L("The page shows an error", "Сторінка покаже помилку"),
        ],
        "c",
      ),
      q(
        "unknown",
        L("What does the browser do with a property it doesn't know?", "Що браузер робить із невідомою властивістю?"),
        [
          L("Skips the whole rule", "Пропускає все правило"),
          L("Skips that declaration and goes on", "Пропускає це оголошення та йде далі"),
          L("Shows an error to the user", "Показує користувачеві помилку"),
          L("Skips the whole file", "Пропускає весь файл"),
        ],
        "b",
      ),
      q(
        "comment",
        L("Which one is a CSS comment?", "Що з цього — коментар у CSS?"),
        [
          L("`// note`", "`// note`"),
          L("`<!-- note -->`", "`<!-- note -->`"),
          L("`/* note */`", "`/* note */`"),
          L("`# note`", "`# note`"),
        ],
        "c",
      ),
      q(
        "link",
        L("What is the usual way to add CSS to a site?", "Як зазвичай додають CSS до сайту?"),
        [
          L("`<link rel=\"stylesheet\" href=\"style.css\">`", "`<link rel=\"stylesheet\" href=\"style.css\">`"),
          L("A `style` attribute on every element", "Атрибут `style` в кожному елементі"),
          L("`<css src=\"style.css\">`", "`<css src=\"style.css\">`"),
          L("`<script src=\"style.css\">`", "`<script src=\"style.css\">`"),
        ],
        "a",
      ),
      q(
        "ua",
        L("Why do links look blue on a page without any CSS?", "Чому посилання сині на сторінці без CSS?"),
        [
          L("The browser has its own default stylesheet", "У браузера є власна таблиця стилів"),
          L("The page inherits the operating system's colors", "Сторінка успадковує кольори системи"),
          L("Blue is part of the HTML standard's `href`", "Синій задає атрибут `href`"),
          L("It's an error", "Це помилка"),
        ],
        "a",
      ),
    ]),
  ],
};
