import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlFormsGymModule: ModuleDef = {
  slug: "html-forms-gym",
  title: L("Gym: forms", "Тренажер: форми"),
  slides: [
    htmlPractice({
      slug: "gym-login",
      title: L("Practice: Log in", "Практика: Вхід"),
      solution: `<form action="/login" method="post">
  <label>Email <input name="email" type="email" autocomplete="username" required></label>
  <label>Password <input name="password" type="password" autocomplete="current-password" required></label>
  <label><input type="checkbox" name="remember" checked> Remember me</label>
  <button>Log in</button>
</form>
<a href="/reset">Forgot your password?</a>
`,
      checks: [
        check("1", L("POST to `/login`", "POST на `/login`"), "form[action=\"/login\"][method=post i] button:not([type=button]) ~ /^log in$/i"),
        check("2", L("The email: type, autofill, required", "Пошта: тип, автозаповнення, обов'язкова"), "input[name=email][type=email][required]:is([autocomplete~=username], [autocomplete~=email])"),
        check("3", L("The password: type, autofill, required", "Пароль: тип, автозаповнення, обов'язковий"), "input[name=password][type=password][required][autocomplete=current-password]"),
        check("4", L("`Remember me` is chosen; everything has labels", "`Remember me` вибрано; усе має підписи"), "input[type=checkbox][name=remember][checked]", "labels(input)", "name([name=remember]) ~ /^remember me$/i"),
        check("5", L("A link to the reset of the password", "Посилання на відновлення пароля"), "a[href=\"/reset\"] ~ /forgot your password/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-checkout",
      title: L("Practice: Checkout", "Практика: Оформлення замовлення"),
      solution: `<form action="/pay" method="post">
  <fieldset>
    <legend>Contacts</legend>
    <label>Name <input name="name" autocomplete="name"></label>
    <label>Phone <input name="phone" type="tel" autocomplete="tel" required></label>
  </fieldset>
  <fieldset>
    <legend>Payment</legend>
    <label>Card number <input name="card" inputmode="numeric" autocomplete="cc-number" pattern="\\d{16}" required></label>
    <label>Expires <input name="expiry" autocomplete="cc-exp" placeholder="05/27" pattern="(0[1-9]|1[0-2])/\\d{2}" required></label>
    <label>CVC <input name="cvc" inputmode="numeric" autocomplete="cc-csc" pattern="\\d{3}" required></label>
  </fieldset>
  <button>Pay $149</button>
</form>
`,
      checks: [
        check("1", L("Two groups: `Contacts` and `Payment`", "Дві групи: `Contacts` і `Payment`"), "2 form > fieldset > legend", "legend ~ /^contacts$/i", "legend ~ /^payment$/i"),
        check("2", L("Name and phone with autofill", "Ім'я й телефон з автозаповненням"), "[name=name][autocomplete=name]", "[name=phone][type=tel][required]"),
        check("3", L("The card: 16 digits, not a number field", "Картка: 16 цифр, не числове поле"), "[name=card][inputmode=numeric][autocomplete=cc-number][required]:not([type=number])", "accepts([name=card], 4111111111111111)", "rejects([name=card], 411111111111111)"),
        check("4", L("The term: `05/27` is right, `13/27` isn't", "Термін: `05/27` — так, `13/27` — ні"), "accepts([name=expiry], 05/27)", "rejects([name=expiry], 13/27)", "rejects([name=expiry], 5-27)"),
        check("5", L("CVC: 3 digits", "CVC: 3 цифри"), "accepts([name=cvc], 123)", "rejects([name=cvc], 12)"),
        check("6", L("POST to `/pay`, the button has the sum, labels everywhere", "POST на `/pay`, кнопка із сумою, підписи всюди"), "form[action=\"/pay\"][method=post i] button ~ /pay \\$149/i", "labels(input)"),
      ],
    }),
    htmlPractice({
      slug: "gym-survey",
      title: L("Practice: A survey", "Практика: Опитування"),
      solution: `<form action="/survey" method="post">
  <fieldset>
    <legend>How did you find us?</legend>
    <label><input type="radio" name="source" value="friends" required> Friends</label>
    <label><input type="radio" name="source" value="ads"> Ads</label>
  </fieldset>
  <fieldset>
    <legend>What do you like?</legend>
    <label><input type="checkbox" name="likes" value="price"> Price</label>
    <label><input type="checkbox" name="likes" value="quality"> Quality</label>
  </fieldset>
  <label>Would you recommend us? <input type="range" name="nps" min="0" max="10" value="5"></label>
  <label>Comment <textarea name="comment"></textarea></label>
  <button>Send</button>
</form>
`,
      checks: [
        check("1", L("Question 1: required radios in a group", "Питання 1: обов'язкові радіокнопки в групі"), "legend ~ /how did you find us/i", "2 fieldset input[type=radio][name=source]", "input[name=source][required]"),
        check("2", L("Question 2: checkboxes in a group", "Питання 2: прапорці в групі"), "legend ~ /what do you like/i", "2 fieldset input[type=checkbox][name=likes][value]"),
        check("3", L("Question 3: a slider from 0 to 10", "Питання 3: повзунок від 0 до 10"), "input[type=range][name=nps][min=\"0\"][max=\"10\"]"),
        check("4", L("Sent as it stands: `nps=5&comment=`", "Надіслане як є: `nps=5&comment=`"), "sends(form[action=\"/survey\"], nps=5&comment=)"),
        check("5", L("Everything has labels", "Усе має підписи"), "labels(input, textarea)", "name(textarea) ~ /^comment/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-filters",
      title: L("Practice: Filters of a catalog", "Практика: Фільтри каталогу"),
      solution: `<search>
  <form action="/tents" method="get">
    <label>Price from <input type="number" name="min" min="0"></label>
    <label>to <input type="number" name="max" min="0"></label>
    <label>Color
      <select name="color">
        <option value="">Any</option>
        <option value="green">Green</option>
        <option value="orange">Orange</option>
      </select>
    </label>
    <label><input type="checkbox" name="stock" value="1" checked> In stock</label>
    <button>Show</button>
    <a href="/tents">Reset</a>
  </form>
</search>
`,
      checks: [
        check("1", L("A search landmark with a GET form", "Орієнтир пошуку з формою GET"), "search form[action=\"/tents\"]:not([method=post i]), form[role=search][action=\"/tents\"]:not([method=post i])"),
        check("2", L("Sent as it stands: `min=&max=&color=&stock=1`", "Надіслане як є: `min=&max=&color=&stock=1`"), "sends(form, min=&max=&color=&stock=1)"),
        check("3", L("The prices aren't negative", "Ціни не від'ємні"), "rejects([name=min], -1)", "rejects([name=max], -1)"),
        check("4", L("Colors: `green`, `orange`", "Кольори: `green`, `orange`"), "select option[value=green]", "select option[value=orange]"),
        check("5", L("Labels everywhere; `Reset` is a link", "Підписи всюди; `Reset` — посилання"), "labels(input, select)", "a[href=\"/tents\"] ~ /^reset$/i", "! [type=reset]"),
      ],
    }),
    htmlPractice({
      slug: "gym-job",
      title: L("Practice: A job application", "Практика: Заявка на роботу"),
      solution: `<form action="/jobs/42" method="post" enctype="multipart/form-data">
  <input type="hidden" name="job" value="42">
  <label>Resume <input type="file" name="cv" accept=".pdf" required></label>
  <label>Portfolio <input type="url" name="site"></label>
  <label>Experience, years <input type="number" name="years" min="0" max="50" step="0.5"></label>
  <label>When can you start? <input type="date" name="start" min="2026-06-01"></label>
  <label for="letter">Cover letter</label>
  <textarea id="letter" name="letter" minlength="100" maxlength="2000" aria-describedby="letter-hint"></textarea>
  <p id="letter-hint">100–2000 characters</p>
  <button>Apply</button>
</form>
`,
      checks: [
        check("1", L("The form can send files", "Форма вміє надсилати файли"), "form[action=\"/jobs/42\"][method=post i][enctype=\"multipart/form-data\"]"),
        check("2", L("The resume: one PDF, required", "Резюме: один PDF, обов'язкове"), "input[type=file][name=cv][accept*=\".pdf\"][required]:not([multiple])"),
        check("3", L("The site and the years", "Сайт і роки"), "[name=site][type=url]:not([required])", "accepts([name=years], 2.5)", "rejects([name=years], 51)", "rejects([name=years], 2.3)"),
        check("4", L("The date", "Дата"), "accepts([name=start], 2026-06-01)", "rejects([name=start], 2026-05-31)"),
        check("5", L("The letter with a connected hint", "Лист із пов'язаною підказкою"), "textarea[name=letter][minlength=\"100\"][maxlength=\"2000\"]", "refs(textarea, aria-describedby)"),
        check("6", L("The vacancy is hidden; labels everywhere", "Вакансія прихована; підписи всюди"), "input[type=hidden][name=job][value=\"42\"]", "labels(input:not([type=hidden]), textarea)"),
      ],
    }),
    htmlPractice({
      slug: "gym-settings",
      title: L("Practice: Account settings", "Практика: Налаштування профілю"),
      solution: `<section aria-labelledby="profile">
  <h2 id="profile">Profile</h2>
  <form action="/profile" method="post">
    <label>Language
      <select name="lang">
        <option value="uk" lang="uk">Українська</option>
        <option value="en" selected>English</option>
      </select>
    </label>
    <button>Save</button>
  </form>
</section>
<section aria-labelledby="danger">
  <h2 id="danger">Danger zone</h2>
  <form action="/delete" method="post">
    <label>Type DELETE <input name="confirm" pattern="DELETE" required autocomplete="off"></label>
    <button>Delete the account</button>
  </form>
</section>
`,
      checks: [
        check("1", L("Two sections named by their headings", "Два розділи, названі заголовками"), "2 section[aria-labelledby]", "refs(section, aria-labelledby)", "section > h2 ~ /^danger zone$/i"),
        check("2", L("The first form sends `lang=en`", "Перша форма надсилає `lang=en`"), "sends(form[action=\"/profile\"], lang=en)", "option[value=uk]"),
        check("3", L("The second one lets through only `DELETE`", "Друга пропускає лише `DELETE`"), "accepts([name=confirm], DELETE)", "rejects([name=confirm], delete)", "rejects([name=confirm], )"),
        check("4", L("No autofill; POST in both", "Без автозаповнення; POST в обох"), "[name=confirm][autocomplete=off]", "2 form[method=post i]"),
      ],
    }),
    htmlPractice({
      slug: "gym-2fa",
      title: L("Practice: A code from an SMS", "Практика: Код з SMS"),
      solution: `<form action="/verify" method="post">
  <label>Code from the SMS
    <input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="\\d{6}" required autofocus>
  </label>
  <button>Confirm</button>
  <button formaction="/resend" formnovalidate>Send again</button>
</form>
`,
      checks: [
        check("1", L("One field with the label", "Одне поле з підписом"), "1 input:not([type=hidden])", "name(input) ~ /^code from the sms/i"),
        check("2", L("Six digits, required", "Шість цифр, обов'язкове"), "accepts(input, 012345)", "rejects(input, 12345)", "rejects(input, abcdef)", "rejects(input, )"),
        check("3", L("Keyboard, autofill, focus", "Клавіатура, автозаповнення, фокус"), "input[inputmode=numeric][autocomplete=one-time-code][autofocus]"),
        check("4", L("`Send again` goes to `/resend` without checking", "`Send again` іде на `/resend` без перевірки"), "button[formaction=\"/resend\"][formnovalidate] ~ /^send again$/i"),
        check("5", L("`Confirm` sends to `/verify`", "`Confirm` надсилає на `/verify`"), "form[action=\"/verify\"][method=post i] button:not([formaction], [type=button]) ~ /^confirm$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-poll-table",
      title: L("Practice: A matrix of answers", "Практика: Матриця відповідей"),
      solution: `<table>
  <caption>Rate us</caption>
  <thead>
    <tr><td></td><th scope="col">Bad</th><th scope="col">Good</th></tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Price</th>
      <td><input type="radio" name="price" value="bad" aria-label="Price: bad"></td>
      <td><input type="radio" name="price" value="good" aria-label="Price: good"></td>
    </tr>
    <tr>
      <th scope="row">Quality</th>
      <td><input type="radio" name="quality" value="bad" aria-label="Quality: bad"></td>
      <td><input type="radio" name="quality" value="good" aria-label="Quality: good"></td>
    </tr>
  </tbody>
</table>
`,
      checks: [
        check("1", L("A table `Rate us`, 3 by 3", "Таблиця `Rate us`, 3 на 3"), "caption ~ /^rate us$/i", "grid(table, 3x3)"),
        check("2", L("Two column headers and two row headers", "Два заголовки колонок і два — рядків"), "2 th[scope=col]", "2 th[scope=row]"),
        check("3", L("Two groups of two radios", "Дві групи по дві радіокнопки"), "2 td input[type=radio][name=price]", "2 td input[type=radio][name=quality]", "input[name=price][value=bad]", "input[name=quality][value=good]"),
        check("4", L("Every radio has its own name", "Кожна радіокнопка має назву"), "labels(input)", "name(input[name=price][value=bad]) ~ /price.*bad/i", "name(input[name=quality][value=good]) ~ /quality.*good/i"),
      ],
    }),
  ],
};
