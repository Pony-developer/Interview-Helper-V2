import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlInputsModule: ModuleDef = {
  slug: "html-inputs",
  title: L("Kinds of fields", "Види полів"),
  slides: [
    lecture("input-types", L("The types of input", "Типи input")),
    htmlPractice({
      slug: "signup-types",
      title: L("Practice: The right types", "Практика: Правильні типи"),
      starter: `<form method="post" enctype="multipart/form-data">
  <label>Email <input name="email"></label>
  <label>Phone <input name="phone"></label>
  <label>Site <input name="site"></label>
  <label>Password <input name="password"></label>
  <label>Birthday <input name="birthday"></label>
  <label>Avatar <input name="avatar"></label>
  <button>Sign up</button>
</form>
`,
      solution: `<form method="post" enctype="multipart/form-data">
  <label>Email <input name="email" type="email"></label>
  <label>Phone <input name="phone" type="tel"></label>
  <label>Site <input name="site" type="url"></label>
  <label>Password <input name="password" type="password"></label>
  <label>Birthday <input name="birthday" type="date"></label>
  <label>Avatar <input name="avatar" type="file" accept="image/*"></label>
  <button>Sign up</button>
</form>
`,
      checks: [
        check("1", L("Email, phone and site", "Пошта, телефон і сайт"), "[name=email][type=email]", "[name=phone][type=tel]", "[name=site][type=url]"),
        check("2", L("The password is hidden with dots", "Пароль приховано крапками"), "[name=password][type=password]"),
        check("3", L("The birthday is chosen in a calendar", "День народження вибирають у календарі"), "[name=birthday][type=date]"),
        check("4", L("The avatar is a file, only images", "Аватар — файл, лише зображення"), "[name=avatar][type=file][accept^=image]"),
      ],
    }),
    htmlPractice({
      slug: "numbers",
      title: L("Practice: Numbers", "Практика: Числа"),
      starter: `<form>
  <label>Guests <input name="guests"></label>
  <label>Price <input name="price"></label>
  <label>Volume <input name="volume"></label>
  <label>Code <input name="code" type="number"></label>
</form>
`,
      solution: `<form>
  <label>Guests <input name="guests" type="number" min="1" max="8" value="2"></label>
  <label>Price <input name="price" type="number" min="0" step="0.01"></label>
  <label>Volume <input name="volume" type="range" min="0" max="100" step="10" value="50"></label>
  <label>Code <input name="code" inputmode="numeric" maxlength="6"></label>
</form>
`,
      checks: [
        check("1", L("Guests: from 1 to 8, the value is 2", "Гості: від 1 до 8, значення 2"), "[name=guests][type=number][value=\"2\"]", "accepts([name=guests], 8)", "rejects([name=guests], 9)", "rejects([name=guests], 0)"),
        check("2", L("The price accepts `19.99` and doesn't accept `-1`", "Ціна приймає `19.99` і не приймає `-1`"), "accepts([name=price], 19.99)", "rejects([name=price], -1)"),
        check("3", L("The volume is a slider: 0–100, step 10, value 50", "Гучність — повзунок: 0–100, крок 10, значення 50"), "[name=volume][type=range][step=\"10\"][value=\"50\"]"),
        check("4", L("The code is text with a digital keyboard, up to 6 characters", "Код — текст із цифровою клавіатурою, до 6 символів"), "[name=code][inputmode=numeric][maxlength=\"6\"]:not([type=number])"),
      ],
    }),
    htmlPractice({
      slug: "booking-dates",
      title: L("Practice: Booking", "Практика: Бронювання"),
      starter: `<form method="post" enctype="multipart/form-data">

  <button>Book</button>
</form>
`,
      solution: `<form method="post" enctype="multipart/form-data">
  <label>Arrival <input name="arrival" type="date" min="2026-06-01" max="2026-08-31"></label>
  <label>Time <input name="time" type="time" min="14:00" max="22:00"></label>
  <label>Wishes <textarea name="wishes" maxlength="200"></textarea></label>
  <label>Documents <input name="photo" type="file" accept=".pdf,.jpg" multiple></label>
  <button>Book</button>
</form>
`,
      checks: [
        check("1", L("The arrival date is within the summer", "Дата прибуття в межах літа"), "[name=arrival][type=date]", "accepts([name=arrival], 2026-07-15)", "rejects([name=arrival], 2026-05-31)", "rejects([name=arrival], 2026-09-01)"),
        check("2", L("The time is from 14:00 to 22:00", "Час від 14:00 до 22:00"), "[name=time][type=time]", "accepts([name=time], 18:00)", "rejects([name=time], 13:00)"),
        check("3", L("The wishes are a large field of up to 200 characters", "Побажання — велике поле до 200 символів"), "textarea[name=wishes][maxlength=\"200\"]"),
        check("4", L("Several files, only `.pdf` and `.jpg`", "Кілька файлів, лише `.pdf` і `.jpg`"), "[name=photo][type=file][multiple][accept*=\".pdf\"][accept*=\".jpg\"]"),
        check("5", L("All four fields have labels", "Усі чотири поля мають підписи"), "labels(input, textarea)", "4 input, textarea"),
      ],
    }),
    lecture("autocomplete-mobile", L("Autofill and the phone keyboard", "Автозаповнення й клавіатура телефона")),
    htmlPractice({
      slug: "login-autofill",
      title: L("Practice: A login that fills itself in", "Практика: Вхід, що заповнюється сам"),
      starter: `<form method="post" action="/login">
  <label>Email <input name="login" type="email"></label>
  <label>Password <input name="password" type="password"></label>
  <label>Code from SMS <input name="code"></label>
  <button>Log in</button>
</form>
`,
      solution: `<form method="post" action="/login">
  <label>Email <input name="login" type="email" autocomplete="username" autocapitalize="none"></label>
  <label>Password <input name="password" type="password" autocomplete="current-password"></label>
  <label>Code from SMS <input name="code" inputmode="numeric" autocomplete="one-time-code"></label>
  <button>Log in</button>
</form>
`,
      checks: [
        check("1", L("The login: `username`, no capital letter", "Логін: `username`, без великої літери"), "[name=login][autocomplete~=username][autocapitalize]:is([autocapitalize=none], [autocapitalize=off])"),
        check("2", L("The password is an existing one", "Пароль — наявний"), "[name=password][type=password][autocomplete=current-password]"),
        check("3", L("The code: digits and `one-time-code`", "Код: цифри та `one-time-code`"), "[name=code][inputmode=numeric][autocomplete=one-time-code]"),
      ],
    }),
    htmlPractice({
      slug: "address-autofill",
      title: L("Practice: A delivery address", "Практика: Адреса доставки"),
      starter: `<form method="post" action="/delivery">
  <label>Full name <input name="name"></label>
  <label>Street and house <input name="street"></label>
  <label>City <input name="city"></label>
  <label>Postal code <input name="zip"></label>
  <label>Phone <input name="phone" type="tel"></label>
  <button>Continue</button>
</form>
`,
      solution: `<form method="post" action="/delivery">
  <label>Full name <input name="name" autocomplete="shipping name"></label>
  <label>Street and house <input name="street" autocomplete="shipping street-address"></label>
  <label>City <input name="city" autocomplete="shipping address-level2"></label>
  <label>Postal code <input name="zip" autocomplete="shipping postal-code"></label>
  <label>Phone <input name="phone" type="tel" autocomplete="shipping tel"></label>
  <button>Continue</button>
</form>
`,
      checks: [
        check("1", L("Name and phone", "Ім'я й телефон"), "[name=name][autocomplete=\"shipping name\"]", "[name=phone][autocomplete=\"shipping tel\"]"),
        check("2", L("Street", "Вулиця"), "[name=street]:is([autocomplete=\"shipping street-address\"], [autocomplete=\"shipping address-line1\"])"),
        check("3", L("City and postal code", "Місто й індекс"), "[name=city][autocomplete=\"shipping address-level2\"]", "[name=zip][autocomplete=\"shipping postal-code\"]"),
      ],
    }),
    quiz("inputs-quiz", L("Quiz: Kinds of fields", "Квіз: Види полів"), [
      q(
        "1",
        L("Which type is for a bank card number?", "Який тип узяти для номера картки?"),
        [
          L("`card`", "`card`"),
          L("`range`", "`range`"),
          L("`number`", "`number`"),
          L("`text`", "`text`"),
        ],
        "d",
        L("`text` with `inputmode=\"numeric\"`", "`text` з `inputmode=\"numeric\"`"),
      ),
      q(
        "2",
        L("Which types check the value?", "Які типи перевіряють значення?"),
        [
          L("`search`", "`search`"),
          L("`url`", "`url`"),
          L("`email`", "`email`"),
          L("`tel`", "`tel`"),
        ],
        ["b", "c"],
      ),
      q(
        "3",
        L("A price of 19.99 isn't accepted by `<input type=\"number\">`. Why?", "`<input type=\"number\">` не приймає ціну 19.99. Чому?"),
        [
          L("The step is 1 by default", "Типовий крок — 1"),
          L("`number` can't have fractions", "`number` не підтримує дробів"),
          L("A comma is needed", "Потрібна кома"),
          L("There's no `max`", "Немає `max`"),
        ],
        "a",
      ),
      q(
        "4",
        L("What's the value of a date field?", "Яке значення має поле дати?"),
        [
          L("What the person sees", "Те, що бачить людина"),
          L("`2026-05-12` in any language of the browser", "`2026-05-12` за будь-якої мови браузера"),
          L("The number of milliseconds", "Кількість мілісекунд"),
          L("`12.05.2026` in Ukraine, `05/12/2026` in the USA", "`12.05.2026` в Україні, `05/12/2026` у США"),
        ],
        "b",
      ),
      q(
        "5",
        L("What does `accept=\".pdf\"` guarantee?", "Що гарантує `accept=\".pdf\"`?"),
        [
          L("That the file is small", "Що файл малий"),
          L("That the file is a PDF", "Що файл — PDF"),
          L("Nothing", "Нічого"),
          L("That the file has no viruses", "Що у файлі немає вірусів"),
        ],
        "c",
        L("Nothing: the server must check the file anyway", "Нічого: сервер однаково має перевірити файл"),
      ),
      q(
        "6",
        L("Which `autocomplete` is right for choosing a password at registration?", "Який `autocomplete` підходить для пароля під час реєстрації?"),
        [
          L("`new-password`", "`new-password`"),
          L("`password`", "`password`"),
          L("`off`", "`off`"),
          L("`current-password`", "`current-password`"),
        ],
        "a",
      ),
      q(
        "7",
        L("What changes `inputmode=\"numeric\"`?", "Що змінює `inputmode=\"numeric\"`?"),
        [
          L("It adds arrows", "Додає стрілки"),
          L("Only the keyboard on the screen", "Лише екранну клавіатуру"),
          L("It forbids letters", "Забороняє літери"),
          L("It changes the type of the value", "Змінює тип значення"),
        ],
        "b",
      ),
    ]),
  ],
};
