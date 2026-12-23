import type { ModuleDef } from "../types";
import { after, check, crmPractice, fetchPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);
const OLENA = recordId("contact", 1);

const FOLLOW_UP = `plugin("FollowUpTask", (context, service, trace) => {
  const task = new Entity("task");
  task["subject"] = "Call the new customer";
  task["regardingobjectid"] = new EntityReference("account", context.PrimaryEntityId);
  service.Create(task);
});
`;

/** CRM emulator: support tickets. Something is broken; find out what and repair it. */
export const emulatorTicketsModule: ModuleDef = {
  slug: "crm-emulator-tickets",
  title: L("CRM emulator: support tickets", "Емулятор CRM: тікети підтримки"),
  slides: [
    lecture("ticket-method", L("How to work on a ticket", "Як працювати над тікетом")),
    crmPractice({
      slug: "ticket-two-tasks",
      title: L("Ticket 1: Every task comes twice", "Тікет 1: Кожне завдання приходить двічі"),
      mode: "app",
      plugins: FOLLOW_UP,
      seed: `step add FollowUpTask Create of account postoperation
step add FollowUpTask Create of account postoperation async`,
      solution: "step remove 1",
      checks: [
        after("once", L("A new account gets exactly one task", "Новий акаунт отримує рівно одне завдання"), ['POST accounts {"name":"Coho Winery"}'], { status: 204 }, { record: "task", where: { regardingobjectid: "Coho Winery" }, count: 1 }),
        check("async", L("The asynchronous step is the one that stays: the user shouldn't wait", "Лишається асинхронний крок: користувач не має чекати"), { step: { plugin: "FollowUpTask", message: "Create", table: "account", stage: 40, mode: "async" } }, { code: "step remove" }),
      ],
    }),
    crmPractice({
      slug: "ticket-empty-crm",
      title: L("Ticket 2: My CRM is empty", "Тікет 2: Моя CRM порожня"),
      mode: "app",
      seed: 'role unassign Salesperson "Kateryna Moroz"',
      solution: 'role assign Salesperson "Kateryna Moroz"',
      checks: [
        after("sees", L("Kateryna Moroz can open Fabrikam again", "Kateryna Moroz знову може відкрити Fabrikam"), ['runas "Kateryna Moroz"', 'open account "Fabrikam"'], { ok: true }),
        after("edits", L("…and change it", "…і змінити його"), ['runas "Kateryna Moroz"', 'open account "Fabrikam"', "set telephone1 1", "save"], { ok: true }),
        after("limits", L("She got no more than before: Contoso stays closed to her", "Вона не отримала зайвого: Contoso для неї закрита"), ['runas "Kateryna Moroz"', 'open account "Fabrikam"', 'open account "Contoso"'], { error: "ReadAccess" }),
      ],
    }),
    crmPractice({
      slug: "ticket-wrong-rule",
      title: L("Ticket 3: The form wants a phone", "Тікет 3: Форма вимагає телефон"),
      mode: "app",
      seed: `rule add account "Customers need a phone" when customertypecode ne Customer then require telephone1`,
      solution: `rule remove "Customers need a phone"
rule add account "Customers need a phone" when customertypecode eq Customer then require telephone1`,
      checks: [
        after("prospect", L("The prospect Litware can be saved without a phone", "Потенційного клієнта Litware можна зберегти без телефону"), ['open account "Litware"', "set address1_city Odesa", "save"], { ok: true }),
        after("customer", L("A customer without a phone can't", "Клієнта без телефону — не можна"), ['open account "Contoso"', "clear telephone1", "save"], { error: "Main Phone" }),
        after("switch", L("Litware needs a phone once it becomes a customer", "Litware потребує телефону, щойно стає клієнтом"), ['open account "Litware"', "set customertypecode Customer"], { field: "telephone1", required: "required" }),
      ],
    }),
    crmPractice({
      slug: "ticket-crash",
      title: L("Ticket 4: Nobody can save a contact", "Тікет 4: Ніхто не може зберегти контакт"),
      mode: "plugin",
      register: ["step add NiceName Create of contact preoperation", "step add NiceName Update of contact preoperation"],
      demo: ['open contact "Taras Melnyk"', "set jobtitle Architect", "save"],
      starter: `// Capitalizes names: "olena" becomes "Olena".
// The users say: "An error about a dictionary, whatever I change."
plugin("NiceName", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  for (const column of ["firstname", "lastname"]) {
    const name = target[column];
    target[column] = name[0].toUpperCase() + name.slice(1).toLowerCase();
  }
});
`,
      solution: `plugin("NiceName", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  for (const column of ["firstname", "lastname"]) {
    const name = target.GetAttributeValue(column);
    if (!name) continue;
    target[column] = name[0].toUpperCase() + name.slice(1).toLowerCase();
  }
});
`,
      checks: [
        after("job", L("A change of the job title is saved", "Зміна посади зберігається"), ['open contact "Taras Melnyk"', "set jobtitle Architect", "save"], { ok: true }, { record: "contact", where: { fullname: "Taras Melnyk", jobtitle: "Architect" } }),
        after("nice", L("`oksana SHVETS` is saved as Oksana Shvets", "`oksana SHVETS` зберігається як Oksana Shvets"), ['POST contacts {"firstname":"oksana","lastname":"SHVETS"}'], { status: 204 }, { record: "contact", where: { fullname: "Oksana Shvets" } }),
        after("one", L("A contact with only a last name is saved", "Контакт лише з прізвищем зберігається"), ['POST contacts {"lastname":"cher"}'], { status: 204 }, { record: "contact", where: { fullname: "Cher" } }),
        after("clear", L("The first name can be cleared", "Ім'я можна очистити"), [`PATCH contacts(${OLENA}) {"firstname":null}`], { status: 204 }, { record: "contact", where: { fullname: "Koval" } }),
      ],
    }),
    crmPractice({
      slug: "ticket-new-record",
      title: L("Ticket 5: The error on new accounts", "Тікет 5: Помилка на нових акаунтах"),
      mode: "form",
      seed: "handler add account onload Contoso.Account.onLoad",
      demo: ["new account"],
      starter: `var Contoso = window.Contoso || {};
Contoso.Account = {
  // Shows how many open deals the account has. Existing accounts work, new ones show a script error.
  onLoad: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    const id = formContext.data.entity.getId().replace(/[{}]/g, "");
    const result = await Xrm.WebApi.retrieveMultipleRecords(
      "opportunity",
      "?$select=name&$filter=statecode eq 0 and _parentaccountid_value eq " + id
    );
    formContext.ui.setFormNotification("Open deals: " + result.entities.length, "INFO", "deals");
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    const id = formContext.data.entity.getId().replace(/[{}]/g, "");
    if (!id) return;
    const result = await Xrm.WebApi.retrieveMultipleRecords(
      "opportunity",
      "?$select=name&$filter=statecode eq 0 and _parentaccountid_value eq " + id
    );
    formContext.ui.setFormNotification("Open deals: " + result.entities.length, "INFO", "deals");
  }
};
`,
      checks: [
        after("new", L("A new account opens without an error", "Новий акаунт відкривається без помилки"), ["new account"], { dialog: null }, { notification: null }),
        after("old", L("…and Contoso still shows `Open deals: 1`", "…а Contoso, як і раніше, показує `Open deals: 1`"), ["new account", 'open account "Contoso"'], { notification: "^Open deals: 1$" }, { dialog: null }, { code: "if\\s*\\(" }),
      ],
    }),
    fetchPractice({
      slug: "ticket-wrong-report",
      title: L("Ticket 6: The report is wrong", "Тікет 6: Звіт хибний"),
      rows: L("Every active account with the number of its open cases (0 too), by name", "Кожен активний акаунт із кількістю відкритих звернень (і 0 теж), за назвою"),
      ordered: true,
      starter: `<fetch aggregate="true">
  <entity name="account">
    <attribute name="name" groupby="true" alias="account" />
    <link-entity name="incident" from="customerid" to="accountid" alias="i">
      <attribute name="incidentid" aggregate="count" alias="cases" />
    </link-entity>
    <order alias="account" />
  </entity>
</fetch>
`,
      solution: `<fetch aggregate="true">
  <entity name="account">
    <attribute name="name" groupby="true" alias="account" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <link-entity name="incident" from="customerid" to="accountid" link-type="outer" alias="i">
      <attribute name="incidentid" aggregate="countcolumn" alias="cases" />
      <filter>
        <condition attribute="statecode" operator="eq" value="0" />
      </filter>
    </link-entity>
    <order alias="account" />
  </entity>
</fetch>
`,
    }),
    lecture("ticket-symptoms", L("Symptoms and causes", "Симптоми та причини")),
    crmPractice({
      slug: "ticket-ping-pong",
      title: L("Ticket 7: Plug-ins playing ping-pong", "Тікет 7: Плагіни грають у пінг-понг"),
      mode: "plugin",
      register: ["step add PhoneToContact Update of account postoperation filter telephone1", "step add PhoneToAccount Update of contact postoperation filter mobilephone"],
      demo: [`PATCH accounts(${CONTOSO}) {"telephone1":"111"}`, "traces"],
      starter: `// The phone of a company and of its primary contact must be the same.
// Each plug-in works alone, together they never stop.
plugin("PhoneToContact", (context, service, trace) => {
  const phone = context.InputParameters["Target"].GetAttributeValue("telephone1");
  const account = service.Retrieve("account", context.PrimaryEntityId, new ColumnSet("primarycontactid"));
  const contact = account.GetAttributeValue("primarycontactid");
  if (!contact) return;

  const update = new Entity("contact", contact.Id);
  update["mobilephone"] = phone;
  service.Update(update);
});

plugin("PhoneToAccount", (context, service, trace) => {
  const phone = context.InputParameters["Target"].GetAttributeValue("mobilephone");
  const query = new QueryExpression("account");
  query.ColumnSet = new ColumnSet("telephone1");
  query.Criteria.AddCondition("primarycontactid", ConditionOperator.Equal, context.PrimaryEntityId);
  for (const account of service.RetrieveMultiple(query).Entities) {
    const update = new Entity("account", account.Id);
    update["telephone1"] = phone;
    service.Update(update);
  }
});
`,
      solution: `plugin("PhoneToContact", (context, service, trace) => {
  const phone = context.InputParameters["Target"].GetAttributeValue("telephone1");
  const account = service.Retrieve("account", context.PrimaryEntityId, new ColumnSet("primarycontactid"));
  const contact = account.GetAttributeValue("primarycontactid");
  if (!contact) return;

  const current = service.Retrieve("contact", contact.Id, new ColumnSet("mobilephone"));
  if (current.GetAttributeValue("mobilephone") === phone) return;

  const update = new Entity("contact", contact.Id);
  update["mobilephone"] = phone;
  service.Update(update);
});

plugin("PhoneToAccount", (context, service, trace) => {
  const phone = context.InputParameters["Target"].GetAttributeValue("mobilephone");
  const query = new QueryExpression("account");
  query.ColumnSet = new ColumnSet("telephone1");
  query.Criteria.AddCondition("primarycontactid", ConditionOperator.Equal, context.PrimaryEntityId);
  for (const account of service.RetrieveMultiple(query).Entities) {
    if (account.GetAttributeValue("telephone1") === phone) continue;
    const update = new Entity("account", account.Id);
    update["telephone1"] = phone;
    service.Update(update);
  }
});
`,
      checks: [
        after("down", L("Contoso's new phone reaches Olena Koval", "Новий телефон Contoso доходить до Olena Koval"), [`PATCH accounts(${CONTOSO}) {"telephone1":"111"}`], { status: 204 }, { record: "contact", where: { fullname: "Olena Koval", mobilephone: "111" } }),
        after("up", L("Olena's new phone reaches Contoso", "Новий телефон Olena доходить до Contoso"), [`PATCH contacts(${OLENA}) {"mobilephone":"222"}`], { status: 204 }, { record: "account", where: { name: "Contoso", telephone1: "222" } }),
        after("stop", L("They stop after at most one round trip", "Вони зупиняються щонайбільше після одного обміну"), [`PATCH accounts(${CONTOSO}) {"telephone1":"333"}`], { status: 204 }, { trace: "depth 4", not: true }, { record: "contact", where: { fullname: "Olena Koval", mobilephone: "333" } }),
      ],
    }),
    crmPractice({
      slug: "ticket-hidden-limit",
      title: L("Ticket 8: The limit nobody checks", "Тікет 8: Ліміт, який ніхто не перевіряє"),
      mode: "plugin",
      seed: "secure account.creditlimit",
      register: ["step add WithinLimit Create of opportunity preoperation"],
      demo: ['runas "Roman Petrenko"', `POST opportunities {"name":"Too big","estimatedvalue":60000,"parentaccountid@odata.bind":"/accounts(${CONTOSO})"}`],
      starter: `// A deal must not be bigger than the account's credit limit.
// It worked until somebody turned on column security for creditlimit.
plugin("WithinLimit", (context, service, trace, systemService) => {
  const deal = context.InputParameters["Target"];
  const account = deal.GetAttributeValue("parentaccountid");
  const value = deal.GetAttributeValue("estimatedvalue");
  if (!account || !value) return;

  const limit = service.Retrieve("account", account.Id, new ColumnSet("creditlimit")).GetAttributeValue("creditlimit");
  trace.Trace("Limit: {0}", limit ? limit.Value : "none");
  if (limit && value.Value > limit.Value) {
    throw new InvalidPluginExecutionException("The deal is above the credit limit.");
  }
});
`,
      solution: `plugin("WithinLimit", (context, service, trace, systemService) => {
  const deal = context.InputParameters["Target"];
  const account = deal.GetAttributeValue("parentaccountid");
  const value = deal.GetAttributeValue("estimatedvalue");
  if (!account || !value) return;

  const limit = systemService.Retrieve("account", account.Id, new ColumnSet("creditlimit")).GetAttributeValue("creditlimit");
  trace.Trace("Limit: {0}", limit ? limit.Value : "none");
  if (limit && value.Value > limit.Value) {
    throw new InvalidPluginExecutionException("The deal is above the credit limit.");
  }
});
`,
      checks: [
        after("refuse", L("Roman's deal of 60 000 with Contoso (limit 50 000) is refused", "Угоду Roman на 60 000 із Contoso (ліміт 50 000) відхилено"), ['runas "Roman Petrenko"', `POST opportunities {"name":"Too big","estimatedvalue":60000,"parentaccountid@odata.bind":"/accounts(${CONTOSO})"}`], { status: 400 }, { output: "credit limit" }),
        after("fine", L("40 000 is fine", "40 000 можна"), ['runas "Roman Petrenko"', `POST opportunities {"name":"Fine","estimatedvalue":40000,"parentaccountid@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }, { trace: "Limit: 50000" }),
        after("secret", L("Roman still can't see the limit himself", "Сам Roman ліміту, як і раніше, не бачить"), ['runas "Roman Petrenko"', `POST opportunities {"name":"Fine","estimatedvalue":40000,"parentaccountid@odata.bind":"/accounts(${CONTOSO})"}`, `GET accounts(${CONTOSO})?$select=creditlimit`], { output: '"creditlimit": null' }, { trace: "Limit: 50000" }),
      ],
    }),
    crmPractice({
      slug: "ticket-lost-contacts",
      title: L("Ticket 9: Delete the company, keep the people", "Тікет 9: Видаліть компанію, збережіть людей"),
      mode: "app",
      solution: `relationship set contact_customer_accounts remove-link
open account "Litware"
delete`,
      checks: [
        check("gone", L("Litware is deleted", "Litware видалено"), { record: "account", where: { name: "Litware" }, count: 0 }),
        check("alive", L("Daria Lysenko is still there, without a company", "Daria Lysenko лишилася, без компанії"), { record: "contact", where: { fullname: "Daria Lysenko", parentcustomerid: null }, count: 1 }),
        check("others", L("No other account or contact is lost", "Жодного іншого акаунта чи контакту не втрачено"), { record: "account", count: 5 }, { record: "contact", count: 8 }),
      ],
    }),
    crmPractice({
      slug: "ticket-slow-save",
      title: L("Ticket 10: Saving takes forever", "Тікет 10: Збереження триває вічність"),
      mode: "app",
      plugins: `plugin("SendToErp", (context, service, trace) => {
  trace.Trace("Calling the ERP: 8 seconds");
});

plugin("CheckNumber", (context, service, trace) => {
  trace.Trace("CheckNumber ran");
  const number = context.InputParameters["Target"].GetAttributeValue("accountnumber");
  if (number && !/^ACC-\\d{3}$/.test(number)) throw new InvalidPluginExecutionException("The number must look like ACC-001.");
});
`,
      seed: `step add SendToErp Update of account preoperation
step add CheckNumber Update of account postoperation`,
      solution: `step remove SendToErp
step add SendToErp Update of account postoperation async filter name,accountnumber
step remove CheckNumber
step add CheckNumber Update of account prevalidation filter accountnumber`,
      checks: [
        check("async", L("SendToErp runs in the background, after the save", "SendToErp виконується у фоні, після збереження"), { step: { plugin: "SendToErp", message: "Update", table: "account", stage: 40, mode: "async" } }),
        after("phone", L("A change of the phone starts neither plug-in", "Зміна телефону не запускає жодного плагіна"), [`PATCH accounts(${CONTOSO}) {"telephone1":"1"}`], { status: 204 }, { trace: "ERP|CheckNumber", not: true }),
        after("name", L("A new name still goes to the ERP", "Нова назва, як і раніше, іде до ERP"), [`PATCH accounts(${CONTOSO}) {"name":"Contoso AG"}`], { status: 204 }, { trace: "Calling the ERP" }),
        after("number", L("A bad number is refused before the ERP hears about it", "Хибний номер відхилено ще до того, як про нього дізнається ERP"), [`PATCH accounts(${CONTOSO}) {"accountnumber":"X"}`], { status: 400 }, { trace: "ERP", not: true }, { trace: "CheckNumber.*Pre(Validation|Operation)" }),
      ],
    }),
    quiz("tickets-quiz", L("Troubleshooting check", "Перевірка: усунення несправностей"), [
      q("first", L("A user writes: *CRM doesn't work*. What do you ask first?", "Користувач пише: *CRM не працює*. Що спитати першим?"), [
        L("What did you do, and what happened?", "Що ви робили й що сталося?"),
        L("Have you tried another browser?", "Чи пробували інший браузер?"),
        L("Who is your manager?", "Хто ваш менеджер?"),
      ], "a", L("What exactly you did, what you expected, what happened instead, and the exact error", "Що саме ви робили, чого очікували, що сталося та точний текст помилки")),
      q("only-one-user", L("An error happens to one user only; the administrator can't repeat it. What is the most likely area?", "Помилка лише в одного користувача; адміністратор її не відтворює. Де найімовірніша причина?"), [
        L("The database is down", "Не працює база даних"),
        L("Security", "Безпека"),
        L("The plug-in assembly is missing", "Бракує збірки плагіна"),
      ], "b", L("Security: roles, business unit, column security", "Безпека: ролі, підрозділ, безпека стовпців")),
      q("only-form", L("A rule fails on the form, but the same change through the Web API works. Where do you look?", "Правило спрацьовує на формі, але та сама зміна через Web API проходить. Де шукати?"), [
        L("In the form's scripts and rules", "У скриптах і правилах форми"),
        L("In synchronous plug-ins", "У синхронних плагінах"),
        L("In the security roles", "У ролях безпеки"),
      ], "a", L("In form scripts and business rules of the form", "У скриптах форми та бізнес-правилах форми")),
      q("everywhere", L("The same error on the form, in an import and through the Web API. Where do you look?", "Та сама помилка на формі, в імпорті та через Web API. Де шукати?"), [
        L("In the form designer", "У дизайнері форм"),
        L("In synchronous plug-ins", "У синхронних плагінах"),
        L("In the browser", "У браузері"),
      ], "b", L("In synchronous plug-ins, real-time workflows and business rules with Entity scope", "У синхронних плагінах, real-time workflow та бізнес-правилах з областю Entity")),
      q("null-secured", L("A plug-in finds a column empty for some users, and filled in for others. Why might that be?", "Плагін бачить стовпець порожнім для одних користувачів і заповненим для інших. Чому?"), [
        L("The database is inconsistent", "База неузгоджена"),
        L("Column security", "Безпека стовпців"),
        L("The pre-image is old", "Pre-image застарів"),
      ], "b", L("Column security: the service runs as the user and gets null", "Безпека стовпців: сервіс працює від імені користувача й отримує null")),
      q("works-in-dev", L("It works in development, but not in test. What do you compare?", "У розробці працює, у тесті — ні. Що порівнювати?"), [
        L("Solution versions and registered steps", "Версії рішень і зареєстровані кроки"),
        L("Environment variables and connection references", "Змінні середовища та посилання на підключення"),
        L("The colour theme", "Колірну тему"),
        L("Reference data and the users' roles", "Довідкові дані та ролі користувачів"),
      ], ["a", "b", "d"]),
      q("fix-root", L("A plug-in crashes because a column is missing in the Target. Which repair is right?", "Плагін падає, бо в Target немає стовпця. Яке виправлення правильне?"), [
        L("Wrap everything in try/catch and ignore the error", "Огорнути все в try/catch і проігнорувати помилку"),
        L("Check for the column before using it", "Перевіряти наявність стовпця перед використанням"),
        L("Make every form send all columns", "Змусити всі форми надсилати всі стовпці"),
      ], "b"),
    ]),
  ],
};
