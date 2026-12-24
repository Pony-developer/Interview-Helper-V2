import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const PERMISSION_CASES = `
const permissions = [
  { name: "Own cases", table: "incident", scope: "Contact", privileges: ["read", "create", "write"], roles: ["Authenticated Users"] },
  { name: "Company cases", table: "incident", scope: "Account", privileges: ["read"], roles: ["Customer Admin"] },
  { name: "Own profile", table: "contact", scope: "Self", privileges: ["read", "write"], roles: ["Authenticated Users"] },
  { name: "Knowledge articles", table: "knowledgearticle", scope: "Global", privileges: ["read"], roles: ["Anonymous Users", "Authenticated Users"] },
  { name: "All cases (admins)", table: "incident", scope: "Global", privileges: ["read", "write", "delete"], roles: ["Administrators"] },
];

const anna = { name: "Anna", contactId: "c1", accountId: "a1", roles: ["Authenticated Users", "Customer Admin"] };
const bohdan = { name: "Bohdan", contactId: "c2", accountId: "a2", roles: ["Authenticated Users"] };
const visitor = { name: "Visitor", contactId: null, accountId: null, roles: ["Anonymous Users"] };

const records = {
  "CS-1": { table: "incident", id: "CS-1", contactId: "c1", accountId: "a1" },
  "CS-2": { table: "incident", id: "CS-2", contactId: "c3", accountId: "a1" },
  "CS-3": { table: "incident", id: "CS-3", contactId: "c2", accountId: "a2" },
  c1: { table: "contact", id: "c1", accountId: "a1" },
  c2: { table: "contact", id: "c2", accountId: "a2" },
  "KA-1": { table: "knowledgearticle", id: "KA-1" },
};

const checks = [
  [anna, "read", "CS-1"],
  [anna, "write", "CS-2"],
  [anna, "read", "CS-2"],
  [anna, "read", "CS-3"],
  [bohdan, "read", "CS-2"],
  [bohdan, "delete", "CS-3"],
  [anna, "write", "c1"],
  [anna, "write", "c2"],
  [visitor, "read", "KA-1"],
  [visitor, "read", "CS-1"],
];

for (const [user, privilege, id] of checks) {
  console.log(user.name + " " + privilege + " " + id + ": " + decide(user, privilege, records[id], permissions));
}
`;

const EXPOSURE_CASES = `
const partnerPortal = {
  name: "Partner portal",
  anonymousAccess: true,
  publicTables: ["knowledgearticle"],
  settings: {
    "Webapi/contact/enabled": "true",
    "Webapi/contact/fields": "firstname, emailaddress1",
    "Webapi/incident/enabled": "True",
    "Webapi/incident/fields": "*",
    "Webapi/account/enabled": "false",
    "Webapi/account/fields": "name",
    "Webapi/lead/enabled": "true",
    "Webapi/lead/fields": "fullname",
    "Webapi/knowledgearticle/enabled": "true",
    "Webapi/knowledgearticle/fields": "title,content",
  },
  permissions: [
    { table: "contact", scope: "Self", privileges: ["read", "write"], roles: ["Authenticated Users"] },
    { table: "contact", scope: "Global", privileges: ["read"], roles: ["Partners", "Anonymous Users"] },
    { table: "incident", scope: "Global", privileges: ["read"], roles: ["Anonymous Users"] },
    { table: "account", scope: "Global", privileges: ["read"], roles: ["Anonymous Users"] },
    { table: "account", scope: "Global", privileges: ["create"], roles: ["Anonymous Users"] },
    { table: "lead", scope: "Global", privileges: ["create"], roles: ["Anonymous Users"] },
    { table: "invoice", scope: "Global", privileges: ["read"], roles: ["Administrators"] },
    { table: "email", scope: "Contact", privileges: ["read"], roles: ["Anonymous Users"] },
    { table: "knowledgearticle", scope: "Global", privileges: ["read"], roles: ["Anonymous Users"] },
  ],
};

const sites = [
  partnerPortal,
  { ...partnerPortal, name: "Partner portal, switch off", anonymousAccess: false },
  { ...partnerPortal, name: "Help center", permissions: partnerPortal.permissions.filter((p) => p.table === "knowledgearticle") },
];

for (const site of sites) {
  console.log("== " + site.name);
  for (const line of exposure(site)) console.log(line);
}
`;

export const powerPagesModule: ModuleDef = {
  slug: "sec-power-pages",
  title: L("Power Pages security", "Безпека Power Pages"),
  slides: [
    lecture("portal-access-model", L("Identity, web roles and table permissions", "Ідентичність, веб-ролі та дозволи таблиць")),
    lecture("portal-hardening", L("Hardening a Power Pages site", "Захист сайту Power Pages")),
    jsPractice({
      slug: "table-permissions",
      title: L("Practice: Evaluate table permissions", "Практика: Обчисліть дозволи таблиць"),
      starter: `function decide(user, privilege, record, permissions) {
  return permissions.some((p) => p.table === record.table) ? "allowed" : "denied";
}
` + PERMISSION_CASES,
      solution: `function inScope(permission, user, record) {
  switch (permission.scope) {
    case "Global":
      return true;
    case "Contact":
      return user.contactId !== null && record.contactId === user.contactId;
    case "Account":
      return user.accountId !== null && record.accountId === user.accountId;
    case "Self":
      return user.contactId !== null && record.table === "contact" && record.id === user.contactId;
    default:
      return false;
  }
}

function decide(user, privilege, record, permissions) {
  const match = permissions.find(
    (p) =>
      p.table === record.table &&
      p.privileges.includes(privilege) &&
      p.roles.some((role) => user.roles.includes(role)) &&
      inScope(p, user, record),
  );
  return match ? "allowed by " + match.name + " (" + match.scope + ")" : "denied";
}
` + PERMISSION_CASES,
      expectedOutput: "Anna read CS-1: allowed by Own cases (Contact)\nAnna write CS-2: denied\nAnna read CS-2: allowed by Company cases (Account)\nAnna read CS-3: denied\nBohdan read CS-2: denied\nBohdan delete CS-3: denied\nAnna write c1: allowed by Own profile (Self)\nAnna write c2: denied\nVisitor read KA-1: allowed by Knowledge articles (Global)\nVisitor read CS-1: denied\n",
    }),
    lecture("portal-data-leaks", L("How portals leaked millions of records, and how to check yours", "Як портали віддали мільйони записів і як перевірити свій")),
    jsPractice({
      slug: "portal-exposure",
      title: L("Practice: What can a stranger read?", "Практика: Що може прочитати стороння людина?"),
      starter: `function exposure(site) {
  // your code: one line per table that anonymous visitors can read, then a summary line
  return site.permissions.map((p) => p.table);
}
` + EXPOSURE_CASES,
      solution: `function exposure(site) {
  if (!site.anonymousAccess) return ["anonymous access to Dataverse is off: nothing to read"];

  const readable = site.permissions.filter(
    (p) => p.scope === "Global" && p.privileges.includes("read") && p.roles.includes("Anonymous Users"),
  );
  const tables = [...new Set(readable.map((p) => p.table))].sort();

  let problems = 0;
  const lines = tables.map((table) => {
    if (site.publicTables.includes(table)) return table + ": public on purpose";
    problems++;
    const enabled = (site.settings["Webapi/" + table + "/enabled"] ?? "").toLowerCase() === "true";
    if (!enabled) return table + ": readable on pages only";
    const columns = (site.settings["Webapi/" + table + "/fields"] ?? "").split(",").map((c) => c.trim()).filter(Boolean);
    if (columns.length === 0 || columns.includes("*")) return table + ": readable on pages, /_api needs a list of columns";
    return table + ": open through /_api (" + columns.join(", ") + ")";
  });
  lines.push(problems === 0 ? "OK" : "Fix " + problems + " table permission(s)");
  return lines;
}
` + EXPOSURE_CASES,
      expectedOutput: "== Partner portal\naccount: readable on pages only\ncontact: open through /_api (firstname, emailaddress1)\nincident: readable on pages, /_api needs a list of columns\nknowledgearticle: public on purpose\nFix 3 table permission(s)\n== Partner portal, switch off\nanonymous access to Dataverse is off: nothing to read\n== Help center\nknowledgearticle: public on purpose\nOK\n",
    }),
    quiz("power-pages-quiz", L("Quiz: Power Pages security", "Квіз: Безпека Power Pages"), [
      q(
        "global-scope",
        L(
          "A table permission on `incident` with Global scope and Read is assigned to the Authenticated Users web role. What happens?",
          "Дозвіл таблиці на `incident` з областю Global і Read призначено веб-ролі Authenticated Users. Що станеться?",
        ),
        [
          L("Each customer sees only their own cases", "Кожен клієнт бачить лише свої звернення"),
          L("Every signed-in user sees all cases", "Кожен, хто ввійшов, бачить усі звернення"),
          L("Nothing: Global scope is only for admins", "Нічого: область Global лише для адміністраторів"),
          L("Only cases of the user's account are visible", "Видно лише звернення акаунта користувача"),
        ],
        "b",
        L("Every signed-in user can read every case in the environment", "Кожен, хто увійшов, може читати всі звернення в середовищі"),
      ),
      q(
        "web-api",
        L(
          "What does the Power Pages Web API need before a page script can update contacts through it? (choose all)",
          "Що потрібно Web API Power Pages, перш ніж скрипт сторінки зможе оновлювати через нього контакти? (оберіть усі)",
        ),
        [
          L("The site setting `Webapi/contact/enabled` set to true", "Налаштування сайту `Webapi/contact/enabled` зі значенням true"),
          L("The site setting `Webapi/contact/fields` listing the allowed columns", "Налаштування сайту `Webapi/contact/fields` зі списком дозволених стовпців"),
          L("A table permission that grants Write on contact to the user's web role", "Дозвіл таблиці, що дає Write на contact веб-ролі користувача"),
          L("A client secret in the page's JavaScript", "Секрет клієнта в JavaScript сторінки"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "liquid",
        L("A Liquid template prints `{{ request.params.q }}` on a search page. What should it be?", "Шаблон Liquid виводить `{{ request.params.q }}` на сторінці пошуку. Яким він має бути?"),
        [
          L("`{{ request.params.q | escape }}`", "`{{ request.params.q | escape }}`"),
          L("`{{ request.params.q | upcase }}`", "`{{ request.params.q | upcase }}`"),
          L("It's fine as is", "Нормально як є"),
          L("`{% raw %}` around it", "`{% raw %}` навколо"),
        ],
        "a",
      ),
      q(
        "page-permissions",
        L("A page is restricted to the Partners web role. Is the data shown on it protected?", "Сторінку обмежено веб-роллю Partners. Чи захищено дані, які на ній показано?"),
        [
          L("Yes, page permissions protect all data", "Так, дозволи сторінки захищають усі дані"),
          L("Only with correct table permissions", "Лише з правильними дозволами на таблиці"),
          L("Yes, if the page is hidden from the menu", "Так, якщо сторінку сховано з меню"),
          L("Only for anonymous users", "Лише для анонімних користувачів"),
        ],
        "b",
        L("Only if the table permissions on the tables it reads are also correct", "Лише якщо дозволи таблиць, які вона читає, теж правильні"),
      ),
      q(
        "registration",
        L(
          "A partner portal should be used only by invited partners. Which settings fit? (choose all)",
          "Партнерським порталом мають користуватися лише запрошені партнери. Які налаштування підходять? (оберіть усі)",
        ),
        [
          L("Turn off open registration and use invitations", "Вимкнути відкриту реєстрацію й використовувати запрошення"),
          L("Use Microsoft Entra ID or Entra External ID instead of local accounts", "Використовувати Microsoft Entra ID чи Entra External ID замість локальних облікових записів"),
          L("Give the Authenticated Users role Global access to all partner tables", "Дати ролі Authenticated Users доступ Global до всіх партнерських таблиць"),
          L("Allow anonymous access to the Web API to simplify scripts", "Дозволити анонімний доступ до Web API, щоб спростити скрипти"),
        ],
        ["a", "b"],
      ),
      q(
        "leak-cause",
        L(
          "What was behind the mass leaks from Power Pages sites in the summer of 2026, according to the published analyses?",
          "Що, за опублікованими аналізами, стало причиною масових витоків із сайтів Power Pages улітку 2026 року?",
        ),
        [
          L("A flaw in Dataverse encryption", "Помилка в шифруванні Dataverse"),
          L("Stolen administrator passwords", "Викрадені паролі адміністраторів"),
          L("Read for Anonymous Users on sensitive tables", "Read для Anonymous Users на чутливих таблицях"),
          L("An SQL injection in the search page of the standard template", "SQL-ін'єкція на сторінці пошуку стандартного шаблону"),
        ],
        "c",
        L("Together with an enabled Web API this let anyone page through the tables without signing in", "Разом з увімкненим Web API це дало змогу будь-кому перегортати таблиці без входу"),
      ),
      q(
        "anonymous-switch",
        L(
          "Your site has no public data. Which single setting protects it even if a maker later adds a wrong permission for Anonymous Users?",
          "На вашому сайті немає публічних даних. Яке одне налаштування захистить його, навіть якщо мейкер згодом додасть хибний дозвіл для Anonymous Users?",
        ),
        [
          L("Turning off anonymous access to Dataverse in the admin center", "Вимкнути анонімний доступ до Dataverse в центрі адміністрування"),
          L("Hiding the pages from the site menu and from search engines, and renaming their addresses", "Сховати сторінки з меню сайту та пошукових систем і змінити їхні адреси"),
          L("A Content Security Policy", "Content Security Policy"),
          L("A longer session timeout", "Довший тайм-аут сеансу"),
        ],
        "a",
        L("It overrides table permissions for reading; contact forms can still create records", "Воно сильніше за дозволи таблиць на читання; форми й далі можуть створювати записи"),
      ),
    ]),
  ],
};
