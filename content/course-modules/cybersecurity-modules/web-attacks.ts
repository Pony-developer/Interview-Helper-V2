import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const ENCODING_CASES = `
const values = ["<img src=x onerror=alert(1)>", "Tom \\"the boss\\" O'Neil", "</script><script>alert(1)</script>", "a&b=c d/é"];
for (const v of values) {
  console.log("html: <span title=\\"" + html(v) + "\\">" + html(v) + "</span>");
  console.log("js:   var name = '" + js(v) + "';");
  console.log("url:  /search?q=" + url(v));
}

const links = [
  "https://learn.microsoft.com/power-apps/",
  "/main.aspx?etn=account&pagetype=entityrecord",
  "javascript:alert(document.cookie)",
  "  JaVaScRiPt:alert(1)",
  "data:text/html,<script>alert(1)</script>",
  "mailto:support@contoso.com",
  "http://[not a url",
];
for (const link of links) console.log("href: " + safeHref(link));
`;

export const webAttacksModule: ModuleDef = {
  slug: "sec-web-attacks",
  title: L("Web attacks: XSS, CSRF and clickjacking", "Вебатаки: XSS, CSRF і clickjacking"),
  slides: [
    lecture("xss", L("Cross-site scripting and output encoding", "Міжсайтовий скриптинг і кодування виводу")),
    lecture("csrf-clickjacking", L("CSRF, clickjacking and open redirects", "CSRF, clickjacking і відкриті перенаправлення")),
    jsPractice({
      slug: "context-encoding",
      title: L("Practice: Encode for the context", "Практика: Кодування під контекст"),
      starter: `function html(s) {
  return s;
}

function js(s) {
  return s;
}

function url(s) {
  return s;
}

function safeHref(s) {
  return s;
}
` + ENCODING_CASES,
      solution: `const HTML_ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };

function html(s) {
  return s.replace(/[&<>"']/g, (ch) => HTML_ENTITIES[ch]);
}

function js(s) {
  return s.replace(/[^A-Za-z0-9 ,.]/g, (ch) => "\\\\u" + ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0"));
}

function url(s) {
  return encodeURIComponent(s);
}

const SAFE_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);

function safeHref(s) {
  try {
    const parsed = new URL(s, "https://contoso.crm4.dynamics.com");
    return SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.href : "about:blank";
  } catch {
    return "about:blank";
  }
}
` + ENCODING_CASES,
      expectedOutput: "html: <span title=\"&lt;img src=x onerror=alert(1)&gt;\">&lt;img src=x onerror=alert(1)&gt;</span>\njs:   var name = '\\u003Cimg src\\u003Dx onerror\\u003Dalert\\u00281\\u0029\\u003E';\nurl:  /search?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E\nhtml: <span title=\"Tom &quot;the boss&quot; O&#x27;Neil\">Tom &quot;the boss&quot; O&#x27;Neil</span>\njs:   var name = 'Tom \\u0022the boss\\u0022 O\\u0027Neil';\nurl:  /search?q=Tom%20%22the%20boss%22%20O'Neil\nhtml: <span title=\"&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;\">&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;</span>\njs:   var name = '\\u003C\\u002Fscript\\u003E\\u003Cscript\\u003Ealert\\u00281\\u0029\\u003C\\u002Fscript\\u003E';\nurl:  /search?q=%3C%2Fscript%3E%3Cscript%3Ealert(1)%3C%2Fscript%3E\nhtml: <span title=\"a&amp;b=c d/é\">a&amp;b=c d/é</span>\njs:   var name = 'a\\u0026b\\u003Dc d\\u002F\\u00E9';\nurl:  /search?q=a%26b%3Dc%20d%2F%C3%A9\nhref: https://learn.microsoft.com/power-apps/\nhref: https://contoso.crm4.dynamics.com/main.aspx?etn=account&pagetype=entityrecord\nhref: about:blank\nhref: about:blank\nhref: about:blank\nhref: mailto:support@contoso.com\nhref: about:blank\n",
    }),
    quiz("web-attacks-quiz", L("Quiz: XSS, CSRF and clickjacking", "Квіз: XSS, CSRF і clickjacking"), [
      q(
        "stored-xss",
        L(
          "An HTML web resource shows the description of an account with `innerHTML`. A user saves `<img src=x onerror=...>` as the description. What kind of attack is it?",
          "HTML веб-ресурс показує опис акаунта через `innerHTML`. Користувач зберігає в описі `<img src=x onerror=...>`. Який це вид атаки?",
        ),
        [L("Reflected XSS", "Відбитий XSS"), L("Stored XSS", "Збережений XSS"), L("CSRF", "CSRF"), L("SQL injection", "SQL-ін'єкція")],
        "b",
      ),
      q(
        "fix-xss",
        L("What is the best fix for the previous web resource?", "Яке найкраще виправлення для попереднього веб-ресурсу?"),
        [
          L("Set `textContent` instead of `innerHTML`", "Присвоювати `textContent` замість `innerHTML`"),
          L("Remove the word `script` from the text", "Видаляти з тексту слово `script`"),
          L("Validate the description in a form script", "Перевіряти опис у скрипті форми"),
          L("Use `outerHTML`", "Використати `outerHTML`"),
        ],
        "a",
      ),
      q(
        "samesite",
        L(
          "Which cookie attribute stops the browser from sending a session cookie with a cross-site POST from another site?",
          "Який атрибут cookie не дає браузеру надсилати сесійну cookie з міжсайтовим POST з іншого сайту?",
        ),
        [L("HttpOnly", "HttpOnly"), L("Secure", "Secure"), L("SameSite", "SameSite"), L("Path=/", "Path=/")],
        "c",
        L("SameSite=Lax or Strict", "SameSite=Lax або Strict"),
      ),
      q(
        "clickjacking",
        L("Which headers protect a portal from being framed by an attacker's site? (choose all)", "Які заголовки захищають портал від вбудовування у фрейм сайтом зловмисника? (оберіть усі)"),
        [
          L("Content-Security-Policy: frame-ancestors 'self'", "Content-Security-Policy: frame-ancestors 'self'"),
          L("X-Frame-Options: SAMEORIGIN", "X-Frame-Options: SAMEORIGIN"),
          L("Access-Control-Allow-Origin: *", "Access-Control-Allow-Origin: *"),
          L("X-Content-Type-Options: nosniff", "X-Content-Type-Options: nosniff"),
        ],
        ["a", "b"],
      ),
      q(
        "open-redirect",
        L(
          "A portal sign-in page redirects to `?returnUrl=` after login. Which check prevents an open redirect?",
          "Сторінка входу порталу після входу перенаправляє на `?returnUrl=`. Яка перевірка запобігає відкритому перенаправленню?",
        ),
        [
          L("The URL must start with `http`", "URL має починатися з `http`"),
          L("Allow only relative paths or listed hosts", "Лише відносні шляхи або хости зі списку"),
          L("Encode it with `encodeURIComponent`", "Закодувати його через `encodeURIComponent`"),
          L("Check that it contains the portal's domain name anywhere", "Перевірити, що він десь містить домен порталу"),
        ],
        "b",
        L("Allow only relative paths starting with a single `/`, or hosts from an allow-list", "Дозволяти лише відносні шляхи, що починаються з одного `/`, або хости зі списку дозволеного"),
      ),
    ]),
  ],
};
