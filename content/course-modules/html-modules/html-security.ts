import type { ModuleDef } from "../types";
import { check, htmlPractice, L, lecture, q, quiz } from "./shared";

export const htmlSecurityModule: ModuleDef = {
  slug: "html-security",
  title: L("Security", "Безпека"),
  slides: [
    lecture("html-injection", L("Someone else's HTML", "Чужий HTML")),
    htmlPractice({
      slug: "escape-comment",
      title: L("Practice: A dangerous comment", "Практика: Небезпечний коментар"),
      starter: `<p class="comment"><img src=x onerror=alert(1)></p>
<label>Name <input name="name" value="Tom"></label>
<p class="site"><a href="javascript:alert(1)">My site</a></p>
`,
      solution: `<p class="comment">&lt;img src=x onerror=alert(1)&gt;</p>
<label>Name <input name="name" value="Tom &amp; &quot;Jerry&quot;"></label>
<p class="site">My site</p>
`,
      checks: [
        check("1", L("The comment is shown as text", "Коментар показано як текст"), ".comment ~ /^<img src=x onerror=alert\\(1\\)>$/", "! img"),
        check("2", L("The name in the field is whole", "Ім'я в полі збережено цілим"), "input[name=name][value='Tom & \"Jerry\"']"),
        check("3", L("The dangerous link became text", "Небезпечне посилання стало текстом"), ".site ~ /^my site$/i", "! a"),
      ],
    }),
    lecture("protection-html", L("Protection in HTML", "Захист засобами HTML")),
    htmlPractice({
      slug: "secure-page",
      title: L("Practice: Strengthen the page", "Практика: Зміцніть сторінку"),
      starter: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Payment</title>
    <script src="https://cdn.example.com/lib.js"></script>
    <script src="app.js" defer></script>
  </head>
  <body>
    <h1>Payment</h1>
    <form action="/pay">
      <label>Sum <input name="sum" type="number"></label>
      <button type="button" onclick="pay()">Pay</button>
    </form>
  </body>
</html>
`,
      solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdn.example.com">
    <title>Payment</title>
    <script src="https://cdn.example.com/lib.js" integrity="sha384-abc123" crossorigin="anonymous"></script>
    <script src="app.js" defer></script>
  </head>
  <body>
    <h1>Payment</h1>
    <form action="/pay" method="post">
      <input type="hidden" name="csrf" value="f3a9">
      <label>Sum <input name="sum" type="number"></label>
      <button type="button" id="pay">Pay</button>
    </form>
  </body>
</html>
`,
      checks: [
        check("1", L("A CSP with `default-src 'self'`", "CSP із `default-src 'self'`"), "head > meta[http-equiv=\"Content-Security-Policy\" i][content*=\"default-src 'self'\"]"),
        check("2", L("The library has a fingerprint and `crossorigin`", "Бібліотека має відбиток і `crossorigin`"), "script[src^=\"https://cdn\"][integrity=\"sha384-abc123\"][crossorigin]"),
        check("3", L("No inline handlers, the button has an id", "Немає вбудованих обробників, кнопка має id"), "! [onclick]", "button#pay"),
        check("4", L("POST with a hidden token", "POST із прихованим токеном"), "form[method=post i] input[type=hidden][name=csrf][value=f3a9]"),
      ],
    }),
    htmlPractice({
      slug: "untrusted-embeds",
      title: L("Practice: Foreign content", "Практика: Чужий вміст"),
      starter: `<a href="https://example.com" target="_blank">A site of a visitor</a>

<iframe src="https://widgets.example.com/survey" allow="camera"></iframe>
`,
      solution: `<a href="https://example.com" target="_blank" rel="ugc nofollow noopener noreferrer">A site of a visitor</a>

<iframe src="https://widgets.example.com/survey" title="A survey" sandbox="allow-scripts allow-forms" loading="lazy"></iframe>
`,
      checks: [
        check("1", L("The link: `ugc`, `nofollow`, `noopener`", "Посилання: `ugc`, `nofollow`, `noopener`"), "a[rel~=ugc][rel~=nofollow]:is([rel~=noopener], [rel~=noreferrer])"),
        check("2", L("The other site doesn't learn our address", "Чужий сайт не дізнається нашої адреси"), "a:is([rel~=noreferrer], [referrerpolicy=no-referrer])"),
        check("3", L("The sandbox allows only scripts and forms", "Пісочниця дозволяє лише скрипти й форми"), "iframe:is([sandbox=\"allow-scripts allow-forms\"], [sandbox=\"allow-forms allow-scripts\"])"),
        check("4", L("No camera, a name, lazy loading", "Без камери, з назвою, «ліниве» завантаження"), "iframe[title=\"A survey\" i][loading=lazy]:not([allow*=camera])"),
      ],
    }),
    quiz("security-quiz", L("Quiz: Security", "Квіз: Безпека"), [
      q(
        "1",
        L("What is XSS?", "Що таке XSS?"),
        [
          L("Someone else's code runs on your page", "На вашій сторінці виконується чужий код"),
          L("Too many requests", "Забагато запитів"),
          L("Theft of the database", "Крадіжка бази даних"),
          L("A request from another site with your cookies", "Запит з іншого сайту з вашими cookie"),
        ],
        "a",
      ),
      q(
        "2",
        L("How do you put out a person's name safely?", "Як безпечно вивести ім'я людини?"),
        [
          L("Removing the word `script`", "Вилучивши слово `script`"),
          L("In an HTML comment", "В HTML-коментарі"),
          L("With `innerHTML`", "Через `innerHTML`"),
          L("As text, escaping `<`, `&` and quotes", "Як текст, екрануючи `<`, `&` та лапки"),
        ],
        "d",
      ),
      q(
        "3",
        L("Is a hidden field suitable for a user's role?\n\n```html\n<input type=\"hidden\" name=\"role\" value=\"user\">\n```", "Чи годиться приховане поле для ролі користувача?\n\n```html\n<input type=\"hidden\" name=\"role\" value=\"user\">\n```"),
        [
          L("Yes, with POST", "Так, із POST"),
          L("Yes, it isn't visible", "Так, його не видно"),
          L("No, anyone can change it", "Ні, її легко змінити"),
          L("Yes, with `disabled`", "Так, із `disabled`"),
        ],
        "c",
        L("No, anyone can change it to `admin`", "Ні, будь-хто змінить її на `admin`"),
      ),
      q(
        "4",
        L("What does `integrity` check?", "Що перевіряє `integrity`?"),
        [
          L("That the file wasn't replaced", "Що файл не підмінили"),
          L("The license", "Ліцензію"),
          L("That the file exists", "Що файл існує"),
          L("That the file has no errors", "Що у файлі немає помилок"),
        ],
        "a",
      ),
      q(
        "5",
        L("What does a CSRF token protect from?", "Від чого захищає CSRF-токен?"),
        [
          L("From XSS", "Від XSS"),
          L("From password guessing", "Від підбору пароля"),
          L("From viruses", "Від вірусів"),
          L("From forged requests", "Від підроблених форм"),
        ],
        "d",
        L("From a form sent by another site on behalf of your visitor", "Від форми, яку чужий сайт надсилає від імені вашого відвідувача"),
      ),
      q(
        "6",
        L("What will CSP `script-src 'self'` block?", "Що заблокує CSP `script-src 'self'`?"),
        [
          L("`<button onclick=\"…\">`", "`<button onclick=\"…\">`"),
          L("`<script src=\"/app.js\">`", "`<script src=\"/app.js\">`"),
          L("`<style>`", "`<style>`"),
          L("A script from a foreign CDN", "Скрипт із чужого CDN"),
        ],
        ["a", "d"],
      ),
    ]),
  ],
};
