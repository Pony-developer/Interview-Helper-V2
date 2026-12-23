import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlFormsAdvancedModule: ModuleDef = {
  slug: "html-forms-advanced",
  title: L("Forms: advanced", "Форми: поглиблено"),
  slides: [
    lecture("forms-beyond", L("Fields outside a form and other tricks", "Поля поза формою та інші прийоми")),
    htmlPractice({
      slug: "form-attribute",
      title: L("Practice: A form in a table", "Практика: Форма в таблиці"),
      starter: `<form id="edit">
  <input type="hidden" name="id" value="7">
</form>

<table>
  <tr>
    <td><input name="name" value="Nova"></td>
    <td><input name="price" type="number" value="149"></td>
    <td><button>Save</button></td>
  </tr>
</table>
`,
      solution: `<form id="edit" action="/save" method="post">
  <input type="hidden" name="id" value="7">
</form>

<table>
  <tr>
    <td><input name="name" value="Nova" form="edit" aria-label="Name"></td>
    <td><input name="price" type="number" value="149" form="edit" aria-label="Price"></td>
    <td><button form="edit">Save</button></td>
  </tr>
</table>
`,
      checks: [
        check("1", L("The form is sent to `/save` with POST", "Форма надсилається на `/save` через POST"), "form#edit[action=\"/save\"][method=post i]"),
        check("2", L("The fields in the table belong to it", "Поля в таблиці належать їй"), "sends(form, id=7&name=Nova&price=149)"),
        check("3", L("The button sends this form", "Кнопка надсилає саме цю форму"), "td button[form=edit]:not([type=button])"),
        check("4", L("The fields have names", "Поля мають назви"), "td input[aria-label=\"Name\" i]", "td input[aria-label=\"Price\" i]"),
      ],
    }),
    htmlPractice({
      slug: "multi-submit",
      title: L("Practice: Which button was pressed?", "Практика: Яку кнопку натиснули?"),
      starter: `<form>
  <label>Reason <input name="reason"></label>
  <button>Spam</button>
  <button>Reject</button>
  <button>Approve</button>
</form>
`,
      solution: `<form action="/moderate" method="post">
  <input type="hidden" name="comment" value="42">
  <label>Reason <input name="reason" required></label>
  <button name="decision" value="approve" formnovalidate>Approve</button>
  <button name="decision" value="reject">Reject</button>
  <button name="decision" value="spam" formnovalidate>Spam</button>
</form>
`,
      checks: [
        check("1", L("POST to `/moderate` with the hidden comment", "POST на `/moderate` із прихованим коментарем"), "form[action=\"/moderate\"][method=post i] input[type=hidden][name=comment][value=\"42\"]"),
        check("2", L("Three buttons send `decision`", "Три кнопки надсилають `decision`"), "3 button[name=decision]", "button[value=approve] ~ /^approve$/i", "button[value=reject] ~ /^reject$/i", "button[value=spam] ~ /^spam$/i"),
        check("3", L("`Approve` is the first", "`Approve` — перша"), "button[value=approve] >> button[value=reject]", "button[value=approve] >> button[value=spam]"),
        check("4", L("Only `Reject` checks the reason", "Причину перевіряє лише `Reject`"), "input[name=reason][required]", "button[value=approve][formnovalidate]", "button[value=spam][formnovalidate]", "button[value=reject]:not([formnovalidate])"),
      ],
    }),
    htmlPractice({
      slug: "wizard-steps",
      title: L("Practice: A form in steps", "Практика: Форма з кроків"),
      solution: `<form action="/register" method="post">
  <fieldset>
    <legend>Step 1 of 2: You</legend>
    <label>Name <input name="name" autocomplete="name" required></label>
    <button type="button">Next</button>
  </fieldset>
  <fieldset hidden disabled>
    <legend>Step 2 of 2: Company</legend>
    <label>Company <input name="company" autocomplete="organization" required></label>
    <button>Register</button>
  </fieldset>
</form>
`,
      checks: [
        check("1", L("Two steps are named groups of one form", "Два кроки — названі групи однієї форми"), "2 form[action=\"/register\"][method=post i] > fieldset > legend:first-child", "legend ~ /^step 1 of 2/i", "legend ~ /^step 2 of 2/i"),
        check("2", L("The second step is hidden and switched off", "Другий крок сховано й вимкнено"), "fieldset + fieldset[hidden][disabled] input[name=company][required]"),
        check("3", L("`Next` sends nothing", "`Next` нічого не надсилає"), "fieldset:first-of-type button[type=button] ~ /^next$/i"),
        check("4", L("`Register` sends the form", "`Register` надсилає форму"), "fieldset + fieldset button:not([type=button]) ~ /^register$/i"),
        check("5", L("The fields have labels; as it stands, only the name is sent", "Поля мають підписи; як є, надсилається лише ім'я"), "labels(input)", "sends(form, name=)"),
      ],
    }),
    htmlPractice({
      slug: "order-rows",
      title: L("Practice: Rows of an order", "Практика: Рядки замовлення"),
      starter: `<form>

</form>
`,
      solution: `<form>
  <fieldset>
    <legend>Product 1</legend>
    <label>Code <input name="items[0].sku" value="nova" readonly></label>
    <label>Quantity <input name="items[0].count" type="number" min="1" value="1"></label>
  </fieldset>
  <fieldset>
    <legend>Product 2</legend>
    <label>Code <input name="items[1].sku" value="boots" readonly></label>
    <label>Quantity <input name="items[1].count" type="number" min="1" value="2"></label>
  </fieldset>
</form>
`,
      checks: [
        check("1", L("Two groups: `Product 1` and `Product 2`", "Дві групи: `Product 1` і `Product 2`"), "2 fieldset > legend", "legend ~ /^product 2$/i"),
        check("2", L("The form sends both products", "Форма надсилає обидва товари"), "sends(form, items[0].sku=nova&items[0].count=1&items[1].sku=boots&items[1].count=2)"),
        check("3", L("The codes are read-only", "Коди лише для читання"), "2 input[name$=\".sku\"][readonly]"),
        check("4", L("The quantity is from 1", "Кількість — від 1"), "rejects([name=\"items[0].count\"], 0)", "rejects([name=\"items[1].count\"], 1.5)", "accepts([name=\"items[1].count\"], 3)"),
        check("5", L("Labels everywhere", "Підписи всюди"), "labels(input)"),
      ],
    }),
    htmlPractice({
      slug: "radio-cards",
      title: L("Practice: Plans as cards", "Практика: Тарифи-картки"),
      starter: `<form>

</form>
`,
      solution: `<form>
  <fieldset>
    <legend>Plan</legend>
    <label>
      <input type="radio" name="plan" value="free">
      <strong>Free</strong> $0 <small>per month</small>
    </label>
    <label>
      <input type="radio" name="plan" value="pro" checked>
      <strong>Pro</strong> $9 <small>per month</small>
    </label>
    <label>
      <input type="radio" name="plan" value="team">
      <strong>Team</strong> $29 <small>per month</small>
    </label>
  </fieldset>
</form>
`,
      checks: [
        check("1", L("A group `Plan` of three cards", "Група `Plan` із трьох карток"), "fieldset > legend ~ /^plan$/i", "3 fieldset label > input[type=radio][name=plan]"),
        check("2", L("The names and the prices are in the cards", "Назви й ціни — в картках"), "label strong ~ /^free$/i", "label ~ /pro.*\\$9/i", "label ~ /team.*\\$29/i"),
        check("3", L("The explanations are small print", "Пояснення — дрібним шрифтом"), "3 label small"),
        check("4", L("`Pro` is sent", "Надсилається `Pro`"), "sends(form, plan=pro)"),
      ],
    }),
    quiz("forms-advanced-quiz", L("Quiz: Forms: advanced", "Квіз: Форми: поглиблено"), [
      q(
        "1",
        L("How do you connect a button that's outside a form?", "Як пов'язати кнопку, що стоїть поза формою?"),
        [
          L("`form=\"id\"`", "`form=\"id\"`"),
          L("`for=\"id\"`", "`for=\"id\"`"),
          L("It's impossible", "Ніяк"),
          L("`name=\"id\"`", "`name=\"id\"`"),
        ],
        "a",
      ),
      q(
        "2",
        L("Which button does Enter in a field press?", "Яку кнопку натискає Enter у полі?"),
        [
          L("The largest one", "Найбільшу"),
          L("The last one", "Останню"),
          L("None", "Жодної"),
          L("The first submit", "Першу submit"),
        ],
        "d",
        L("The first submit button in the code", "Першу кнопку надсилання в коді"),
      ),
      q(
        "3",
        L("An invisible required field doesn't let a form be sent. What's the cure?", "Невидиме обов'язкове поле не дає надіслати форму. Чим лікувати?"),
        [
          L("`disabled` while it's hidden", "`disabled`, поки воно сховане"),
          L("`aria-hidden=\"true\"`", "`aria-hidden=\"true\"`"),
          L("`tabindex=\"-1\"`", "`tabindex=\"-1\"`"),
          L("`opacity: 0`", "`opacity: 0`"),
        ],
        "a",
      ),
      q(
        "4",
        L("Which fields ignore `readonly`?", "Які поля ігнорують `readonly`?"),
        [
          L("`<input type=\"date\">`", "`<input type=\"date\">`"),
          L("A checkbox", "Прапорець"),
          L("`<select>`", "`<select>`"),
          L("`<textarea>`", "`<textarea>`"),
        ],
        ["b", "c"],
      ),
      q(
        "5",
        L("What's sent if this button is pressed?\n\n```html\n<button name=\"action\" value=\"save\">Save</button>\n```", "Що надішлеться, якщо натиснути цю кнопку?\n\n```html\n<button name=\"action\" value=\"save\">Save</button>\n```"),
        [
          L("Nothing", "Нічого"),
          L("`action=Save`", "`action=Save`"),
          L("`save=on`", "`save=on`"),
          L("`action=save`", "`action=save`"),
        ],
        "d",
      ),
      q(
        "6",
        L("Several fields have `name=\"tag\"`. What does the server get?", "Кілька полів мають `name=\"tag\"`. Що дістане сервер?"),
        [
          L("`tag=a,b`", "`tag=a,b`"),
          L("An error", "Помилку"),
          L("Only the last one", "Лише останнє"),
          L("`tag=a&tag=b`", "`tag=a&tag=b`"),
        ],
        "d",
      ),
    ]),
  ],
};
