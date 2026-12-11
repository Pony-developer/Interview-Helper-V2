import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlDynamicsGymModule: ModuleDef = {
  slug: "html-dynamics-gym",
  title: L("Gym: Dynamics 365", "Тренажер: Dynamics 365"),
  slides: [
    htmlPractice({
      slug: "crm-header",
      title: L("Practice: A record header", "Практика: Шапка запису"),
      solution: `<header>
  <hgroup>
    <p>Account</p>
    <h1>Contoso Ltd</h1>
  </hgroup>
  <dl>
    <dt>Owner</dt>
    <dd><a href="/users/7">Olena Koval</a></dd>
    <dt>Status</dt>
    <dd>Active</dd>
    <dt>Revenue</dt>
    <dd><data value="1200000">$1,200,000</data></dd>
  </dl>
</header>
`,
      checks: [
        check("1", L("A heading and a subtitle in a group", "Заголовок і підзаголовок у групі"), "header hgroup > h1 ~ /^contoso ltd$/i", "hgroup > p ~ /^account$/i"),
        check("2", L("Three facts as pairs", "Три факти парами"), "3 header dl dt", "dt ~ /^owner$/i", "dd ~ /^active$/i"),
        check("3", L("The owner is a link", "Власник — посилання"), "dd > a[href=\"/users/7\"] ~ /olena koval/i"),
        check("4", L("The revenue is also for machines", "Дохід — і для машин"), "dd > data[value=\"1200000\"] ~ /\\$1,200,000/"),
      ],
    }),
    htmlPractice({
      slug: "crm-process-flow",
      title: L("Practice: A business process flow", "Практика: Потік бізнес-процесу"),
      solution: `<nav aria-label="Sales stages">
  <ol>
    <li><button type="button">Qualify <span class="sr-only">(done)</span></button></li>
    <li><button type="button" aria-current="step">Develop</button></li>
    <li><button type="button" disabled>Propose</button></li>
    <li><button type="button" disabled>Close</button></li>
  </ol>
</nav>
`,
      checks: [
        check("1", L("A named navigation with four stages in order", "Названа навігація з чотирма етапами по порядку"), "4 nav[aria-label=\"Sales stages\" i] ol > li > button[type=button]"),
        check("2", L("The first one says it's done", "Перший каже, що його виконано"), "li:first-child button > .sr-only ~ /\\(done\\)/i"),
        check("3", L("The second one is the current step", "Другий — поточний крок"), "1 [aria-current=step]", "button[aria-current=step] ~ /^develop$/i"),
        check("4", L("The last two can't be pressed", "Два останні не натискаються"), "2 button[disabled]", "li:last-child button[disabled] ~ /^close$/i"),
      ],
    }),
    htmlPractice({
      slug: "crm-lookup",
      title: L("Practice: A lookup field", "Практика: Поле пошуку запису"),
      solution: `<fieldset>
  <legend>Account</legend>
  <a href="/accounts/1">Contoso</a>
  <button type="button" aria-label="Remove Contoso">×</button>
  <input type="search" aria-label="Search accounts">
  <input type="hidden" name="accountid" value="1">
</fieldset>
`,
      checks: [
        check("1", L("A group called `Account`", "Група з назвою `Account`"), "fieldset > legend ~ /^account$/i"),
        check("2", L("The record is a link", "Запис — посилання"), "fieldset a[href=\"/accounts/1\"] ~ /^contoso$/i"),
        check("3", L("The cross says what it removes", "Хрестик каже, що прибирає"), "name(button[type=button]) ~ /^remove contoso$/i"),
        check("4", L("A named search and a hidden id", "Названий пошук і прихований id"), "name(input[type=search]) ~ /^search accounts$/i", "input[type=hidden][name=accountid][value=\"1\"]"),
      ],
    }),
    htmlPractice({
      slug: "crm-timeline",
      title: L("Practice: An activity timeline", "Практика: Стрічка дій"),
      solution: `<section aria-labelledby="timeline">
  <h2 id="timeline">Timeline</h2>
  <div role="feed" aria-labelledby="timeline">
    <article>
      <h3>Email: Price list</h3>
      <p>Olena, <time datetime="2026-12-10T09:30">Dec 10, 9:30</time></p>
      <details>
        <summary>Show the text</summary>
        <p>Hello, here are the prices.</p>
      </details>
    </article>
    <article>
      <h3>Call: 5 minutes</h3>
      <p><time datetime="2026-12-09T14:00">Dec 9, 14:00</time></p>
    </article>
  </div>
</section>
`,
      checks: [
        check("1", L("A section named by its heading", "Розділ, названий заголовком"), "refs(section, aria-labelledby)", "name(section) ~ /^timeline$/i"),
        check("2", L("Two articles with headings", "Дві статті із заголовками"), "2 section article > h3", "article h3 ~ /^email: price list$/i", "article h3 ~ /^call/i"),
        check("3", L("The times are for machines", "Час — для машин"), "article time[datetime=\"2026-12-10T09:30\"]", "article time[datetime=\"2026-12-09T14:00\"]"),
        check("4", L("The details open by a click", "Подробиці відкриваються кліком"), "article details > summary", "details ~ /here are the prices/i"),
      ],
    }),
    htmlPractice({
      slug: "crm-kpi",
      title: L("Practice: KPI cards", "Практика: Картки показників"),
      solution: `<ul>
  <li>
    <figure>
      <strong>42</strong>
      <figcaption>Open deals</figcaption>
    </figure>
  </li>
  <li>
    <figure>
      <meter value="75" max="100" aria-label="Plan">75%</meter>
      <figcaption>Plan</figcaption>
    </figure>
  </li>
  <li>
    <figure>
      <svg viewBox="0 0 60 40" width="120" role="img" aria-label="Sales grew from May to July">
        <rect x="0" y="30" width="15" height="10" fill="teal" />
        <rect x="20" y="20" width="15" height="20" fill="teal" />
        <rect x="40" y="5" width="15" height="35" fill="teal" />
      </svg>
      <figcaption>Sales by month</figcaption>
    </figure>
  </li>
</ul>
`,
      checks: [
        check("1", L("A list of three figures with captions", "Список із трьох figure з підписами"), "3 ul > li > figure > figcaption"),
        check("2", L("The number of deals", "Кількість угод"), "figure:has(figcaption) ~ /42 ?open deals|open deals ?42/i"),
        check("3", L("The plan is a meter: 75 of 100", "План — вимірювач: 75 зі 100"), "meter[value=\"75\"][max=\"100\"]"),
        check("4", L("The chart has a name and three bars", "Діаграма має назву й три стовпчики"), "svg[role=img]", "name(svg) ~ /sales grew from may to july/i", "3 svg rect"),
      ],
    }),
    htmlPractice({
      slug: "crm-quick-create",
      title: L("Practice: Quick create", "Практика: Швидке створення"),
      solution: `<button type="button" commandfor="quick" command="show-modal">New contact</button>
<dialog id="quick" aria-labelledby="quick-title">
  <h2 id="quick-title">Quick create: Contact</h2>
  <form action="/contacts" method="post">
    <label>First name <input name="firstname" autocomplete="off"></label>
    <label>Last name <input name="lastname" required></label>
    <label>Email <input name="email" type="email"></label>
    <label>Account
      <select name="account">
        <option value=""></option>
        <option value="1">Contoso</option>
      </select>
    </label>
    <button>Save and close</button>
    <button type="button" commandfor="quick" command="close">Cancel</button>
  </form>
</dialog>
`,
      checks: [
        check("1", L("The button opens the named modal window", "Кнопка відкриває назване модальне вікно"), "button[command=show-modal] ~ /^new contact$/i", "refs(button[command=show-modal], commandfor)", "name(dialog) ~ /^quick create: contact$/i"),
        check("2", L("The form sends four fields", "Форма надсилає чотири поля"), "sends(form[action=\"/contacts\"], firstname=&lastname=&email=&account=)", "form[method=post i]"),
        check("3", L("The last name is required, the email is checked", "Прізвище обов'язкове, пошта перевіряється"), "[name=lastname][required]", "rejects([name=email], olena)", "select option[value=\"1\"] ~ /contoso/i"),
        check("4", L("Labels everywhere", "Підписи всюди"), "labels(input, select)"),
        check("5", L("`Save and close` sends, `Cancel` only closes", "`Save and close` надсилає, `Cancel` лише закриває"), "form button:not([type=button], [formmethod]) ~ /^save and close$/i", "dialog button[command=close], dialog button[formmethod=dialog][formnovalidate] ~ /^cancel$/i"),
      ],
    }),
    htmlPractice({
      slug: "crm-notification-bar",
      title: L("Practice: Form notifications", "Практика: Сповіщення форми"),
      solution: `<div role="alert">
  <p><strong>Error:</strong> The credit limit is exceeded. <a href="#limit">Credit limit</a></p>
</div>
<div role="status">
  <p><strong>Warning:</strong> The contract ends in 5 days</p>
  <p><strong>Information:</strong> Saved</p>
</div>
<form>
  <label for="limit">Credit limit</label>
  <input id="limit" name="limit" type="number" aria-invalid="true">
</form>
`,
      checks: [
        check("1", L("The error interrupts", "Помилка перебиває"), ":is([role=alert], [aria-live=assertive]) ~ /error:.*credit limit is exceeded/i"),
        check("2", L("The warning and the information speak politely", "Попередження та інформація говорять чемно"), ":is([role=status], [aria-live=polite]) ~ /warning:.*5 days/i", ":is([role=status], [aria-live=polite]) ~ /information:.*saved/i"),
        check("3", L("The words are highlighted", "Слова виділено"), "3 strong", "strong ~ /^error:?$/i"),
        check("4", L("The link leads to the invalid field", "Посилання веде до помилкового поля"), "refs([role=alert] a, href)", "input#limit[type=number][aria-invalid=true]", "name(#limit) ~ /^credit limit$/i"),
      ],
    }),
    htmlPractice({
      slug: "crm-kanban",
      title: L("Practice: A board of deals", "Практика: Дошка угод"),
      solution: `<section aria-labelledby="open">
  <h2 id="open">Open</h2>
  <ul>
    <li draggable="true" data-id="1">
      <a href="/deals/1">Contoso</a>
      <button type="button" aria-label="Move: Contoso">Move</button>
    </li>
  </ul>
</section>
<section aria-labelledby="won">
  <h2 id="won">Won</h2>
  <ul>
    <li draggable="true" data-id="2">
      <a href="/deals/2">Fabrikam</a>
      <button type="button" aria-label="Move: Fabrikam">Move</button>
    </li>
  </ul>
</section>
`,
      checks: [
        check("1", L("Two columns named by their headings", "Дві колонки, названі заголовками"), "2 section > h2", "refs(section, aria-labelledby)", "name(section) ~ /^won$/i"),
        check("2", L("The cards are draggable items with data", "Картки — пункти з даними, які можна перетягнути"), "section ul > li[draggable=true][data-id=\"1\"]", "section ul > li[draggable=true][data-id=\"2\"]"),
        check("3", L("Links to the records", "Посилання на записи"), "li > a[href=\"/deals/1\"] ~ /^contoso$/i", "li > a[href=\"/deals/2\"] ~ /^fabrikam$/i"),
        check("4", L("The buttons say what they move", "Кнопки кажуть, що рухають"), "name(li button) ~ /^move:? contoso$/i", "name(li button) ~ /^move:? fabrikam$/i", "button ~ /^move$/i"),
      ],
    }),
    htmlPractice({
      slug: "portal-login",
      title: L("Practice: Sign in on a portal", "Практика: Вхід на порталі"),
      solution: `<header>
  <a href="/"><img src="/logo.svg" alt="Contoso, home page"></a>
  {% if user %}
    <p>Hello, {{ user.fullname | escape }}!</p>
    <a href="/Account/Login/LogOff">Sign out</a>
  {% else %}
    <a href="/SignIn">Sign in</a>
  {% endif %}
</header>
`,
      checks: [
        check("1", L("The logo leads home", "Логотип веде на головну"), "header > a[href=\"/\"] img[src=\"/logo.svg\"][alt=\"Contoso, home page\" i]"),
        check("2", L("A condition with both branches", "Умова з обома гілками"), "source /\\{%-?\\s*if\\s+user\\s*-?%\\}/", "source /\\{%-?\\s*else\\s*-?%\\}/", "source /\\{%-?\\s*endif\\s*-?%\\}/"),
        check("3", L("The name is escaped", "Ім'я екрановано"), "header p ~ /hello, \\{\\{ ?user\\.fullname ?\\| ?escape ?\\}\\}/i"),
        check("4", L("Two links", "Два посилання"), "a[href=\"/Account/Login/LogOff\"] ~ /^sign out$/i", "a[href=\"/SignIn\"] ~ /^sign in$/i"),
      ],
    }),
    htmlPractice({
      slug: "kb-article",
      title: L("Practice: A knowledge article", "Практика: Стаття бази знань"),
      solution: `<article>
  <header>
    <h1>How to reset a password</h1>
    <p>Updated on <time datetime="2026-12-01">December 1, 2026</time></p>
  </header>
  <ol>
    <li>Open the profile</li>
    <li>Press <b>Reset</b></li>
    <li>Type the new password and press <kbd>Enter</kbd></li>
  </ol>
  <aside>
    <p>Passwords expire in 90 days.</p>
  </aside>
  <form action="/feedback" method="post">
    <fieldset>
      <legend>Was this helpful?</legend>
      <button name="helpful" value="yes">Yes</button>
      <button name="helpful" value="no">No</button>
    </fieldset>
  </form>
</article>
`,
      checks: [
        check("1", L("The header: title and date", "Шапка: назва й дата"), "article > header h1 ~ /^how to reset a password$/i", "header time[datetime=\"2026-12-01\"]"),
        check("2", L("Three steps with a key and a button's name", "Три кроки з клавішею та назвою кнопки"), "3 article ol > li", "li kbd ~ /^enter$/i", "li b ~ /^reset$/i"),
        check("3", L("The note is aside", "Примітка — збоку"), "aside ~ /expire in 90 days/i"),
        check("4", L("The question is a group in a form", "Питання — група у формі"), "form[action=\"/feedback\"][method=post i] fieldset > legend ~ /was this helpful/i"),
        check("5", L("Both buttons send the answer", "Обидві кнопки надсилають відповідь"), "button[name=helpful][value=yes]:not([type=button])", "button[name=helpful][value=no]:not([type=button])"),
      ],
    }),
  ],
};
