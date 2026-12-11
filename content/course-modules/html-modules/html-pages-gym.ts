import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlPagesGymModule: ModuleDef = {
  slug: "html-pages-gym",
  title: L("Gym: whole pages", "Тренажер: цілі сторінки"),
  slides: [
    htmlPractice({
      slug: "page-news-home",
      title: L("Practice: A news site", "Практика: Новинний сайт"),
      solution: `<a href="#main">Skip to content</a>
<header>
  <p>The Daily Comet</p>
  <nav aria-label="Main">
    <ul>
      <li><a href="/space">Space</a></li>
      <li><a href="/earth">Earth</a></li>
      <li><a href="/people">People</a></li>
    </ul>
  </nav>
</header>
<main id="main" tabindex="-1">
  <h1 class="sr-only">News</h1>
  <article>
    <h2><a href="/comet">A new comet</a></h2>
    <img src="comet.jpg" alt="A comet above the city" width="800" height="450" fetchpriority="high">
    <p>It can be seen without a telescope.</p>
  </article>
  <section>
    <h2>Latest</h2>
    <article><h3><a href="/1">The rover is awake</a></h3></article>
    <article><h3><a href="/2">A record launch</a></h3></article>
    <article><h3><a href="/3">Tea on the ISS</a></h3></article>
  </section>
</main>
<aside>
  <h2>Most read</h2>
  <ol>
    <li><a href="/4">Why the sky is blue</a></li>
    <li><a href="/5">Is there life on Mars</a></li>
    <li><a href="/6">How to buy a telescope</a></li>
  </ol>
</aside>
<footer>
  <form action="/subscribe" method="post">
    <label>Email <input type="email" name="email" autocomplete="email" required></label>
    <button>Subscribe</button>
  </form>
</footer>
`,
      maxScore: 8,
      checks: [
        check("1", L("A working skip link", "Робоче посилання-перехід"), "body > a:first-child[href^=\"#\"]", "refs(body > a:first-child, href)", "main[id]"),
        check("2", L("A header with navigation; the name isn't a heading", "Шапка з навігацією; назва — не заголовок"), "3 body > header nav[aria-label=\"Main\" i] ul > li > a", "! header h1"),
        check("3", L("`h1` only for screen readers, levels in order", "`h1` лише для читачів, рівні по порядку"), "main h1.sr-only ~ /^news$/i", "headings()"),
        check("4", L("The main article with an urgent picture", "Головна стаття з терміновою картинкою"), "main > article h2", "main > article img[alt]:not([alt=\"\"])[fetchpriority=high][width][height]"),
        check("5", L("`Latest`: three articles", "`Latest`: три статті"), "main section > h2 ~ /^latest$/i", "3 main section article h3"),
        check("6", L("`Most read`: an ordered list", "`Most read`: упорядкований список"), "aside h2 ~ /^most read$/i", "3 aside ol > li > a"),
        check("7", L("A subscription in the footer", "Підписка в підвалі"), "body > footer form[action=\"/subscribe\"][method=post i] input[type=email][name][required]", "labels(footer input)"),
      ],
    }),
    htmlPractice({
      slug: "page-docs",
      title: L("Practice: Documentation", "Практика: Документація"),
      solution: `<nav aria-label="Documentation">
  <ul>
    <li><a href="/guide">Guide</a>
      <ul>
        <li><a href="/guide/install" aria-current="page">Install</a></li>
        <li><a href="/guide/usage">Usage</a></li>
      </ul>
    </li>
    <li><a href="/api">API</a></li>
  </ul>
</nav>
<main>
  <nav aria-label="Breadcrumbs">
    <ol>
      <li><a href="/guide">Guide</a></li>
      <li aria-current="page">Install</li>
    </ol>
  </nav>
  <h1>Install</h1>
  <pre><code>npm install space</code></pre>
  <p role="note">Node 20 is required.</p>
  <table>
    <caption>Options</caption>
    <thead>
      <tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Default</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row"><code>port</code></th><td>number</td><td>3000</td></tr>
    </tbody>
  </table>
  <nav aria-label="Pages">
    <a href="/guide" rel="prev">Guide</a>
    <a href="/guide/usage" rel="next">Usage</a>
  </nav>
</main>
`,
      maxScore: 8,
      checks: [
        check("1", L("A nested menu with the current page", "Вкладене меню з поточною сторінкою"), "nav[aria-label=\"Documentation\" i] ul ul > li > a[aria-current=page] ~ /^install$/i", "nav[aria-label=\"Documentation\" i] > ul > li > a ~ /^api$/i"),
        check("2", L("Breadcrumbs", "Хлібні крихти"), "main nav[aria-label] ol > li > a", "main nav ol > li:last-child[aria-current], main nav ol > li:last-child [aria-current]"),
        check("3", L("The heading and a block of code", "Заголовок і блок коду"), "main h1 ~ /^install$/i", "main pre > code ~ /^npm install space$/"),
        check("4", L("A note", "Примітка"), "[role=note] ~ /node 20/i"),
        check("5", L("A table of options", "Таблиця параметрів"), "table > caption ~ /^options$/i", "grid(table, 3x2)", "3 th[scope=col]", "tbody code ~ /^port$/"),
        check("6", L("The previous and next pages", "Попередня й наступна сторінки"), "main nav a[rel=prev]", "main nav a[rel=next]"),
        check("7", L("Every navigation has a name of its own", "Кожна навігація має власну назву"), "nav => [aria-label], [aria-labelledby]", "3 nav"),
      ],
    }),
    htmlPractice({
      slug: "page-job",
      title: L("Practice: A vacancy", "Практика: Вакансія"),
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Dynamics 365 Developer — Contoso</title>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      "title": "Dynamics 365 Developer",
      "datePosted": "2026-12-10",
      "hiringOrganization": { "@type": "Organization", "name": "Contoso" }
    }
    </script>
  </head>
  <body>
    <main>
      <article>
        <h1>Dynamics 365 Developer</h1>
        <p><strong>$3000–4000</strong>, <time datetime="2026-12-10">December 10</time></p>
        <section>
          <h2>Responsibilities</h2>
          <ul>
            <li>Write plug-ins</li>
            <li>Design tables</li>
          </ul>
        </section>
        <section>
          <h2>Requirements</h2>
          <ul>
            <li>C#</li>
            <li>JavaScript</li>
          </ul>
        </section>
        <section>
          <h2>We offer</h2>
          <dl>
            <dt>Vacation</dt><dd>24 days</dd>
            <dt>English</dt><dd>free lessons</dd>
          </dl>
        </section>
        <p><a href="/apply/42">Apply</a> <a href="mailto:?subject=Job">Email this job</a></p>
      </article>
    </main>
  </body>
</html>
`,
      maxScore: 8,
      checks: [
        check("1", L("A complete document with a title", "Повний документ із назвою"), "doctype()", "html[lang]", "head > meta[charset]", "title ~ /^dynamics 365 developer — contoso$/i"),
        check("2", L("The article: heading, salary, date", "Стаття: заголовок, зарплата, дата"), "main article h1 ~ /^dynamics 365 developer$/i", "article ~ /\\$3000.4000/", "article time[datetime=\"2026-12-10\"]"),
        check("3", L("Three sections", "Три розділи"), "3 article section > h2", "headings()", "2+ section:first-of-type ul > li", "section h2 ~ /^we offer$/i"),
        check("4", L("The benefits are pairs", "Переваги — пари"), "2+ section dl > dt", "2+ section dl > dd"),
        check("5", L("Two links", "Два посилання"), "a[href=\"/apply/42\"] ~ /^apply$/i", "a[href=\"mailto:?subject=Job\"] ~ /^email this job$/i"),
        check("6", L("JSON-LD of a vacancy", "JSON-LD вакансії"), "json(script, @type=JobPosting)", "json(script, title=*)", "json(script, datePosted=2026-12-10)", "json(script, hiringOrganization.name=Contoso)"),
      ],
    }),
    htmlPractice({
      slug: "page-pricing",
      title: L("Practice: A pricing page", "Практика: Сторінка тарифів"),
      solution: `<main>
  <h1>Pricing</h1>
  <fieldset>
    <legend>Billing</legend>
    <label><input type="radio" name="billing" value="monthly" checked> Monthly</label>
    <label><input type="radio" name="billing" value="yearly"> Yearly</label>
  </fieldset>
  <ul>
    <li>
      <article>
        <h2>Free</h2>
        <p>$0</p>
        <ul><li>3 projects</li><li>1 user</li></ul>
        <a href="/buy/free">Choose Free</a>
      </article>
    </li>
    <li>
      <article>
        <h2>Pro</h2>
        <p><mark>Popular</mark></p>
        <p>$9</p>
        <ul><li>100 projects</li><li>5 users</li></ul>
        <a href="/buy/pro">Choose Pro</a>
      </article>
    </li>
    <li>
      <article>
        <h2>Team</h2>
        <p>$29</p>
        <ul><li>Unlimited projects</li><li>50 users</li></ul>
        <a href="/buy/team">Choose Team</a>
      </article>
    </li>
  </ul>
  <table>
    <caption>Compare plans</caption>
    <thead>
      <tr><td></td><th scope="col">Free</th><th scope="col">Pro</th><th scope="col">Team</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Projects</th><td>3</td><td>100</td><td>Unlimited</td></tr>
      <tr><th scope="row">Users</th><td>1</td><td>5</td><td>50</td></tr>
    </tbody>
  </table>
  <h2>Questions</h2>
  <details name="faq"><summary>Can I cancel?</summary><p>Any time.</p></details>
  <details name="faq"><summary>Is there a trial?</summary><p>14 days.</p></details>
</main>
`,
      maxScore: 8,
      checks: [
        check("1", L("A group `Billing` with `monthly` chosen", "Група `Billing`, вибрано `monthly`"), "fieldset > legend ~ /^billing$/i", "input[type=radio][name=billing][value=monthly][checked]", "input[type=radio][name=billing][value=yearly]", "labels(input)"),
        check("2", L("Three plans: articles in a list", "Три тарифи: статті у списку"), "3 main > ul > li > article > h2", "article h2 ~ /^team$/i"),
        check("3", L("Each has a list of features and a unique link", "Кожен має список переваг і унікальне посилання"), "3 article:has(ul > li + li) a[href^=\"/buy/\"]", "a[href=\"/buy/free\"] ~ /^choose free$/i", "a[href=\"/buy/team\"] ~ /^choose team$/i"),
        check("4", L("`Pro` is popular", "`Pro` популярний"), "1 mark", "article:has(mark) h2 ~ /^pro$/i"),
        check("5", L("The comparison table", "Таблиця порівняння"), "table > caption ~ /^compare plans$/i", "3 thead th[scope=col]", "2+ tbody th[scope=row]", "grid(table, 4x3)"),
        check("6", L("FAQ: only one is open", "FAQ: відкрите лише одне"), "2+ details[name] > summary", "details[name]:not([name=\"\"]) ~ details[name]"),
        check("7", L("One `h1`, levels in order", "Один `h1`, рівні по порядку"), "headings()"),
      ],
    }),
    htmlPractice({
      slug: "page-survey-result",
      title: L("Practice: A report", "Практика: Звіт"),
      solution: `<main>
  <h1>Survey results</h1>
  <p><time datetime="2026-11-01">November 1</time>–<time datetime="2026-11-30">30, 2026</time></p>
  <p><strong>84%</strong> of people are satisfied.</p>
  <figure>
    <svg viewBox="0 0 100 100" width="200" role="img" aria-label="84% satisfied, 16% not">
      <rect x="10" y="16" width="30" height="84" fill="teal" />
      <rect x="60" y="84" width="30" height="16" fill="silver" />
    </svg>
    <figcaption>Are you satisfied?</figcaption>
  </figure>
  <details>
    <summary>Show the data</summary>
    <table>
      <thead>
        <tr><th scope="col">Answer</th><th scope="col">People</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Yes</th><td>84</td></tr>
        <tr><th scope="row">No</th><td>16</td></tr>
      </tbody>
      <tfoot>
        <tr><th scope="row">Total</th><td>100</td></tr>
      </tfoot>
    </table>
  </details>
  <blockquote><p>The best club!</p></blockquote>
  <blockquote><p>The tent could be bigger.</p></blockquote>
  <a href="report.pdf" download>Download the report (PDF, 2 MB)</a>
</main>
`,
      maxScore: 8,
      checks: [
        check("1", L("The heading and the period", "Заголовок і період"), "main h1 ~ /^survey results$/i", "time[datetime=\"2026-11-01\"]", "time[datetime=\"2026-11-30\"]"),
        check("2", L("The summary", "Підсумок"), "p strong ~ /^84%$/", "p ~ /84%.*are satisfied/i"),
        check("3", L("A chart with a name and a caption", "Діаграма з назвою та підписом"), "2 figure svg[role=img] rect", "name(figure svg) ~ /84% satisfied/i", "figure > figcaption"),
        check("4", L("The data in a table that opens", "Дані в таблиці, що відкривається"), "details > summary ~ /^show the data$/i", "grid(details table, 2x4)", "details tfoot td ~ /^100$/", "details th[scope=col]"),
        check("5", L("Two quotes", "Дві цитати"), "2+ blockquote"),
        check("6", L("A link to a file with its size", "Посилання на файл із розміром"), "a[href=\"report.pdf\"][download] ~ /pdf, 2 mb/i"),
      ],
    }),
    htmlPractice({
      slug: "page-email-invite",
      title: L("Practice: An email invitation", "Практика: Лист-запрошення"),
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>You are invited!</title>
  </head>
  <body style="margin: 0">
    <div style="display: none">Jazz in the park on August 20</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td><img src="https://spaceclub.ua/logo.png" width="120" alt="Space Club" style="display: block"></td>
            </tr>
            <tr>
              <td style="padding: 24px">
                <h1>You are invited!</h1>
                <p>Come on <time datetime="2026-08-20">August 20</time>.</p>
              </td>
            </tr>
            <tr>
              <td bgcolor="#0b5a43"><a href="https://spaceclub.ua/jazz" style="display: block; padding: 12px; color: #ffffff">I'm coming</a></td>
            </tr>
            <tr>
              <td><a href="https://spaceclub.ua/unsubscribe">Unsubscribe</a></td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
      maxScore: 8,
      checks: [
        check("1", L("The skeleton", "Скелет"), "doctype()", "html[lang]", "head > meta[charset]", "title ~ /\\w/"),
        check("2", L("A hidden preheader", "Схований прехедер"), "body > :first-child[style*=display]"),
        check("3", L("Two layout tables: 100% and 600", "Дві таблиці-розкладки: 100% і 600"), "table => [role=presentation]", "body > table[width=\"100%\"] td[align=center] > table[width=\"600\"]"),
        check("4", L("The logo", "Логотип"), "img[src^=\"https://\"][width][alt]:not([alt=\"\"])[style*=block]"),
        check("5", L("The heading and the date", "Заголовок і дата"), "td h1 ~ /^you are invited!$/i", "td time[datetime=\"2026-08-20\"]"),
        check("6", L("The button", "Кнопка"), "td[bgcolor] > a[href^=\"https://\"][style*=block]"),
        check("7", L("Unsubscribing", "Відписка"), "a[href^=\"https://\"] ~ /^unsubscribe$/i"),
      ],
    }),
  ],
};
