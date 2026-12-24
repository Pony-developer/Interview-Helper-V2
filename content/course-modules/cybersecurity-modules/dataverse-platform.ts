import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const REVIEW_CASES = `
const roles = {
  "System Administrator": { systemAdmin: true, privileges: {} },
  Salesperson: { privileges: { account: { read: "BusinessUnit", write: "User", delete: "User" }, contact: { read: "BusinessUnit", write: "User" } } },
  "Sales Manager": { privileges: { account: { read: "Organization", write: "BusinessUnit", delete: "Organization" }, contact: { read: "Organization", delete: "BusinessUnit" } } },
  "ERP Sync": { privileges: { account: { read: "Organization", write: "Organization" }, salesorder: { create: "Organization", read: "Organization" } } },
  "Data Cleanup": { privileges: { contact: { read: "Organization", delete: "Organization" }, account: { delete: "Organization" } } },
};

const principals = [
  { name: "Migration Tool", type: "application", roles: ["System Administrator"], lastSignInDays: 200 },
  { name: "Anna Koval", type: "user", roles: ["Salesperson"], mfa: true, lastSignInDays: 2 },
  { name: "Ivan Petrenko", type: "user", roles: ["System Administrator"], mfa: true, lastSignInDays: 30 },
  { name: "Bohdan Lys", type: "user", roles: ["Sales Manager"], mfa: true, lastSignInDays: 1 },
  { name: "ERP Integration", type: "application", roles: ["ERP Sync"], lastSignInDays: 0 },
  { name: "Chen Wu", type: "user", roles: ["System Administrator"], mfa: true, lastSignInDays: 0 },
  { name: "Dana Ross", type: "user", roles: ["System Administrator", "Salesperson"], mfa: false, lastSignInDays: 5 },
  { name: "Eva Marsh", type: "user", roles: ["Salesperson", "Data Cleanup"], mfa: true, lastSignInDays: 120 },
];

for (const line of review(principals, roles)) console.log(line);
`;

export const dataversePlatformModule: ModuleDef = {
  slug: "sec-dataverse",
  title: L("Dataverse platform security and governance", "Безпека й керування платформою Dataverse"),
  slides: [
    lecture("least-privilege-roles", L("Least privilege with roles, teams and column security", "Найменші привілеї з ролями, командами та безпекою стовпців")),
    lecture("environment-governance", L("Environments, DLP, IP firewall and tenant settings", "Середовища, DLP, IP-брандмауер і налаштування тенанта")),
    lecture("dataverse-data-protection", L("Modern data protection: masking, app control, private networks", "Сучасний захист даних: маскування, контроль застосунків, приватні мережі")),
    jsPractice({
      slug: "role-review",
      title: L("Practice: A quarterly access review", "Практика: Квартальний перегляд доступу"),
      starter: `function review(principals, roles) {
  return principals.map((p) => p.name + ": OK");
}
` + REVIEW_CASES,
      solution: `const SENSITIVE = ["account", "contact"];

function review(principals, roles) {
  const sorted = [...principals].sort((a, b) => a.name.localeCompare(b.name));
  const lines = sorted.map((p) => {
    const issues = [];
    const isAdmin = p.roles.some((r) => roles[r].systemAdmin);
    if (p.type === "application" && isAdmin) issues.push("application user with System Administrator");
    for (const table of SENSITIVE) {
      if (p.roles.some((r) => roles[r].privileges[table]?.delete === "Organization")) issues.push("organization-wide delete on " + table);
    }
    if (p.type === "user" && !p.mfa) issues.push("no MFA");
    if (p.lastSignInDays > 90) issues.push("inactive for " + p.lastSignInDays + " days");
    return p.name + ": " + (issues.length ? issues.join("; ") : "OK");
  });
  const admins = sorted.filter((p) => p.type === "user" && p.roles.some((r) => roles[r].systemAdmin)).map((p) => p.name);
  lines.push(
    admins.length > 2
      ? "Too many system administrators: " + admins.length + " (" + admins.join(", ") + "); keep 2 or fewer"
      : "System administrators: " + admins.length,
  );
  return lines;
}
` + REVIEW_CASES,
      expectedOutput: "Anna Koval: OK\nBohdan Lys: organization-wide delete on account\nChen Wu: OK\nDana Ross: no MFA\nERP Integration: OK\nEva Marsh: organization-wide delete on account; organization-wide delete on contact; inactive for 120 days\nIvan Petrenko: OK\nMigration Tool: application user with System Administrator; inactive for 200 days\nToo many system administrators: 3 (Chen Wu, Dana Ross, Ivan Petrenko); keep 2 or fewer\n",
    }),
    quiz("dataverse-quiz", L("Quiz: Dataverse platform security and governance", "Квіз: Безпека й керування платформою Dataverse"), [
      q(
        "sysadmin-columns",
        L("Can a System Administrator read a column protected by column security without a field security profile?", "Чи може System Administrator читати стовпець, захищений безпекою стовпців, без профілю безпеки полів?"),
        [
          L("No, nobody can without a profile", "Ні, без профілю — ніхто"),
          L("Yes", "Так"),
          L("Only through the Web API", "Лише через Web API"),
          L("Only in the default business unit", "Лише в кореневому бізнес-підрозділі"),
        ],
        "b",
        L("Yes: system administrators always have access to secured columns. A masking rule hides the value from them too, until they ask for it explicitly.", "Так: системні адміністратори завжди мають доступ до захищених стовпців. Правило маскування ховає значення й від них, доки вони явно його не запитають."),
      ),
      q(
        "entra-group-team",
        L(
          "What is the main benefit of a Microsoft Entra group team in Dataverse?",
          "Яка головна перевага команди групи Microsoft Entra в Dataverse?",
        ),
        [
          L("It bypasses security roles", "Вона обходить ролі безпеки"),
          L("Membership is managed in Entra ID", "Членство керується в Entra ID"),
          L("It removes the need for licences", "Вона скасовує потребу в ліцензіях"),
          L("It encrypts the team's records", "Вона шифрує записи команди"),
        ],
        "b",
        L("Membership is managed in Entra ID, so joiners and leavers get or lose access automatically", "Членство керується в Entra ID, тож нові й звільнені працівники отримують чи втрачають доступ автоматично"),
      ),
      q(
        "dlp",
        L(
          "A maker builds a flow that copies Dataverse contacts to a personal Dropbox. Which control stops it?",
          "Мейкер будує потік, що копіює контакти Dataverse у особистий Dropbox. Який захист це зупиняє?",
        ),
        [
          L("A security role", "Роль безпеки"),
          L("A DLP policy", "Політика DLP"),
          L("Column security", "Безпека стовпців"),
          L("The IP firewall", "IP-брандмауер"),
        ],
        "b",
        L("A data loss prevention (DLP) policy that keeps Dataverse and Dropbox in different groups or blocks Dropbox", "Політика запобігання втраті даних (DLP), що тримає Dataverse і Dropbox у різних групах чи блокує Dropbox"),
      ),
      q(
        "security-group",
        L("What does assigning a security group to an environment do?", "Що робить призначення групи безпеки середовищу?"),
        [
          L("Limits who can be added as a user", "Обмежує, кого можна додати"),
          L("Members become system administrators", "Члени стають системними адміністраторами"),
          L("It encrypts the environment", "Шифрує середовище"),
          L("It disables auditing", "Вимикає аудит"),
        ],
        "a",
        L("Only members of the group can be added as users of that environment", "Додати користувачами цього середовища можна лише членів групи"),
      ),
      q(
        "governance-controls",
        L("Which of these are environment or tenant controls rather than security roles? (choose all)", "Що з цього — механізми середовища чи тенанта, а не ролі безпеки? (оберіть усі)"),
        [
          L("IP firewall and IP-based cookie binding", "IP-брандмауер і прив'язка cookie до IP"),
          L("Tenant isolation for connectors", "Ізоляція тенанта для конекторів"),
          L("Customer Lockbox", "Customer Lockbox"),
          L("Read privilege on account", "Привілей Read на account"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "masking",
        L(
          "Support staff must confirm the last four digits of a card, but shouldn't see the whole number. What fits best?",
          "Працівники підтримки мають підтверджувати останні чотири цифри картки, але не бачити весь номер. Що підходить найкраще?",
        ),
        [
          L("A form script that hides the first digits", "Скрипт форми, що ховає перші цифри"),
          L("Removing Read on the whole table", "Забрати Read на всю таблицю"),
          L("A masking rule on the secured column", "Правило маскування на захищеному стовпці"),
          L("A second column that a flow fills with a copy of the number", "Другий стовпець, у який потік копіює номер"),
        ],
        "c",
        L("The server returns the masked value everywhere: in forms, views, exports and the Web API", "Сервер повертає замасковане значення всюди: на формах, у поданнях, експортах і Web API"),
      ),
      q(
        "app-control",
        L(
          "App access control blocks unknown client applications in an environment. Whom does it **not** stop?",
          "App access control блокує в середовищі невідомі клієнтські застосунки. Кого воно **не** зупиняє?",
        ),
        [
          L("An integration that signs in as an application", "Інтеграцію, що входить як застосунок"),
          L("A user with a home-made export script and their own login", "Користувача з власним скриптом експорту і своїм логіном"),
          L("A user of a desktop tool that isn't on the list", "Користувача настільного інструмента, якого немає в списку"),
          L("Anyone: it covers all calls", "Нікого: воно охоплює всі виклики"),
        ],
        "a",
        L("It checks user tokens. Deactivate the application user to stop a server-to-server integration.", "Воно перевіряє токени користувачів. Щоб зупинити серверну інтеграцію, деактивуйте її користувача застосунку."),
      ),
    ]),
  ],
};
