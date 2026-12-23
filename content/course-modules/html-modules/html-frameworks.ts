import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlFrameworksModule: ModuleDef = {
  slug: "html-frameworks",
  title: L("HTML in frameworks", "HTML у фреймворках"),
  slides: [
    lecture("jsx-razor-angular", L("JSX, Razor and Angular templates", "JSX, Razor і шаблони Angular")),
    htmlPractice({
      slug: "jsx-to-html",
      title: L("Practice: What will React make?", "Практика: Що зробить React?"),
      solution: `<h2 class="title">Tents: 2</h2>
<ul>
  <li>
    <label for="t1">Nova</label>
    <input id="t1" type="checkbox" checked>
  </li>
  <li>
    <label for="t2">Luna</label>
    <input id="t2" type="checkbox" checked>
  </li>
</ul>
`,
      checks: [
        check("1", L("The heading with a class and a number", "Заголовок із класом і числом"), "h2.title ~ /^tents: 2$/i"),
        check("2", L("Two items with connected labels", "Два пункти з пов'язаними підписами"), "2 ul > li", "name(#t1) ~ /^nova$/i", "name(#t2) ~ /^luna$/i", "2 label[for]"),
        check("3", L("Both checkboxes are chosen", "Обидва прапорці вибрано"), "2 li input[type=checkbox][checked]"),
        check("4", L("No traces of JSX, no button", "Жодних слідів JSX, жодної кнопки"), "! button, [classname], [htmlfor], [key], [defaultchecked]", "ul"),
      ],
    }),
    htmlPractice({
      slug: "react-cleanup",
      title: L("Practice: Clean up after React", "Практика: Приберіть за React"),
      starter: `<div class="todo">
  <div class="input"><input placeholder="New task"></div>
  <div class="btn">Add</div>
  <div class="spinner">Loading…</div>
  <div class="list">
    <div class="item">Buy a tent <div class="x">×</div></div>
    <div class="item">Pack <div class="x">×</div></div>
  </div>
</div>
`,
      solution: `<section class="todo">
  <form>
    <label>New task <input name="task"></label>
    <button>Add</button>
  </form>
  <p role="status">Loading…</p>
  <ul>
    <li>Buy a tent <button type="button" aria-label="Delete: Buy a tent">×</button></li>
    <li>Pack <button type="button" aria-label="Delete: Pack">×</button></li>
  </ul>
</section>
`,
      checks: [
        check("1", L("A form with a named field and a submit button", "Форма з названим полем і кнопкою"), "form input[name]", "labels(form input)", "form button:not([type=button]) ~ /^add$/i"),
        check("2", L("The loading is announced", "Завантаження оголошується"), ":is([role=status], [aria-live=polite]) ~ /loading/i"),
        check("3", L("A list of two tasks", "Список із двох справ"), "2 ul > li", "li ~ /buy a tent/i"),
        check("4", L("The crosses are buttons that say what they delete", "Хрестики — кнопки, що кажуть, що видаляють"), "2 li button[type=button]", "name(li button) ~ /buy a tent/i", "name(li button) ~ /pack/i"),
        check("5", L("Not a single `div`", "Жодного `div`"), "! div", "form"),
      ],
    }),
    htmlPractice({
      slug: "razor-form",
      title: L("Practice: What will ASP.NET make?", "Практика: Що зробить ASP.NET?"),
      solution: `<form action="/Account/Login" method="post">
  <label for="Email">Your email</label>
  <input type="email" id="Email" name="Email" required aria-describedby="Email-error">
  <span id="Email-error"></span>
  <button type="submit">Log in</button>
  <input type="hidden" name="__RequestVerificationToken" value="abc">
</form>
`,
      checks: [
        check("1", L("POST to `/Account/Login`", "POST на `/Account/Login`"), "form[action=\"/Account/Login\"][method=post i] button:not([type=button])"),
        check("2", L("The field `Email` with a label", "Поле `Email` із підписом"), "input#Email[name=Email][type=email][required]", "name(#Email) ~ /^your email$/i"),
        check("3", L("The place for the error is connected", "Місце для помилки пов'язано"), "span#Email-error", "refs(#Email, aria-describedby)"),
        check("4", L("The token is hidden", "Токен приховано"), "input[type=hidden][name=\"__RequestVerificationToken\"][value=abc]"),
        check("5", L("No traces of Razor", "Жодних слідів Razor"), "source !/asp-/", "form"),
      ],
    }),
    htmlPractice({
      slug: "angular-to-html",
      title: L("Practice: What will Angular make?", "Практика: Що зробить Angular?"),
      solution: `<h2>Tents</h2>
<ul>
  <li class="sale"><a href="/tents/1">Nova</a></li>
  <li><a href="/tents/2">Luna</a></li>
</ul>
<button disabled aria-busy="true">Load</button>
`,
      checks: [
        check("1", L("The heading `Tents`", "Заголовок `Tents`"), "h2 ~ /^tents$/i"),
        check("2", L("Two links with addresses", "Два посилання з адресами"), "2 ul > li", "a[href=\"/tents/1\"] ~ /^nova$/i", "a[href=\"/tents/2\"] ~ /^luna$/i"),
        check("3", L("The class `sale` is only on the first one", "Клас `sale` — лише в першого"), "1 li.sale", "li.sale ~ /^nova$/i"),
        check("4", L("The button is disabled and busy", "Кнопка вимкнена й зайнята"), "button[disabled][aria-busy=true] ~ /^load$/i"),
      ],
    }),
    quiz("frameworks-quiz", L("Quiz: HTML in frameworks", "Квіз: HTML у фреймворках"), [
      q(
        "1",
        L("How do you write `class` in JSX?", "Як у JSX пишуть `class`?"),
        [
          L("`cssClass`", "`cssClass`"),
          L("`className`", "`className`"),
          L("`:class`", "`:class`"),
          L("`class`", "`class`"),
        ],
        "b",
      ),
      q(
        "2",
        L("What does React do with `{comment}` if it has `<script>`?", "Що зробить React із `{comment}`, якщо в ньому є `<script>`?"),
        [
          L("Throws an error", "Викине помилку"),
          L("Deletes it", "Видалить"),
          L("Shows it as text", "Покаже як текст"),
          L("Runs it", "Виконає"),
        ],
        "c",
      ),
      q(
        "3",
        L("Enter doesn't send the fields of a React component. What's the likely reason?", "Enter не надсилає поля компонента React. Яка ймовірна причина?"),
        [
          L("There's no `key`", "Немає `key`"),
          L("There's no `useState`", "Немає `useState`"),
          L("There's no `<form>` around them", "Навколо них немає `<form>`"),
          L("React doesn't support Enter", "React не підтримує Enter"),
        ],
        "c",
      ),
      q(
        "4",
        L("A component with `id=\"name\"` is on the page twice. What's wrong?", "Компонент з `id=\"name\"` є на сторінці двічі. Що не так?"),
        [
          L("The second one won't be drawn", "Другий не намалюється"),
          L("Nothing", "Нічого"),
          L("Labels lead to the wrong field", "Підписи ведуть не туди"),
          L("React will rename them", "React їх перейменує"),
        ],
        "c",
        L("Ids are repeated, and labels lead to the wrong field", "id повторюються, і підписи ведуть не до того поля"),
      ),
      q(
        "5",
        L("Which of these put out raw HTML?", "Що з цього виводить сирий HTML?"),
        [
          L("`dangerouslySetInnerHTML`", "`dangerouslySetInnerHTML`"),
          L("`@x`", "`@x`"),
          L("`{x}`", "`{x}`"),
          L("`@Html.Raw(x)`", "`@Html.Raw(x)`"),
        ],
        ["a", "d"],
      ),
    ]),
  ],
};
