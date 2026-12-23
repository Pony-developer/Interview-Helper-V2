import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlFormsModule: ModuleDef = {
  slug: "html-forms",
  title: L("Forms: the basics", "Форми: основи"),
  slides: [
    lecture("how-forms-work", L("How a form sends data", "Як форма надсилає дані")),
    htmlPractice({
      slug: "first-form",
      title: L("Practice: A search form", "Практика: Форма пошуку"),
      solution: `<form action="/search" method="get">
  <label for="q">Search</label>
  <input id="q" name="q">
  <button>Find</button>
</form>
`,
      checks: [
        check("1", L("The form sends to `/search` with GET", "Форма надсилає на `/search` через GET"), "form[action=\"/search\"]:not([method=post i])"),
        check("2", L("The field is called `q`", "Поле зветься `q`"), "sends(form, q=)"),
        check("3", L("The field has the label `Search`", "Поле має підпис `Search`"), "name(input) ~ /^search:?$/i", "label"),
        check("4", L("The button `Find` sends the form", "Кнопка `Find` надсилає форму"), "form button:not([type=button], [type=reset]) ~ /^find$/i"),
      ],
    }),
    htmlPractice({
      slug: "form-data",
      title: L("Practice: What will be sent?", "Практика: Що буде надіслано?"),
      starter: `<form method="post" action="/order">
  <label>Product <input id="product" value="nova"></label>
  <label>Color <input name="color" value="green" disabled></label>
  <label><input type="checkbox" name="gift" value="yes"> Gift wrapping</label>
  <label>Promo code <input name="promo" value="SALE"></label>
  <input type="hidden" name="source">
  <button>Order</button>
</form>
`,
      solution: `<form method="post" action="/order">
  <label>Product <input id="product" name="product" value="nova"></label>
  <label>Color <input name="color" value="green" readonly></label>
  <label><input type="checkbox" name="gift" value="yes" checked> Gift wrapping</label>
  <label>Promo code <input name="promo" value="SALE" disabled></label>
  <input type="hidden" name="source" value="site">
  <button>Order</button>
</form>
`,
      checks: [
        check("1", L("The form sends exactly `product=nova&color=green&gift=yes&source=site`", "Форма надсилає саме `product=nova&color=green&gift=yes&source=site`"), "sends(form, product=nova&color=green&gift=yes&source=site)"),
        check("2", L("The color is read-only", "Колір — лише для читання"), "input[name=color][readonly]"),
        check("3", L("The promo code is disabled but stays on the page", "Промокод вимкнено, але він лишається на сторінці"), "input[name=promo][disabled][value=SALE]"),
      ],
    }),
    lecture("labels", L("Labels and names", "Підписи полів")),
    htmlPractice({
      slug: "labels-fix",
      title: L("Practice: Fields without names", "Практика: Поля без назв"),
      starter: `<form>
  <p>Full name</p>
  <input id="name" name="name">

  <input id="phone" name="phone" type="tel" placeholder="Phone">

  <input id="news" name="news" type="checkbox"> Send me the news

  <input id="q" name="q" type="search">
</form>
`,
      solution: `<form>
  <label for="name">Full name</label>
  <input id="name" name="name">

  <label for="phone">Phone</label>
  <input id="phone" name="phone" type="tel" placeholder="+380 44 123 45 67">

  <label><input id="news" name="news" type="checkbox"> Send me the news</label>

  <input id="q" name="q" type="search" aria-label="Search">
</form>
`,
      checks: [
        check("1", L("`Full name` is a label connected through `for`", "`Full name` — підпис, пов'язаний через `for`"), "label[for=name] ~ /^full name/i", "input#name"),
        check("2", L("The phone has a label and an example in the placeholder", "Телефон має підпис і приклад у placeholder"), "name(#phone) ~ /^phone/i", "#phone[placeholder]:not([placeholder=\"Phone\" i])"),
        check("3", L("The checkbox has a label", "Прапорець має підпис"), "name(#news) ~ /send me the news/i", "label"),
        check("4", L("The search field has an invisible name", "Поле пошуку має невидиму назву"), "#q[aria-label=\"Search\" i]"),
      ],
    }),
    htmlPractice({
      slug: "feedback-form",
      title: L("Practice: A feedback form", "Практика: Форма зворотного зв'язку"),
      solution: `<form action="/feedback" method="post">
  <label for="name">Your name</label>
  <input id="name" name="name">

  <label for="topic">Topic</label>
  <select id="topic" name="topic">
    <option value="question">Question</option>
    <option value="complaint">Complaint</option>
  </select>

  <label for="message">Message</label>
  <textarea id="message" name="message" rows="5"></textarea>

  <button>Send</button>
  <button type="button">Preview</button>
</form>
`,
      checks: [
        check("1", L("POST to `/feedback`", "POST на `/feedback`"), "form[action=\"/feedback\"][method=post i]"),
        check("2", L("Three fields: `name`, `topic`, `message`", "Три поля: `name`, `topic`, `message`"), "sends(form, name=&topic=question&message=)", "2 select option"),
        check("3", L("A large field of 5 rows", "Велике поле на 5 рядків"), "textarea[name=message][rows=\"5\"]"),
        check("4", L("Every field has a label", "Кожне поле має підпис"), "name(input[name=name]) ~ /your name/i", "name(select) ~ /topic/i", "name(textarea) ~ /message/i"),
        check("5", L("`Send` sends, `Preview` doesn't", "`Send` надсилає, `Preview` — ні"), "button:not([type=button], [type=reset]) ~ /^send$/i", "button[type=button] ~ /^preview$/i"),
      ],
    }),
    htmlPractice({
      slug: "form-get-post",
      title: L("Practice: GET or POST?", "Практика: GET чи POST?"),
      starter: `<form id="filter" action="/tents" method="post">
  <label>Price up to <input name="max" type="number"></label>
  <button>Show</button>
</form>

<form id="login" action="/login">
  <label>Email <input name="email" type="email"></label>
  <label>Password <input name="password" type="password"></label>
  <button>Log in</button>
</form>

<form id="photo" action="/photo">
  <label>Photo <input name="photo" type="file"></label>
  <button>Upload</button>
</form>
`,
      solution: `<form id="filter" action="/tents" method="get">
  <label>Price up to <input name="max" type="number"></label>
  <button>Show</button>
</form>

<form id="login" action="/login" method="post">
  <label>Email <input name="email" type="email"></label>
  <label>Password <input name="password" type="password"></label>
  <button>Log in</button>
</form>

<form id="photo" action="/photo" method="post" enctype="multipart/form-data">
  <label>Photo <input name="photo" type="file"></label>
  <button>Upload</button>
</form>
`,
      checks: [
        check("1", L("The filter sends with GET", "Фільтр надсилає через GET"), "form#filter:not([method=post i])"),
        check("2", L("The login sends with POST", "Вхід надсилає через POST"), "form#login[method=post i] input[type=password]"),
        check("3", L("The photo is sent as a file", "Фото надсилається як файл"), "form#photo[method=post i][enctype=\"multipart/form-data\"]"),
      ],
    }),
    quiz("forms-quiz", L("Quiz: Forms: the basics", "Квіз: Форми: основи"), [
      q(
        "1",
        L("A field has an `id` but no `name`. What happens?", "Поле має `id`, але не має `name`. Що буде?"),
        [
          L("The form won't be sent", "Форма не надішлеться"),
          L("It'll be sent under its `id`", "Надішлеться під `id`"),
          L("Its value won't be sent", "Його значення не надішлеться"),
          L("Nothing special", "Нічого особливого"),
        ],
        "c",
      ),
      q(
        "2",
        L("Which method is right for deleting a record?", "Який метод підходить для видалення запису?"),
        [
          L("`method=\"delete\"`", "`method=\"delete\"`"),
          L("Either", "Будь-який"),
          L("GET", "GET"),
          L("POST", "POST"),
        ],
        "d",
      ),
      q(
        "3",
        L("Pressing “Show password” reloads the page. Why?", "Натискання «Показати пароль» перезавантажує сторінку. Чому?"),
        [
          L("The password field has no name", "Поле пароля не має назви"),
          L("The button has no `type=\"button\"`", "Бракує `type=\"button\"`"),
          L("The button is inside a label", "Кнопка всередині підпису"),
          L("JavaScript is off", "JavaScript вимкнено"),
        ],
        "b",
        L("The button has no `type=\"button\"`, so it sends the form", "Кнопка не має `type=\"button\"`, тож надсилає форму"),
      ),
      q(
        "4",
        L("What will be sent?\n\n```html\n<form>\n  <input name=\"a\" value=\"1\" disabled>\n  <input name=\"b\" value=\"2\" readonly>\n  <input name=\"c\" type=\"checkbox\">\n</form>\n```", "Що буде надіслано?\n\n```html\n<form>\n  <input name=\"a\" value=\"1\" disabled>\n  <input name=\"b\" value=\"2\" readonly>\n  <input name=\"c\" type=\"checkbox\">\n</form>\n```"),
        [
          L("`b=2&c=off`", "`b=2&c=off`"),
          L("`a=1&b=2&c=on`", "`a=1&b=2&c=on`"),
          L("`b=2`", "`b=2`"),
          L("`a=1&b=2`", "`a=1&b=2`"),
        ],
        "c",
      ),
      q(
        "5",
        L("Why isn't a placeholder enough?", "Чому самого placeholder не досить?"),
        [
          L("It's often too pale to read", "Він часто заблідий, щоб прочитати"),
          L("It works only in Chrome", "Він працює лише в Chrome"),
          L("It's sent to the server", "Його надсилають на сервер"),
          L("It disappears as soon as you start typing", "Він зникає, щойно почати вводити"),
        ],
        ["a", "d"],
      ),
      q(
        "6",
        L("What does a click on a connected `<label>` do?", "Що робить клік по пов'язаному `<label>`?"),
        [
          L("Sends the form", "Надсилає форму"),
          L("Clears the field", "Очищає поле"),
          L("Activates the field", "Активує поле"),
          L("Nothing", "Нічого"),
        ],
        "c",
        L("Puts the focus in the field or switches the checkbox", "Ставить фокус у поле або перемикає прапорець"),
      ),
      q(
        "7",
        L("What's needed to upload a file?", "Що потрібно, щоб завантажити файл?"),
        [
          L("`method=\"get\"`", "`method=\"get\"`"),
          L("`enctype=\"multipart/form-data\"`", "`enctype=\"multipart/form-data\"`"),
          L("`method=\"post\"`", "`method=\"post\"`"),
          L("`target=\"_blank\"`", "`target=\"_blank\"`"),
        ],
        ["b", "c"],
      ),
    ]),
  ],
};
