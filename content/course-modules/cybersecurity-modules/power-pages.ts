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
    ]),
  ],
};
