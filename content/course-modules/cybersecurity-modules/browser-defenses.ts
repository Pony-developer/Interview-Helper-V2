import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const CSP_CASES = `
const policies = {
  strict: "default-src 'self'; script-src 'self' 'nonce-r4nd0m' 'strict-dynamic'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
  "legacy portal": "default-src 'self' 'unsafe-inline' 'unsafe-eval' https:; img-src * data:",
  "web resource": "Script-Src 'self' 'unsafe-inline' 'nonce-abc123'; object-src 'none'; base-uri 'none'; frame-ancestors https://contoso.crm4.dynamics.com",
  "frame only": "frame-ancestors 'none'",
  cdn: "default-src 'none'; script-src 'self' data: *; base-uri 'self'; frame-ancestors 'self'",
};

for (const [name, header] of Object.entries(policies)) {
  const issues = audit(header);
  console.log(name + ": " + (issues.length ? issues.length + " issue(s)" : "OK"));
  for (const issue of issues) console.log("  - " + issue);
}
`;

export const browserDefensesModule: ModuleDef = {
  slug: "sec-browser-defenses",
  title: L("Browser defences: CSP, CORS, cookies and headers", "Захист у браузері: CSP, CORS, cookie та заголовки"),
  slides: [
    lecture("content-security-policy", L("Content Security Policy in Dynamics 365 and Power Pages", "Content Security Policy у Dynamics 365 і Power Pages")),
    lecture("cors-cookies-headers", L("Same-origin policy, CORS, cookies and security headers", "Політика одного джерела, CORS, cookie та заголовки безпеки")),
    jsPractice({
      slug: "csp-audit",
      title: L("Practice: Audit a Content Security Policy", "Практика: Аудит Content Security Policy"),
      starter: `function audit(header) {
  return header.includes("unsafe-inline") ? ["script-src allows 'unsafe-inline'"] : [];
}
` + CSP_CASES,
      solution: `function parse(header) {
  const directives = new Map();
  for (const part of header.split(";")) {
    const [name, ...values] = part.trim().split(/\\s+/);
    if (!name) continue;
    const key = name.toLowerCase();
    if (!directives.has(key)) directives.set(key, values);
  }
  return directives;
}

function audit(header) {
  const d = parse(header);
  const issues = [];
  const scripts = d.get("script-src") ?? d.get("default-src");
  if (!scripts) {
    issues.push("no script-src or default-src: scripts load from anywhere");
  } else {
    const hasNonceOrHash = scripts.some((v) => /^'(nonce|sha256|sha384|sha512)-/.test(v));
    if (scripts.includes("'unsafe-inline'") && !hasNonceOrHash) issues.push("script-src allows 'unsafe-inline'");
    if (scripts.includes("'unsafe-eval'")) issues.push("script-src allows 'unsafe-eval'");
    if (scripts.includes("*") || scripts.includes("https:") || scripts.includes("http:")) issues.push("script-src allows any host");
    if (scripts.includes("data:")) issues.push("script-src allows data: URLs");
  }
  const defaultNone = (d.get("default-src") ?? []).includes("'none'");
  if (!d.has("object-src") && !defaultNone) issues.push("object-src should be 'none'");
  if (!d.has("base-uri")) issues.push("base-uri is missing");
  if (!d.has("frame-ancestors")) issues.push("frame-ancestors is missing: the page can be framed");
  return issues;
}
` + CSP_CASES,
      expectedOutput: "strict: OK\nlegacy portal: 6 issue(s)\n  - script-src allows 'unsafe-inline'\n  - script-src allows 'unsafe-eval'\n  - script-src allows any host\n  - object-src should be 'none'\n  - base-uri is missing\n  - frame-ancestors is missing: the page can be framed\nweb resource: OK\nframe only: 3 issue(s)\n  - no script-src or default-src: scripts load from anywhere\n  - object-src should be 'none'\n  - base-uri is missing\ncdn: 2 issue(s)\n  - script-src allows any host\n  - script-src allows data: URLs\n",
    }),
    quiz("browser-defenses-quiz", L("Quiz: CSP, CORS, cookies and headers", "Квіз: CSP, CORS, cookie та заголовки"), [
      q(
        "nonce",
        L(
          "A policy has `script-src 'self' 'nonce-abc' 'unsafe-inline'`. What happens to an inline script without the nonce in a modern browser?",
          "Політика має `script-src 'self' 'nonce-abc' 'unsafe-inline'`. Що станеться з inline-скриптом без nonce в сучасному браузері?",
        ),
        [
          L("It runs, because 'unsafe-inline' allows it", "Виконається, бо 'unsafe-inline' це дозволяє"),
          L("It is blocked", "Буде заблокований"),
          L("The whole policy is ignored", "Уся політика ігнорується"),
          L("It runs only on HTTPS", "Виконається лише на HTTPS"),
        ],
        "b",
        L("It is blocked: when a nonce or hash is present, 'unsafe-inline' is ignored", "Буде заблокований: коли є nonce чи хеш, 'unsafe-inline' ігнорується"),
      ),
      q(
        "report-only",
        L(
          "You are turning on CSP for a model-driven app with many old web resources. What is the safe first step?",
          "Ви вмикаєте CSP для модельного застосунку з багатьма старими веб-ресурсами. Який безпечний перший крок?",
        ),
        [
          L("Enforce the strictest policy right away", "Одразу застосувати найсуворішу політику"),
          L("Run it in report-only mode", "Запустити в режимі report-only"),
          L("Add 'unsafe-inline' and 'unsafe-eval' forever", "Назавжди додати 'unsafe-inline' і 'unsafe-eval'"),
          L("Disable CSP in Power Pages instead", "Натомість вимкнути CSP у Power Pages"),
        ],
        "b",
        L("Run it in report-only mode with a reporting endpoint, fix the violations, then enforce", "Запустити в режимі лише звітів із точкою звітування, виправити порушення, потім застосувати"),
      ),
      q(
        "cors",
        L(
          "Which CORS response lets any website read a portal API's responses with the user's cookies?",
          "Яка відповідь CORS дозволяє будь-якому сайту читати відповіді API порталу з cookie користувача?",
        ),
        [
          L("`Access-Control-Allow-Origin: *` without credentials", "`Access-Control-Allow-Origin: *` без облікових даних"),
          L("A reflected Origin with credentials allowed", "Відбитий Origin із дозволеними credentials"),
          L("No CORS headers at all", "Жодних заголовків CORS"),
          L("`Access-Control-Allow-Origin: https://portal.contoso.com`", "`Access-Control-Allow-Origin: https://portal.contoso.com`"),
        ],
        "b",
        L("Reflecting the request's Origin back together with `Access-Control-Allow-Credentials: true`", "Повернення Origin із запиту разом із `Access-Control-Allow-Credentials: true`"),
      ),
      q(
        "cookie-flags",
        L("Which attributes should a session cookie have? (choose all)", "Які атрибути має мати сесійна cookie? (оберіть усі)"),
        [L("Secure", "Secure"), L("HttpOnly", "HttpOnly"), L("SameSite=Lax or Strict", "SameSite=Lax або Strict"), L("Domain set to the parent domain, to share it widely", "Domain на батьківський домен, щоб ділитися нею ширше")],
        ["a", "b", "c"],
      ),
      q(
        "hsts",
        L("What does `Strict-Transport-Security` do?", "Що робить `Strict-Transport-Security`?"),
        [
          L("Encrypts cookies", "Шифрує cookie"),
          L("Forces HTTPS for a time", "Вимагає HTTPS на певний час"),
          L("Blocks inline scripts", "Блокує inline-скрипти"),
          L("Prevents MIME sniffing", "Запобігає вгадуванню MIME-типу"),
        ],
        "b",
        L("Makes the browser use only HTTPS for the site for the given time", "Змушує браузер використовувати для сайту лише HTTPS упродовж заданого часу"),
      ),
    ]),
  ],
};
