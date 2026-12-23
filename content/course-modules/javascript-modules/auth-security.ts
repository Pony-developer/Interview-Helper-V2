import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const authSecurityModule: ModuleDef = {
  slug: "auth-security",
  title: L("Authentication and secure code", "Автентифікація та безпечний код"),
  slides: [
    lecture("auth-spa", L("Logging in from a single-page app", "Вхід в односторінковому застосунку")),
    lecture("secure-coding", L("Secure coding habits", "Звички безпечного коду")),
    jsPractice({
      slug: "jwt-inspect",
      title: L("Practice: Read a JWT", "Практика: Прочитайте JWT"),
      starter: `function inspect(token, now) {
  return { valid: true };
}

const encode = (obj) => {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
};
const make = (header, payload) => \`\${encode(header)}.\${encode(payload)}.c2lnbmF0dXJl\`;
const now = 1_800_000_000;
const tokens = [
  make({ alg: "HS256" }, { sub: "42", name: "Оля ✓", exp: now + 600 }),
  make({ alg: "HS256" }, { sub: "42", exp: now }),
  make({ alg: "HS256" }, { sub: "42", exp: now + 600, nbf: now + 60 }),
  make({ alg: "none" }, { sub: "1", exp: now + 600 }),
  "not.a-token",
  "a.b.c",
];
for (const token of tokens) console.log(inspect(token, now));
`,
      solution: `function decodePart(part) {
  const base64 = part.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="));
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

function inspect(token, now) {
  const parts = token.split(".");
  if (parts.length !== 3) return { valid: false, reason: "malformed" };
  let header;
  let payload;
  try {
    header = decodePart(parts[0]);
    payload = decodePart(parts[1]);
  } catch {
    return { valid: false, reason: "malformed" };
  }
  if (header.alg === "none") return { valid: false, reason: "unsigned" };
  if (payload.exp !== undefined && payload.exp <= now) return { valid: false, reason: "expired" };
  if (payload.nbf !== undefined && payload.nbf > now) return { valid: false, reason: "not yet valid" };
  return { valid: true, user: payload.sub, name: payload.name, expiresIn: payload.exp - now };
}

const encode = (obj) => {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
};
const make = (header, payload) => \`\${encode(header)}.\${encode(payload)}.c2lnbmF0dXJl\`;
const now = 1_800_000_000;
const tokens = [
  make({ alg: "HS256" }, { sub: "42", name: "Оля ✓", exp: now + 600 }),
  make({ alg: "HS256" }, { sub: "42", exp: now }),
  make({ alg: "HS256" }, { sub: "42", exp: now + 600, nbf: now + 60 }),
  make({ alg: "none" }, { sub: "1", exp: now + 600 }),
  "not.a-token",
  "a.b.c",
];
for (const token of tokens) console.log(inspect(token, now));
`,
      expectedOutput: "{ valid: true, user: '42', name: 'Оля ✓', expiresIn: 600 }\n{ valid: false, reason: 'expired' }\n{ valid: false, reason: 'not yet valid' }\n{ valid: false, reason: 'unsigned' }\n{ valid: false, reason: 'malformed' }\n{ valid: false, reason: 'malformed' }\n",
    }),
    jsPractice({
      slug: "sanitize-html",
      title: L("Practice: Clean HTML with an allow-list", "Практика: Очистіть HTML за списком дозволеного"),
      starter: `function sanitize(nodes) {
  return nodes.map((n) => (typeof n === "string" ? n : \`<\${n.tag}>\${sanitize(n.children ?? [])}</\${n.tag}>\`)).join("");
}

const comment = [
  { tag: "p", attrs: { onclick: "steal()", class: "x" }, children: ["Hi ", { tag: "b", children: ["<you>"] }, "!"] },
  { tag: "a", attrs: { href: "javascript:alert(1)" }, children: ["click"] },
  { tag: "a", attrs: { href: "https://x.ua/?a=1&b=\\"2\\"" }, children: ["docs"] },
  { tag: "a", attrs: { href: "JaVaScRiPt:alert(2)" }, children: ["sneaky"] },
  { tag: "script", children: ["alert(3)"] },
  { tag: "div", children: [{ tag: "i", children: ["kept"] }, { tag: "br" }, { tag: "img", attrs: { src: "x", onerror: "steal()" } }] },
  { tag: "a", attrs: { href: "mailto:hi@x.ua", target: "_blank" }, children: ["mail"] },
];
console.log(sanitize(comment));
`,
      solution: `const ALLOWED = new Set(["b", "i", "p", "ul", "li", "a", "br"]);
const DROP_WITH_CONTENT = new Set(["script", "style"]);
const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

const escape = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function safeHref(href) {
  try {
    const url = new URL(href);
    return SAFE_PROTOCOLS.has(url.protocol) ? href : null;
  } catch {
    return null;
  }
}

function sanitize(nodes) {
  return nodes
    .map((node) => {
      if (typeof node === "string") return escape(node);
      const tag = node.tag.toLowerCase();
      if (DROP_WITH_CONTENT.has(tag)) return "";
      const inner = sanitize(node.children ?? []);
      if (!ALLOWED.has(tag)) return inner;
      if (tag === "br") return "<br>";
      if (tag === "a") {
        const href = safeHref(node.attrs?.href ?? "");
        const attr = href ? \` href="\${escape(href)}"\` : "";
        return \`<a\${attr} rel="nofollow noopener">\${inner}</a>\`;
      }
      return \`<\${tag}>\${inner}</\${tag}>\`;
    })
    .join("");
}

const comment = [
  { tag: "p", attrs: { onclick: "steal()", class: "x" }, children: ["Hi ", { tag: "b", children: ["<you>"] }, "!"] },
  { tag: "a", attrs: { href: "javascript:alert(1)" }, children: ["click"] },
  { tag: "a", attrs: { href: "https://x.ua/?a=1&b=\\"2\\"" }, children: ["docs"] },
  { tag: "a", attrs: { href: "JaVaScRiPt:alert(2)" }, children: ["sneaky"] },
  { tag: "script", children: ["alert(3)"] },
  { tag: "div", children: [{ tag: "i", children: ["kept"] }, { tag: "br" }, { tag: "img", attrs: { src: "x", onerror: "steal()" } }] },
  { tag: "a", attrs: { href: "mailto:hi@x.ua", target: "_blank" }, children: ["mail"] },
];
console.log(sanitize(comment));
`,
      expectedOutput: "<p>Hi <b>&lt;you&gt;</b>!</p><a rel=\"nofollow noopener\">click</a><a href=\"https://x.ua/?a=1&amp;b=&quot;2&quot;\" rel=\"nofollow noopener\">docs</a><a rel=\"nofollow noopener\">sneaky</a><i>kept</i><br><a href=\"mailto:hi@x.ua\" rel=\"nofollow noopener\">mail</a>\n",
    }),
    jsPractice({
      slug: "auth-fetch",
      title: L("Practice: Requests with token renewal", "Практика: Запити з оновленням токена"),
      starter: `function createAuthFetch({ request, refresh, onLogout }) {
  return async (url) => (await request(url, "none")).body;
}

let version = 1;
let refreshes = 0;
let canRefresh = true;
const valid = new Set(["token-1"]);
const authFetch = createAuthFetch({
  request: async (url, token) => {
    await new Promise((r) => setTimeout(r, 2));
    return valid.has(token) ? { status: 200, body: \`\${url} with \${token}\` } : { status: 401, body: null };
  },
  refresh: async () => {
    refreshes++;
    await new Promise((r) => setTimeout(r, 5));
    if (!canRefresh) throw new Error("refresh token expired");
    const token = \`token-\${version}\`;
    valid.add(token);
    return token;
  },
  onLogout: () => console.log("-> log in again"),
});

console.log(await authFetch("/me"), "refreshes:", refreshes);
valid.clear();
version = 2;
console.log(await Promise.all([authFetch("/a"), authFetch("/b"), authFetch("/c")]), "refreshes:", refreshes);
valid.clear();
canRefresh = false;
await authFetch("/d").catch((e) => console.log(e.message, "refreshes:", refreshes));
`,
      solution: `function createAuthFetch({ request, refresh, onLogout }) {
  let token = null;
  let renewing = null;

  function renew() {
    renewing ??= refresh().finally(() => {
      renewing = null;
    });
    return renewing;
  }

  async function logout() {
    token = null;
    onLogout();
    throw new Error("logged out");
  }

  return async (url) => {
    try {
      token ??= await renew();
    } catch {
      return logout();
    }
    const used = token;
    let response = await request(url, used);
    if (response.status !== 401) return response.body;

    try {
      token = token === used ? await renew() : token;
    } catch {
      return logout();
    }
    response = await request(url, token);
    if (response.status === 401) return logout();
    return response.body;
  };
}

let version = 1;
let refreshes = 0;
let canRefresh = true;
const valid = new Set(["token-1"]);
const authFetch = createAuthFetch({
  request: async (url, token) => {
    await new Promise((r) => setTimeout(r, 2));
    return valid.has(token) ? { status: 200, body: \`\${url} with \${token}\` } : { status: 401, body: null };
  },
  refresh: async () => {
    refreshes++;
    await new Promise((r) => setTimeout(r, 5));
    if (!canRefresh) throw new Error("refresh token expired");
    const token = \`token-\${version}\`;
    valid.add(token);
    return token;
  },
  onLogout: () => console.log("-> log in again"),
});

console.log(await authFetch("/me"), "refreshes:", refreshes);
valid.clear();
version = 2;
console.log(await Promise.all([authFetch("/a"), authFetch("/b"), authFetch("/c")]), "refreshes:", refreshes);
valid.clear();
canRefresh = false;
await authFetch("/d").catch((e) => console.log(e.message, "refreshes:", refreshes));
`,
      expectedOutput: "/me with token-1 refreshes: 1\n[ '/a with token-2', '/b with token-2', '/c with token-2' ] refreshes: 2\n-> log in again\nlogged out refreshes: 3\n",
    }),
    quiz("auth-quiz", L("Quiz: Authentication and secure code", "Квіз: Автентифікація та безпечний код"), [
      q(
        "jwt-secret",
        L("Why must you never put a password into a JWT?", "Чому в JWT ніколи не можна класти пароль?"),
        [
          L("JWT data is readable", "Дані JWT не зашифровано"),
          L("The signature breaks", "Підпис ламається"),
          L("The token gets too long", "Токен стає задовгим"),
          L("Browsers forbid it", "Браузери це забороняють"),
        ],
        "a",
        L("The data of a JWT isn't encrypted: anyone can read it", "Дані JWT не зашифровано: прочитати їх може будь-хто"),
      ),
      q(
        "authn-authz",
        L("How does authentication differ from authorisation?", "Чим автентифікація відрізняється від авторизації?"),
        [
          L("They are the same", "Це те саме"),
          L("The first is on the client, the second on the server", "Перша на клієнті, друга на сервері"),
          L("The second happens only once", "Друга відбувається лише раз"),
          L("The first answers \"who are you\", the second \"what may you do\"", "Перша відповідає «хто ви», друга — «що вам можна»"),
        ],
        "d",
      ),
      q(
        "hide-button",
        L("The \"Delete\" button is hidden from ordinary users. Is the action protected?", "Кнопку «Видалити» сховано від звичайних користувачів. Чи захищена дія?"),
        [
          L("Yes, if the code is minified", "Так, якщо код мініфіковано"),
          L("Yes, if the button is removed from the DOM", "Так, якщо кнопку прибрано з DOM"),
          L("No: the server must check the rights on every request", "Ні: сервер має перевіряти права в кожному запиті"),
          L("Yes, in production builds", "Так, у продакшн-збірці"),
        ],
        "c",
      ),
      q(
        "pkce",
        L("What does PKCE protect against?", "Від чого захищає PKCE?"),
        [
          L("XSS", "XSS"),
          L("Expired tokens", "Від прострочених токенів"),
          L("A stolen code", "Від крадіжки коду"),
          L("Slow networks", "Від повільної мережі"),
        ],
        "c",
        L("Using an intercepted authorisation code without the secret verifier", "Від використання перехопленого коду авторизації без секретного verifier"),
      ),
      q(
        "random",
        L("What should a reset-password token be generated with?", "Чим генерувати токен для скидання пароля?"),
        [
          L("`Date.now()`", "`Date.now()`"),
          L("`Math.random()`", "`Math.random()`"),
          L("The user's e-mail", "E-mail користувача"),
          L("The `crypto` API", "API `crypto`"),
        ],
        "d",
        L("`crypto.getRandomValues` or `crypto.randomUUID`", "`crypto.getRandomValues` або `crypto.randomUUID`"),
      ),
      q(
        "login-msg",
        L("Which message on a failed login is best?", "Яке повідомлення після невдалого входу найкраще?"),
        [
          L("\"The password should start with a capital letter\"", "«Пароль має починатися з великої літери»"),
          L("\"Your password was 7 characters, not 8\"", "«Ваш пароль мав 7 символів, а не 8»"),
          L("\"This e-mail isn't registered\"", "«Такий e-mail не зареєстровано»"),
          L("\"Wrong e-mail or password\"", "«Хибний e-mail або пароль»"),
        ],
        "d",
      ),
      q(
        "allow-list",
        L("Why are allow-lists safer than block-lists?", "Чому списки дозволеного безпечніші за списки заборонених?"),
        [
          L("They are shorter", "Вони коротші"),
          L("They run faster", "Вони швидші"),
          L("A block-list is never full", "Перелік загроз завжди неповний"),
          L("Browsers support only them", "Браузери підтримують лише їх"),
        ],
        "c",
        L("A list of dangerous things is never complete", "Перелік небезпечного ніколи не буває повним"),
      ),
      q(
        "url-token",
        L("Why shouldn't a token be passed in a URL?", "Чому токен не варто передавати в URL?"),
        [
          L("It makes the request slower", "Запит стає повільнішим"),
          L("The server can't read it", "Сервер не може його прочитати"),
          L("URLs can't contain dots", "URL не може містити крапок"),
          L("It ends up in logs", "Він потрапляє в журнали"),
        ],
        "d",
        L("It ends up in history, logs and the Referer header", "Він потрапляє в історію, журнали й заголовок Referer"),
      ),
    ]),
  ],
};
