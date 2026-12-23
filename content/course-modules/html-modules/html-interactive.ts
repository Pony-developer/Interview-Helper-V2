import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlInteractiveModule: ModuleDef = {
  slug: "html-interactive",
  title: L("Interactive without JavaScript", "Інтерактив без JavaScript"),
  slides: [
    lecture("details-dialog", L("details and dialog", "details і dialog")),
    htmlPractice({
      slug: "faq-details",
      title: L("Practice: An accordion", "Практика: Акордеон"),
      starter: `<h2>FAQ</h2>

<h3>Do you deliver abroad?</h3>
<p>Yes, to all of Europe.</p>

<h3>Can I pay in cash?</h3>
<p>Yes, to the courier.</p>

<h3>Can I return a tent?</h3>
<p>Within 14 days.</p>
`,
      solution: `<h2>FAQ</h2>

<details name="faq" open>
  <summary>Do you deliver abroad?</summary>
  <p>Yes, to all of Europe.</p>
</details>

<details name="faq">
  <summary>Can I pay in cash?</summary>
  <p>Yes, to the courier.</p>
</details>

<details name="faq">
  <summary>Can I return a tent?</summary>
  <p>Within 14 days.</p>
</details>
`,
      checks: [
        check("1", L("Three `<details>` with questions in `<summary>`", "Три `<details>` із питаннями в `<summary>`"), "3 details > summary:first-child", "summary ~ /pay in cash/i"),
        check("2", L("The answers are inside", "Відповіді всередині"), "3 details > p"),
        check("3", L("Only one can be open: the same `name`", "Відкритим може бути лише одне: однаковий `name`"), "details[name]:not([name=\"\"]) ~ details[name]", "details => [name]"),
        check("4", L("The first one is open, and only it", "Відкрите перше, і лише воно"), "1 details[open]", "details[open] ~ /abroad/i"),
      ],
    }),
    htmlPractice({
      slug: "dialog-confirm",
      title: L("Practice: A confirmation window", "Практика: Вікно підтвердження"),
      starter: `<button type="button">Delete account</button>

<div class="window">
  <h2>Are you sure?</h2>
  <button>Cancel</button>
  <button>Delete</button>
</div>
`,
      solution: `<button type="button" commandfor="confirm" command="show-modal">Delete account</button>

<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Are you sure?</h2>
  <form method="dialog">
    <button autofocus>Cancel</button>
    <button value="yes">Delete</button>
  </form>
</dialog>
`,
      checks: [
        check("1", L("The button opens the window as a modal one", "Кнопка відкриває вікно як модальне"), "button[command=show-modal][commandfor] ~ /^delete account$/i", "dialog[id]:not([open])", "refs(button[commandfor], commandfor)"),
        check("2", L("The window is named by its heading", "Вікно назване своїм заголовком"), "refs(dialog, aria-labelledby)", "name(dialog) ~ /^are you sure\\?$/i"),
        check("3", L("The buttons close it: a form with `method=\"dialog\"`", "Кнопки його закривають: форма з `method=\"dialog\"`"), "2 dialog form[method=dialog] button"),
        check("4", L("`Cancel` gets the focus", "`Cancel` дістає фокус"), "dialog button[autofocus] ~ /^cancel$/i"),
        check("5", L("`Delete` has the value `yes`", "`Delete` має значення `yes`"), "dialog button[value=yes] ~ /^delete$/i"),
      ],
    }),
    lecture("popover-more", L("popover, progress, meter and others", "popover, progress, meter та інші")),
    htmlPractice({
      slug: "popover-menu",
      title: L("Practice: A menu of a profile", "Практика: Меню профілю"),
      starter: `<button type="button">Profile</button>
`,
      solution: `<button type="button" popovertarget="menu">Profile</button>

<div id="menu" popover>
  <ul>
    <li><a href="/settings">Settings</a></li>
    <li><a href="/logout">Log out</a></li>
  </ul>
  <button type="button" popovertarget="menu" popovertargetaction="hide">Close</button>
</div>
`,
      checks: [
        check("1", L("The menu is a popover that closes by a click outside", "Меню — popover, що закривається кліком поза ним"), "[popover]:not([popover=manual])[id]"),
        check("2", L("`Profile` opens it", "`Profile` його відкриває"), "refs(button, popovertarget)", "body > button[popovertarget] ~ /^profile$/i"),
        check("3", L("A list of two links inside", "Усередині — список із двох посилань"), "2 [popover] ul > li > a", "a[href=\"/settings\"]", "a[href=\"/logout\"]"),
        check("4", L("`Close` only closes", "`Close` лише закриває"), "[popover] button[popovertarget][popovertargetaction=hide] ~ /^close$/i"),
      ],
    }),
    htmlPractice({
      slug: "progress-meter",
      title: L("Practice: How much is done", "Практика: Скільки зроблено"),
      solution: `<label>Lessons <progress value="12" max="40">12 of 40</progress></label>
<label>Loading <progress></progress></label>
<label>Disk <meter value="45" max="50" high="40" optimum="10">45 GB of 50</meter></label>
`,
      checks: [
        check("1", L("`Lessons`: 12 of 40", "`Lessons`: 12 із 40"), "progress[value=\"12\"][max=\"40\"]", "name(progress[value]) ~ /^lessons/i"),
        check("2", L("`Loading` without a value", "`Loading` без значення"), "progress:not([value])", "name(progress:not([value])) ~ /^loading/i"),
        check("3", L("`Disk` is a measurement: 45 of 50, `high` and `optimum`", "`Disk` — вимір: 45 із 50, `high` та `optimum`"), "meter[value=\"45\"][max=\"50\"][high=\"40\"][optimum=\"10\"]", "name(meter) ~ /^disk/i"),
      ],
    }),
    htmlPractice({
      slug: "spoiler-inert",
      title: L("Practice: Hidden but found", "Практика: Сховане, але знайдене"),
      starter: `<p>The more it lives, the shorter it gets. What is it?</p>
<p id="answer">A candle</p>

<form id="payment">
  <label>Sum <input name="sum" value="100"></label>
  <button>Pay</button>
</form>
`,
      solution: `<p>The more it lives, the shorter it gets. What is it?</p>
<p id="answer" hidden="until-found">A candle</p>

<form id="payment" inert>
  <label>Sum <input name="sum" value="100"></label>
  <button>Pay</button>
</form>
`,
      checks: [
        check("1", L("The answer is hidden until it's found", "Відповідь сховано, доки її не знайдуть"), "#answer[hidden=until-found]"),
        check("2", L("The form is inert but visible", "Форма неактивна, але видима"), "form#payment[inert]:not([hidden], [aria-hidden])"),
      ],
    }),
    quiz("interactive-quiz", L("Quiz: Interactive without JavaScript", "Квіз: Інтерактив без JavaScript"), [
      q(
        "1",
        L("How do you make an accordion in which one item is open?", "Як зробити акордеон, де відкрито один пункт?"),
        [
          L("`<details accordion>`", "`<details accordion>`"),
          L("`<details>` with the same `name`", "`<details>` з однаковим `name`"),
          L("Only with JavaScript", "Лише через JavaScript"),
          L("`<dialog>` inside `<details>`", "`<dialog>` у `<details>`"),
        ],
        "b",
      ),
      q(
        "2",
        L("What does `<form method=\"dialog\">` do?", "Що робить `<form method=\"dialog\">`?"),
        [
          L("Sends the form with POST", "Надсилає форму через POST"),
          L("Closes the window without sending", "Закриває вікно без надсилання"),
          L("Opens a window", "Відкриває вікно"),
          L("Shows an error", "Показує помилку"),
        ],
        "b",
      ),
      q(
        "3",
        L("A menu must close by a click outside. What do you take?", "Меню має закриватися кліком поза ним. Що візьмете?"),
        [
          L("`popover`", "`popover`"),
          L("`popover=\"manual\"`", "`popover=\"manual\"`"),
          L("`<details>`", "`<details>`"),
          L("`<dialog open>`", "`<dialog open>`"),
        ],
        "a",
      ),
      q(
        "4",
        L("What's bad about writing `<dialog open>`?", "Чим погано писати `<dialog open>`?"),
        [
          L("Nothing", "Нічим"),
          L("The window won't be modal", "Вікно не буде модальним"),
          L("It can't have buttons", "У ньому не може бути кнопок"),
          L("It won't be visible", "Його не буде видно"),
        ],
        "b",
      ),
      q(
        "5",
        L("Disk: 45 GB of 50. Which element?", "Диск: 45 ГБ із 50. Який елемент?"),
        [
          L("`<meter>`", "`<meter>`"),
          L("`<progress>`", "`<progress>`"),
          L("`<input type=\"range\">`", "`<input type=\"range\">`"),
          L("`<output>`", "`<output>`"),
        ],
        "a",
      ),
      q(
        "6",
        L("What does `inert` do?", "Що робить `inert`?"),
        [
          L("Stops scripts", "Зупиняє скрипти"),
          L("Makes it inactive", "Робить неактивним"),
          L("Freezes animations", "Заморожує анімації"),
          L("Hides it", "Ховає його"),
        ],
        "b",
        L("Makes the block unavailable for the mouse, keyboard and reader", "Робить блок недоступним для миші, клавіатури й читача"),
      ),
      q(
        "7",
        L("Why isn't the `title` attribute a good tip?", "Чому атрибут `title` — погана підказка?"),
        [
          L("It slows the page down", "Вона сповільнює сторінку"),
          L("It's obsolete", "Вона застаріла"),
          L("Phones don't show it", "Її не видно на телефоні"),
          L("It can't have spaces", "У ній не може бути пробілів"),
        ],
        "c",
        L("It isn't seen on phones and from the keyboard", "Її не видно на телефоні та з клавіатури"),
      ),
    ]),
  ],
};
