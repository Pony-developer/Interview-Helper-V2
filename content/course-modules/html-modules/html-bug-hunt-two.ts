import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlBugHuntTwoModule: ModuleDef = {
  slug: "html-bug-hunt-two",
  title: L("Bug hunt: forms and accessibility", "Полювання на помилки: форми й доступність"),
  slides: [
    htmlPractice({
      slug: "bug-radio",
      title: L("Practice: All the radios at once", "Практика: Усі радіокнопки водночас"),
      starter: `<form>
  <p>Will you come?</p>
  <input type="radio" name="yes" id="yes"> <label>Yes</label>
  <input type="radio" name="no" id="no"> <label>No</label>
</form>
`,
      solution: `<form>
  <fieldset>
    <legend>Will you come?</legend>
    <input type="radio" name="answer" value="yes" id="yes" checked> <label for="yes">Yes</label>
    <input type="radio" name="answer" value="no" id="no"> <label for="no">No</label>
  </fieldset>
</form>
`,
      checks: [
        check("1", L("Only one can be chosen: the name is `answer`", "Вибрати можна лише одне: назва `answer`"), "2 input[type=radio][name=answer]"),
        check("2", L("The form sends `answer=yes`", "Форма надсилає `answer=yes`"), "sends(form, answer=yes)", "input[value=no]"),
        check("3", L("The labels are connected", "Підписи пов'язано"), "labels(input)", "name(input[value=no]) ~ /^no$/i"),
        check("4", L("The question is the name of the group", "Питання — назва групи"), "fieldset > legend ~ /will you come/i"),
      ],
    }),
    htmlPractice({
      slug: "bug-silent-form",
      title: L("Practice: The form sends nothing", "Практика: Форма нічого не надсилає"),
      starter: `<form action="/login">
  <label for="login">Login</label>
  <input id="login" value="olena">
  <label for="password">Password</label>
  <input id="password" type="text" value="secret" disabled>
  <button type="button">Log in</button>
</form>
`,
      solution: `<form action="/login" method="post">
  <label for="login">Login</label>
  <input id="login" name="login" value="olena">
  <label for="password">Password</label>
  <input id="password" name="password" type="password" value="secret">
  <button>Log in</button>
</form>
`,
      checks: [
        check("1", L("Both values are sent", "Надсилаються обидва значення"), "sends(form, login=olena&password=secret)"),
        check("2", L("The password isn't visible on the screen or in the address", "Пароля не видно ні на екрані, ні в адресі"), "input[name=password][type=password]", "form[method=post i]"),
        check("3", L("The button sends", "Кнопка надсилає"), "form button:not([type=button], [type=reset])"),
      ],
    }),
    htmlPractice({
      slug: "bug-validation",
      title: L("Practice: The check gets in the way", "Практика: Перевірка заважає"),
      starter: `<form method="post">
  <label>Name <input name="name" pattern=".+"></label>
  <label>Price <input name="price" type="number" min="0"></label>
  <label>Postal code <input name="zip" pattern="[1-9]{5}" required></label>
  <button>Order</button>
  <button formaction="/draft">Save a draft</button>
</form>
`,
      solution: `<form method="post">
  <label>Name <input name="name" required></label>
  <label>Price <input name="price" type="number" min="0" step="0.01"></label>
  <label>Postal code <input name="zip" pattern="\\d{5}" required></label>
  <button>Order</button>
  <button formaction="/draft" formnovalidate>Save a draft</button>
</form>
`,
      checks: [
        check("1", L("The price accepts cents, but not less than zero", "Ціна приймає копійки, але не менше нуля"), "accepts([name=price], 19.99)", "rejects([name=price], -5)"),
        check("2", L("An empty name doesn't pass", "Порожнє ім'я не проходить"), "rejects([name=name], )", "accepts([name=name], Olena)"),
        check("3", L("The postal code: any five digits", "Індекс: будь-які п'ять цифр"), "accepts([name=zip], 01001)", "rejects([name=zip], 1001)", "rejects([name=zip], )"),
        check("4", L("The draft is saved without checks", "Чернетка зберігається без перевірки"), "button[formaction=\"/draft\"][formnovalidate]"),
      ],
    }),
    htmlPractice({
      slug: "bug-labels",
      title: L("Practice: Labels that lie", "Практика: Підписи, що брешуть"),
      starter: `<form>
  <label for="email">Email</label>
  <input id="e1" name="email" type="email">

  <label>From and to <input name="from" type="date"> <input name="to" type="date"></label>

  <input name="city" placeholder="City">

  <label for="pass">Password</label>
  <input id="pass" name="pass" type="password">
  <p>At least 8 characters</p>
</form>
`,
      solution: `<form>
  <label for="e1">Email</label>
  <input id="e1" name="email" type="email">

  <label>From <input name="from" type="date"></label>
  <label>To <input name="to" type="date"></label>

  <label>City <input name="city"></label>

  <label for="pass">Password</label>
  <input id="pass" name="pass" type="password" aria-describedby="pass-hint">
  <p id="pass-hint">At least 8 characters</p>
</form>
`,
      checks: [
        check("1", L("The email is called `Email`", "Пошта зветься `Email`"), "name([name=email]) ~ /^email$/i"),
        check("2", L("The dates are called `From` and `To`", "Дати звуться `From` і `To`"), "name([name=from]) ~ /^from$/i", "name([name=to]) ~ /^to$/i"),
        check("3", L("The city has a label", "Місто має підпис"), "name([name=city]) ~ /^city$/i", "label"),
        check("4", L("The hint is read together with the password", "Підказка читається разом із паролем"), "refs([name=pass], aria-describedby)", "[id] ~ /^at least 8 characters$/i"),
      ],
    }),
    htmlPractice({
      slug: "bug-headings",
      title: L("Practice: A leaky table of contents", "Практика: Дірявий зміст"),
      starter: `<h2>Mars</h2>
<h4>Climate</h4>
<h6>Winter</h6>
<h3></h3>
<p><strong>Moons</strong></p>
`,
      solution: `<h1>Mars</h1>
<h2>Climate</h2>
<h3>Winter</h3>
<h2>Moons</h2>
`,
      checks: [
        check("1", L("One main heading, levels aren't skipped", "Один головний заголовок, рівні не пропущено"), "headings()", "h1 ~ /^mars$/i"),
        check("2", L("`Climate` and `Moons` are of the second level", "`Climate` і `Moons` — другого рівня"), "2 h2", "h2 ~ /^climate$/i", "h2 ~ /^moons$/i"),
        check("3", L("`Winter` is of the third one, no empty headings", "`Winter` — третього, порожніх заголовків немає"), "1 h3", "h3 ~ /^winter$/i"),
      ],
    }),
    htmlPractice({
      slug: "bug-hidden",
      title: L("Practice: Hidden, but not from everyone", "Практика: Сховане, але не від усіх"),
      starter: `<main>
  <nav style="opacity: 0"><a href="/">Home</a></nav>
  <p>The page</p>
</main>
<div role="dialog" aria-modal="true" aria-label="Sale">
  <button type="button" aria-hidden="true">Close</button>
</div>
`,
      solution: `<main inert>
  <nav hidden><a href="/">Home</a></nav>
  <p>The page</p>
</main>
<div role="dialog" aria-modal="true" aria-label="Sale">
  <button type="button">Close</button>
</div>
`,
      checks: [
        check("1", L("The menu is hidden from everyone", "Меню сховано від усіх"), "nav:is([hidden], [style*=\"display\"])"),
        check("2", L("The button can be heard", "Кнопку чути"), "[role=dialog] button:not([aria-hidden]) ~ /^close$/i"),
        check("3", L("The page is inert, the window isn't", "Сторінка неактивна, вікно — активне"), "main[inert]", "! [inert] [role=dialog]"),
      ],
    }),
    htmlPractice({
      slug: "bug-aria",
      title: L("Practice: ARIA makes it worse", "Практика: ARIA шкодить"),
      starter: `<p role="alert">12 found</p>

<h2>Pages</h2>
<ul aria-labelledby="pages">
  <li><a href="/" aria-selected="true">Home</a></li>
</ul>

<button type="button">Filters</button>
<ul id="filters" aria-expanded="false" hidden>
  <li>Price</li>
</ul>
`,
      solution: `<p role="status">12 found</p>

<h2 id="pages">Pages</h2>
<ul aria-labelledby="pages">
  <li><a href="/" aria-current="page">Home</a></li>
</ul>

<button type="button" aria-expanded="false" aria-controls="filters">Filters</button>
<ul id="filters" hidden>
  <li>Price</li>
</ul>
`,
      checks: [
        check("1", L("The message speaks politely", "Повідомлення говорить чемно"), "p:is([role=status], [aria-live=polite]) ~ /12 found/i"),
        check("2", L("The list is named by the heading", "Список названо заголовком"), "refs(ul[aria-labelledby], aria-labelledby)"),
        check("3", L("The current page is marked correctly", "Поточну сторінку позначено правильно"), "a[aria-current=page]:not([aria-selected])"),
        check("4", L("The state is on the button", "Стан — на кнопці"), "button[aria-expanded=false]", "! ul[aria-expanded]"),
      ],
    }),
    htmlPractice({
      slug: "bug-email-field",
      title: L("Practice: A form for a phone", "Практика: Форма для телефона"),
      starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, maximum-scale=1, user-scalable=no">
    <title>Delivery</title>
  </head>
  <body>
    <form>
      <label>Email <input name="email"></label>
      <label>Address <input name="address" autocomplete="off"></label>
      <label>Code <input name="code" type="number"></label>
    </form>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Delivery</title>
  </head>
  <body>
    <form>
      <label>Email <input name="email" type="email" autocomplete="email" autocapitalize="none"></label>
      <label>Address <input name="address" autocomplete="street-address"></label>
      <label>Code <input name="code" inputmode="numeric"></label>
    </form>
  </body>
</html>
`,
      checks: [
        check("1", L("The page can be zoomed", "Сторінку можна збільшити"), "meta[name=viewport][content*=\"width=device-width\"]:not([content*=\"user-scalable=no\"], [content*=\"maximum-scale\"])"),
        check("2", L("The email: type and autofill, no capital letter", "Пошта: тип, автозаповнення, без великої літери"), "[name=email][type=email][autocomplete=email]:is([autocapitalize=none], [autocapitalize=off])"),
        check("3", L("The address is suggested", "Адреса підказується"), "[name=address]:is([autocomplete*=street-address], [autocomplete*=address-line1])"),
        check("4", L("The code: digits, but not an amount", "Код: цифри, але не кількість"), "[name=code][inputmode=numeric]:not([type=number])"),
      ],
    }),
  ],
};
