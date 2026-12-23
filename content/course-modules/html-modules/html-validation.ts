import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlValidationModule: ModuleDef = {
  slug: "html-validation",
  title: L("Checking forms", "Перевірка форм"),
  slides: [
    lecture("html-validation", L("Built-in checks", "Вбудована перевірка")),
    htmlPractice({
      slug: "required-fields",
      title: L("Practice: Required fields", "Практика: Обов'язкові поля"),
      starter: `<form method="post">
  <label>Name <input name="name"></label>
  <label>Email <input name="email"></label>
  <label>Age <input name="age"></label>
  <button>Subscribe</button>
</form>
`,
      solution: `<form method="post">
  <label>Name <input name="name" required minlength="2" maxlength="40"></label>
  <label>Email <input name="email" type="email" required></label>
  <label>Age <input name="age" type="number" min="16" max="120"></label>
  <button>Subscribe</button>
</form>
`,
      checks: [
        check("1", L("The name: required, 2–40 characters", "Ім'я: обов'язкове, 2–40 символів"), "[name=name][minlength=\"2\"][maxlength=\"40\"]", "rejects([name=name], )", "accepts([name=name], Olena)"),
        check("2", L("The email is required and checked", "Пошта обов'язкова й перевіряється"), "rejects([name=email], )", "rejects([name=email], olena)", "accepts([name=email], olena@example.com)"),
        check("3", L("The age is optional, from 16 to 120", "Вік не обов'язковий, від 16 до 120"), "accepts([name=age], )", "accepts([name=age], 16)", "rejects([name=age], 15)", "rejects([name=age], 121)"),
      ],
    }),
    htmlPractice({
      slug: "pattern-codes",
      title: L("Practice: Codes and numbers", "Практика: Коди й номери"),
      starter: `<form>
  <label>Postal code <input name="zip"></label>
  <label>Phone <input name="phone" type="tel"></label>
  <label>Car number <input name="car"></label>
</form>
`,
      solution: `<form>
  <label>Postal code <input name="zip" required pattern="\\d{5}" title="Five digits"></label>
  <label>Phone <input name="phone" type="tel" pattern="\\+380\\d{9}" title="+380 and nine digits"></label>
  <label>Car number <input name="car" pattern="[A-Z]{2}\\d{4}[A-Z]{2}" title="For example, AA1234BB"></label>
</form>
`,
      checks: [
        check("1", L("The postal code: exactly 5 digits, required", "Індекс: рівно 5 цифр, обов'язковий"), "accepts([name=zip], 01001)", "rejects([name=zip], 0100)", "rejects([name=zip], 010011)", "rejects([name=zip], abcde)", "rejects([name=zip], )"),
        check("2", L("The phone: `+380` and 9 digits", "Телефон: `+380` і 9 цифр"), "accepts([name=phone], +380501112233)", "rejects([name=phone], 0501112233)", "rejects([name=phone], +38050111223)"),
        check("3", L("The car number: `AA1234BB`", "Номер авто: `AA1234BB`"), "accepts([name=car], AA1234BB)", "rejects([name=car], aa1234bb)", "rejects([name=car], AA123BB)"),
        check("4", L("Every field explains the format in `title`", "Кожне поле пояснює формат у `title`"), "input => [title]:not([title=\"\"])"),
      ],
    }),
    htmlPractice({
      slug: "draft-button",
      title: L("Practice: Three buttons, one form", "Практика: Три кнопки, одна форма"),
      starter: `<form action="/publish" method="post">
  <label>Title <input name="title" required></label>
  <button>Publish</button>
  <button>Save draft</button>
  <button>Cancel</button>
</form>
`,
      solution: `<form action="/publish" method="post">
  <label>Title <input name="title" required></label>
  <button>Publish</button>
  <button formaction="/draft" formnovalidate>Save draft</button>
  <button type="button">Cancel</button>
</form>
`,
      checks: [
        check("1", L("`Publish` sends the form as usual", "`Publish` надсилає форму як звичайно"), "form[action=\"/publish\"] button:not([formaction], [formnovalidate], [type=button], [type=reset]) ~ /^publish$/i", "button[type=button]"),
        check("2", L("`Save draft` sends to `/draft` without checking", "`Save draft` надсилає на `/draft` без перевірки"), "button[formaction=\"/draft\"][formnovalidate] ~ /^save draft$/i"),
        check("3", L("`Cancel` doesn't send", "`Cancel` не надсилає"), "button[type=button] ~ /^cancel$/i"),
      ],
    }),
    lecture("error-messages", L("Accessible error messages", "Доступні повідомлення про помилки")),
    htmlPractice({
      slug: "error-accessible",
      title: L("Practice: An error that's heard", "Практика: Помилка, яку чути"),
      starter: `<form novalidate>
  <div class="summary">
    <ul>
      <li>Enter your name</li>
      <li>The email has no @</li>
    </ul>
  </div>

  <label for="name">Name</label>
  <input id="name" name="name" class="red">
  <p class="error">Enter your name</p>

  <label for="email">Email</label>
  <input id="email" name="email" type="email" class="red" value="olena.example.com">
  <p class="error">The email has no @</p>
</form>
`,
      solution: `<form novalidate>
  <div class="summary" role="alert">
    <ul>
      <li><a href="#name">Enter your name</a></li>
      <li><a href="#email">The email has no @</a></li>
    </ul>
  </div>

  <label for="name">Name</label>
  <input id="name" name="name" class="red" aria-invalid="true" aria-describedby="name-error">
  <p class="error" id="name-error">Enter your name</p>

  <label for="email">Email</label>
  <input id="email" name="email" type="email" class="red" value="olena.example.com" aria-invalid="true" aria-describedby="email-error">
  <p class="error" id="email-error">The email has no @</p>
</form>
`,
      checks: [
        check("1", L("Both fields are invalid for a screen reader", "Обидва поля помилкові для екранного читача"), "input => [aria-invalid=true]"),
        check("2", L("Each error is connected to its field", "Кожну помилку пов'язано з полем"), "input => [aria-describedby]", "refs(input, aria-describedby)", "p.error => [id]"),
        check("3", L("The summary is announced right away", "Підсумок оголошується одразу"), ".summary[role=alert]"),
        check("4", L("Its items are links to the fields", "Його пункти — посилання на поля"), "li > a[href=\"#name\"]", "li > a[href=\"#email\"]", "refs(li a, href)"),
      ],
    }),
    htmlPractice({
      slug: "password-form",
      title: L("Practice: A new password", "Практика: Новий пароль"),
      solution: `<form action="/password" method="post">
  <label for="current">Current password</label>
  <input id="current" name="current" type="password" autocomplete="current-password" required>

  <label for="new">New password</label>
  <input id="new" name="new" type="password" autocomplete="new-password" required minlength="8" aria-describedby="new-hint">
  <p id="new-hint">At least 8 characters</p>

  <button>Change</button>
</form>
`,
      checks: [
        check("1", L("POST to `/password` with a button", "POST на `/password` із кнопкою"), "form[action=\"/password\"][method=post i] button:not([type=button])"),
        check("2", L("Two required password fields with names and labels", "Два обов'язкові поля пароля з назвами й підписами"), "2 input[type=password][required][name]", "labels(input[type=password])"),
        check("3", L("The browser knows which is which", "Браузер розуміє, де який"), "[autocomplete=current-password] >> [autocomplete=new-password]"),
        check("4", L("The new one has at least 8 characters", "У новому щонайменше 8 символів"), "[autocomplete=new-password][minlength=\"8\"]"),
        check("5", L("The hint is visible and connected", "Підказка видима й пов'язана"), "refs([autocomplete=new-password], aria-describedby)", "p, small, span, div ~ /8/"),
      ],
    }),
    quiz("validation-quiz", L("Quiz: Checking forms", "Квіз: Перевірка форм"), [
      q(
        "1",
        L("Is built-in validation enough for security?", "Чи досить вбудованої перевірки для безпеки?"),
        [
          L("No", "Ні"),
          L("Yes, in modern browsers", "Так, у сучасних браузерах"),
          L("Yes, with POST", "Так, із POST"),
          L("Yes, with `required`", "Так, із `required`"),
        ],
        "a",
        L("No: the server must check everything again", "Ні: сервер має перевірити все знову"),
      ),
      q(
        "2",
        L("The field has `pattern=\"\\d{5}\"`. Which value passes?", "Поле має `pattern=\"\\d{5}\"`. Яке значення пройде?"),
        [
          L("An empty one", "Порожнє"),
          L("`01001`", "`01001`"),
          L("`0100a`", "`0100a`"),
          L("`010011`", "`010011`"),
        ],
        ["a", "b"],
      ),
      q(
        "3",
        L("How do you make a button save a draft without checks?", "Як зробити, щоб кнопка зберігала чернетку без перевірки?"),
        [
          L("`type=\"button\"`", "`type=\"button\"`"),
          L("`disabled`", "`disabled`"),
          L("`formnovalidate` on the button", "`formnovalidate` на кнопці"),
          L("`novalidate` on the field", "`novalidate` на полі"),
        ],
        "c",
      ),
      q(
        "4",
        L("What does `aria-describedby` do for a field?", "Що робить `aria-describedby` для поля?"),
        [
          L("Replaces the label", "Замінює підпис"),
          L("Checks the value", "Перевіряє значення"),
          L("Shows a tooltip", "Показує спливну підказку"),
          L("Links a hint to it", "Пов'язує з ним підказку"),
        ],
        "d",
        L("Reads the hint or the error after the field's name", "Читає підказку чи помилку після назви поля"),
      ),
      q(
        "5",
        L("Which error text is the best?", "Який текст помилки найкращий?"),
        [
          L("`Error!`", "`Помилка!`"),
          L("`You're wrong again`", "`Ви знову помилилися`"),
          L("`Enter the date in the future`", "`Вкажіть дату в майбутньому`"),
          L("`Invalid input`", "`Некоректне введення`"),
        ],
        "c",
      ),
      q(
        "6",
        L("Why is a red border alone bad?", "Чим погана сама червона рамка?"),
        [
          L("Red is too bright", "Червоний заяскравий"),
          L("Borders break the layout", "Рамки ламають розкладку"),
          L("Not everyone will notice it", "Її помітять не всі"),
          L("It's forbidden by the standard", "Її забороняє стандарт"),
        ],
        "c",
        L("Color-blind people and screen readers won't notice it", "Її не помітять люди з дальтонізмом та екранні читачі"),
      ),
      q(
        "7",
        L("When does `:user-invalid` work?", "Коли спрацьовує `:user-invalid`?"),
        [
          L("After the person used the field", "Після дій людини з полем"),
          L("Right after the page loads", "Одразу після завантаження"),
          L("Only after the server answers", "Лише після відповіді сервера"),
          L("Only for `required`", "Лише для `required`"),
        ],
        "a",
        L("After the person has interacted with the field", "Після того, як людина взаємодіяла з полем"),
      ),
    ]),
  ],
};
