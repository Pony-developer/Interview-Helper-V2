import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const securityInterviewModule: ModuleDef = {
  slug: "sec-interview",
  title: L("The security interview for Dynamics 365 developers", "Співбесіда з безпеки для розробника Dynamics 365"),
  slides: [
    lecture("security-interview-questions", L("Typical questions and strong answers", "Типові питання та сильні відповіді")),
    lecture("security-review-checklist", L("A security review checklist for a Dynamics 365 solution", "Чек-лист перевірки безпеки рішення Dynamics 365")),
    jsPractice({
      slug: "solution-audit",
      title: L("Practice: Audit a solution before release", "Практика: Аудит рішення перед релізом"),
      starter: `function audit(solution) {
  // your code: [{ severity, item, problem }, …]
  return [];
}

const solution = {
  name: "ContosoSales",
  roles: [
    { name: "Sales Rep", privileges: [{ table: "opportunity", action: "Delete", depth: "Organization" }, { table: "account", action: "Read", depth: "User" }] },
    { name: "Support", privileges: [{ table: "incident", action: "Write", depth: "BusinessUnit" }] },
  ],
  webResources: [
    { name: "cs_banner.js", content: "div.innerHTML = record.cs_note;" },
    { name: "cs_total.js", content: "span.textContent = total;" },
    { name: "cs_rules.js", content: "eval(config.rule);" },
  ],
  pluginSteps: [
    { name: "CloseDeal", runAs: "System", checksCaller: false },
    { name: "SetNumber", runAs: "Caller", checksCaller: false },
    { name: "ShareCase", runAs: "System", checksCaller: true },
  ],
  tablePermissions: [
    { table: "incident", scope: "Global", webRole: "Anonymous Users", rights: ["Read"] },
    { table: "contact", scope: "Self", webRole: "Authenticated Users", rights: ["Read", "Write"] },
    { table: "knowledgearticle", scope: "Global", webRole: "Authenticated Users", rights: ["Read"] },
  ],
  environmentVariables: [
    { name: "cs_ErpUrl", type: "String", value: "https://erp.example.com" },
    { name: "cs_ErpPassword", type: "String", value: "not-a-real-one" },
    { name: "cs_MapKey", type: "Secret", value: "vault-reference" },
  ],
};

const findings = audit(solution);
for (const f of findings) console.log(\`[\${f.severity}] \${f.item}: \${f.problem}\`);
console.log(\`Release: \${findings.some((f) => f.severity === "high") ? "blocked" : "allowed"}\`);
const clean = audit({ name: "Empty", roles: [], webResources: [], pluginSteps: [], tablePermissions: [], environmentVariables: [] });
console.log(\`Empty solution: \${clean.length} finding(s)\`);
`,
      solution: `const ORDER = { high: 0, medium: 1 };

function audit(solution) {
  const findings = [];
  const add = (severity, item, problem) => findings.push({ severity, item, problem });

  for (const role of solution.roles)
    for (const p of role.privileges)
      if (p.action === "Delete" && p.depth === "Organization") add("medium", role.name, \`can delete every \${p.table}\`);

  for (const file of solution.webResources) {
    if (/\\beval\\s*\\(/.test(file.content)) add("high", file.name, "runs text as code");
    if (/\\.innerHTML\\s*=/.test(file.content)) add("high", file.name, "writes data as HTML");
  }

  for (const step of solution.pluginSteps)
    if (step.runAs === "System" && !step.checksCaller) add("high", step.name, "runs as System without checking the caller");

  for (const p of solution.tablePermissions)
    if (p.scope === "Global" && p.webRole === "Anonymous Users") add("high", p.table, "is open to anonymous visitors");

  for (const v of solution.environmentVariables)
    if (v.type !== "Secret" && /password|secret|key|token/i.test(v.name)) add("medium", v.name, "looks like a secret but is stored as plain text");

  return findings.sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
}

const solution = {
  name: "ContosoSales",
  roles: [
    { name: "Sales Rep", privileges: [{ table: "opportunity", action: "Delete", depth: "Organization" }, { table: "account", action: "Read", depth: "User" }] },
    { name: "Support", privileges: [{ table: "incident", action: "Write", depth: "BusinessUnit" }] },
  ],
  webResources: [
    { name: "cs_banner.js", content: "div.innerHTML = record.cs_note;" },
    { name: "cs_total.js", content: "span.textContent = total;" },
    { name: "cs_rules.js", content: "eval(config.rule);" },
  ],
  pluginSteps: [
    { name: "CloseDeal", runAs: "System", checksCaller: false },
    { name: "SetNumber", runAs: "Caller", checksCaller: false },
    { name: "ShareCase", runAs: "System", checksCaller: true },
  ],
  tablePermissions: [
    { table: "incident", scope: "Global", webRole: "Anonymous Users", rights: ["Read"] },
    { table: "contact", scope: "Self", webRole: "Authenticated Users", rights: ["Read", "Write"] },
    { table: "knowledgearticle", scope: "Global", webRole: "Authenticated Users", rights: ["Read"] },
  ],
  environmentVariables: [
    { name: "cs_ErpUrl", type: "String", value: "https://erp.example.com" },
    { name: "cs_ErpPassword", type: "String", value: "not-a-real-one" },
    { name: "cs_MapKey", type: "Secret", value: "vault-reference" },
  ],
};

const findings = audit(solution);
for (const f of findings) console.log(\`[\${f.severity}] \${f.item}: \${f.problem}\`);
console.log(\`Release: \${findings.some((f) => f.severity === "high") ? "blocked" : "allowed"}\`);
const clean = audit({ name: "Empty", roles: [], webResources: [], pluginSteps: [], tablePermissions: [], environmentVariables: [] });
console.log(\`Empty solution: \${clean.length} finding(s)\`);
`,
      expectedOutput: "[high] cs_banner.js: writes data as HTML\n[high] cs_rules.js: runs text as code\n[high] CloseDeal: runs as System without checking the caller\n[high] incident: is open to anonymous visitors\n[medium] Sales Rep: can delete every opportunity\n[medium] cs_ErpPassword: looks like a secret but is stored as plain text\nRelease: blocked\nEmpty solution: 0 finding(s)\n",
    }),
    quiz("final-quiz", L("Final quiz: cybersecurity for Dynamics 365", "Підсумковий квіз: кібербезпека для Dynamics 365"), [
      q(
        "final-hidden-button",
        L(
          "The client says: \"Only managers can see the Close Deal button, so we're secure.\" What do you answer?",
          "Клієнт каже: «Кнопку Close Deal бачать лише менеджери, тож ми в безпеці». Що ви відповісте?",
        ),
        [
          L("Agree: the button is the only way to close a deal", "Погоджуся: кнопка — єдиний спосіб закрити угоду"),
          L("The action must be protected on the server", "Дію треба захистити на сервері"),
          L("Minify the ribbon JavaScript", "Мініфікувати JavaScript стрічки"),
          L("Move the button to another form", "Перенести кнопку на іншу форму"),
        ],
        "b",
        L("The action must be protected on the server: a privilege on the custom API or a plug-in check; the button only reflects it", "Дію треба захистити на сервері: привілей custom API чи перевірка в плагіні; кнопка лише відображає це"),
      ),
      q(
        "final-portal",
        L(
          "Customers of a portal must see all cases of their own company and nothing else. Which table permission scope?",
          "Клієнти порталу мають бачити всі звернення своєї компанії й нічого більше. Яка область дозволу таблиці?",
        ),
        [L("Global", "Global"), L("Contact", "Contact"), L("Account", "Account"), L("Self", "Self")],
        "c",
      ),
      q(
        "final-integration",
        L(
          "An Azure Function syncs orders into Dataverse. Which setup is the most secure?",
          "Azure Function синхронізує замовлення в Dataverse. Яке налаштування найбезпечніше?",
        ),
        [
          L("A licensed user's name and password in app settings", "Логін і пароль ліцензованого користувача в налаштуваннях застосунку"),
          L("An application user with System Administrator and a never-expiring secret", "Користувач застосунку із System Administrator і секретом, що ніколи не спливає"),
          L("A managed identity mapped to an application user with a custom role for orders only", "Керована ідентичність, прив'язана до користувача застосунку з власною роллю лише для замовлень"),
          L("Anonymous access to the Web API", "Анонімний доступ до Web API"),
        ],
        "c",
      ),
      q(
        "final-xss",
        L("Which code in a web resource is vulnerable to XSS? (choose all)", "Який код у веб-ресурсі вразливий до XSS? (оберіть усі)"),
        [
          L("`el.innerHTML = record.description`", "`el.innerHTML = record.description`"),
          L("`el.textContent = record.description`", "`el.textContent = record.description`"),
          L("`link.href = record.websiteurl` without checking the scheme", "`link.href = record.websiteurl` без перевірки схеми"),
          L("`el.setAttribute(\"title\", record.name)`", "`el.setAttribute(\"title\", record.name)`"),
        ],
        ["a", "c"],
      ),
      q(
        "final-plugin-elevation",
        L(
          "A custom API takes an account id and returns its credit limit, reading with a SYSTEM service. What is missing?",
          "Custom API бере id акаунта й повертає його кредитний ліміт, читаючи сервісом SYSTEM. Чого бракує?",
        ),
        [
          L("Nothing: SYSTEM always has access", "Нічого: SYSTEM завжди має доступ"),
          L("A check of the caller's rights", "Перевірки прав викликача"),
          L("Caching the result", "Кешування результату"),
          L("Making the API private", "Зробити API приватним"),
        ],
        "b",
        L("A check that the caller may read that account and its secured column, or reading with the caller's service", "Перевірки, що викликач може читати цей акаунт і його захищений стовпець, або читання сервісом викликача"),
      ),
      q(
        "final-token",
        L(
          "Which checks must an API do on an Entra ID access token, apart from the signature? (choose all)",
          "Які перевірки, крім підпису, має виконати API для токена доступу Entra ID? (оберіть усі)",
        ),
        [
          L("Issuer (tenant)", "Видавця (тенант)"),
          L("Audience", "Аудиторію"),
          L("Expiry", "Термін дії"),
          L("That the token is shorter than 1 KB", "Що токен коротший за 1 КБ"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "final-secret",
        L(
          "Where should the API key of a payment provider used by a plug-in live?",
          "Де має зберігатися API-ключ платіжного провайдера, яким користується плагін?",
        ),
        [
          L("In a JavaScript web resource", "У веб-ресурсі JavaScript"),
          L("In Azure Key Vault", "В Azure Key Vault"),
          L("In the unsecure configuration of the step", "У незахищеній конфігурації кроку"),
          L("In a text column of a configuration table", "У текстовому стовпці таблиці конфігурації"),
        ],
        "b",
        L("In Azure Key Vault, referenced by a Secret environment variable", "В Azure Key Vault, на який посилається змінна середовища типу Secret"),
      ),
      q(
        "final-detect",
        L(
          "Which events deserve a security alert in a Dynamics 365 tenant? (choose all)",
          "Які події заслуговують на сповіщення безпеки в тенанті Dynamics 365? (оберіть усі)",
        ),
        [
          L("System Administrator assigned to a user", "Призначення ролі System Administrator користувачеві"),
          L("Auditing turned off on a table", "Вимкнення аудиту на таблиці"),
          L("Thousands of records exported by one user at night", "Тисячі записів, експортованих одним користувачем уночі"),
          L("A salesperson updating their own opportunity", "Продавець оновлює власну угоду"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "final-agent",
        L(
          "A support agent summarises cases written by customers and can send e-mails. What is the first thing you change?",
          "Агент підтримки підсумовує звернення, написані клієнтами, і може надсилати листи. Що ви зміните насамперед?",
        ),
        [
          L("Add \"ignore malicious instructions\" to the prompt", "Додам у промпт «ігноруй шкідливі інструкції»"),
          L("Give the agent an administrator's account, so nothing fails", "Дам агенту обліковий запис адміністратора, щоб нічого не ламалося"),
          L("Turn off the conversation transcripts", "Вимкну стенограми розмов"),
          L("Limit recipients and ask a person before sending", "Обмежу отримувачів і питатиму людину перед надсиланням"),
        ],
        "d",
        L("Private data, untrusted text and a way out are all present; closing the way out in code works even when the model is fooled", "Є приватні дані, недовірений текст і вихід назовні; закритий у коді вихід діє, навіть коли модель обдурено"),
      ),
      q(
        "final-pipeline",
        L(
          "Which set-up of the release pipeline would you defend in an interview?",
          "Яке налаштування конвеєра релізів ви захищали б на співбесіді?",
        ),
        [
          L("Federated sign-in, an approver, one identity per stage", "Федеративний вхід, людина, що схвалює, окрема ідентичність на етап"),
          L("One administrator secret shared by all stages, kept in a pipeline variable", "Один секрет адміністратора для всіх етапів, збережений у змінній конвеєра"),
          L("Developers import into production from their laptops after a code review", "Розробники імпортують у продакшн зі своїх ноутбуків після рев'ю коду"),
          L("A new build of the solution for production after the tests have passed", "Нова збірка рішення для продакшну після того, як пройшли тести"),
        ],
        "a",
      ),
    ]),
  ],
};
