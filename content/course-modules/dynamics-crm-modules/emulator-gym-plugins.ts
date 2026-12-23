import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);
const FABRIKAM = recordId("account", 2);
const OLENA = recordId("contact", 1);
const TARAS = recordId("contact", 2);

/** CRM emulator gym: plug-ins from real projects. */
export const emulatorGymPluginsModule: ModuleDef = {
  slug: "crm-emulator-gym-plugins",
  title: L("CRM emulator gym: everyday plug-ins", "Тренажер CRM: щоденні плагіни"),
  slides: [
    lecture("gym-plugin-toolbox", L("The SDK toolbox", "Набір інструментів SDK")),
    crmPractice({
      slug: "gym-plugin-duplicate",
      title: L("Practice: No two contacts with one email", "Практика: Без двох контактів з однією поштою"),
      mode: "plugin",
      register: ["step add UniqueEmail Create of contact prevalidation"],
      demo: ['POST contacts {"lastname":"Copy","emailaddress1":"olena@contoso.example"}'],
      starter: `plugin("UniqueEmail", (context, service, trace) => {
  const target = context.InputParameters["Target"];

});
`,
      solution: `plugin("UniqueEmail", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const email = target.GetAttributeValue("emailaddress1");
  if (!email) return;

  const query = new QueryExpression("contact");
  query.ColumnSet = new ColumnSet("fullname");
  query.TopCount = 1;
  query.Criteria.AddCondition("emailaddress1", ConditionOperator.Equal, email);
  const found = service.RetrieveMultiple(query).Entities;
  if (found.length > 0) {
    throw new InvalidPluginExecutionException("This email already belongs to " + found[0]["fullname"]);
  }
});
`,
      checks: [
        after("refuse", L("A second contact with `olena@contoso.example` is refused, and the message names Olena Koval", "Другий контакт із `olena@contoso.example` відхилено, і повідомлення називає Olena Koval"), ['POST contacts {"lastname":"Copy","emailaddress1":"olena@contoso.example"}'], { status: 400 }, { output: "Olena Koval" }, { output: "0x80040265" }),
        after("fresh", L("A new email is fine", "Нова пошта проходить"), ['POST contacts {"lastname":"New","emailaddress1":"new@contoso.example"}'], { status: 204 }, { code: "throw" }),
        after("none", L("A contact without an email is fine too", "Контакт без пошти теж проходить"), ['POST contacts {"lastname":"Quiet"}'], { status: 204 }, { code: "throw" }),
      ],
    }),
    crmPractice({
      slug: "gym-plugin-city",
      title: L("Practice: Take the city from the company", "Практика: Місто від компанії"),
      mode: "plugin",
      register: ["step add CopyCity Create of contact preoperation"],
      demo: [`POST contacts {"lastname":"Novak","parentcustomerid_account@odata.bind":"/accounts(${FABRIKAM})"}`, 'open contact "Novak"'],
      starter: `plugin("CopyCity", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  // service.Retrieve("account", id, new ColumnSet("address1_city"))

});
`,
      solution: `plugin("CopyCity", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const company = target.GetAttributeValue("parentcustomerid");
  if (!company || target.GetAttributeValue("address1_city")) return;

  const account = service.Retrieve("account", company.Id, new ColumnSet("address1_city"));
  const city = account.GetAttributeValue("address1_city");
  if (city) target["address1_city"] = city;
});
`,
      checks: [
        after("copy", L("A new contact of Fabrikam gets the city Lviv", "Новий контакт Fabrikam отримує місто Lviv"), [`POST contacts {"lastname":"Novak","parentcustomerid_account@odata.bind":"/accounts(${FABRIKAM})"}`], { status: 204 }, { record: "contact", where: { lastname: "Novak", address1_city: "Lviv" } }),
        after("own", L("A contact with a city of its own keeps it", "Контакт із власним містом його зберігає"), [`POST contacts {"lastname":"Kim","address1_city":"Poltava","parentcustomerid_account@odata.bind":"/accounts(${FABRIKAM})"}`], { record: "contact", where: { lastname: "Kim", address1_city: "Poltava" } }, { code: "address1_city" }),
        after("alone", L("A contact without a company is saved", "Контакт без компанії зберігається"), ['POST contacts {"lastname":"Solo"}'], { status: 204 }, { code: "Retrieve" }),
      ],
    }),
    crmPractice({
      slug: "gym-plugin-children",
      title: L("Practice: The company has moved", "Практика: Компанія переїхала"),
      mode: "plugin",
      register: ["step add MoveContacts Update of account postoperation filter address1_city"],
      demo: ['open account "Contoso"', "set address1_city Lviv", "save", "view contacts"],
      starter: `plugin("MoveContacts", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const city = target.GetAttributeValue("address1_city");

});
`,
      solution: `plugin("MoveContacts", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const city = target.GetAttributeValue("address1_city");

  const query = new QueryExpression("contact");
  query.ColumnSet = new ColumnSet("contactid");
  query.Criteria.AddCondition("parentcustomerid", ConditionOperator.Equal, context.PrimaryEntityId);
  query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);
  for (const row of service.RetrieveMultiple(query).Entities) {
    const contact = new Entity("contact", row.Id);
    contact["address1_city"] = city;
    service.Update(contact);
  }
});
`,
      checks: [
        after("moved", L("When Contoso moves to Lviv, Olena Koval and Taras Melnyk move too", "Коли Contoso переїжджає до Lviv, Olena Koval і Taras Melnyk теж переїжджають"), [`PATCH accounts(${CONTOSO}) {"address1_city":"Lviv"}`], { status: 204 }, { record: "contact", where: { fullname: "Olena Koval", address1_city: "Lviv" } }, { record: "contact", where: { fullname: "Taras Melnyk", address1_city: "Lviv" } }),
        after("inactive", L("The inactive contact Iryna Bondar stays in Kyiv", "Неактивний контакт Iryna Bondar лишається в Kyiv"), [`PATCH accounts(${CONTOSO}) {"address1_city":"Lviv"}`], { record: "contact", where: { fullname: "Iryna Bondar", address1_city: "Kyiv" } }, { record: "contact", where: { fullname: "Olena Koval", address1_city: "Lviv" } }),
        after("others", L("Contacts of other companies aren't touched", "Контакти інших компаній не зачеплено"), [`PATCH accounts(${CONTOSO}) {"address1_city":"Odesa"}`], { record: "contact", where: { fullname: "Daria Lysenko", address1_city: "Kyiv" } }, { record: "contact", where: { fullname: "Taras Melnyk", address1_city: "Odesa" } }),
      ],
    }),
    crmPractice({
      slug: "gym-plugin-number",
      title: L("Practice: The next account number", "Практика: Наступний номер акаунта"),
      mode: "plugin",
      register: ["step add NextNumber Create of account preoperation"],
      demo: ['POST accounts {"name":"Coho Winery"}', 'open account "Coho Winery"'],
      starter: `// The numbers look like ACC-001 … ACC-006. Hint: String(7).padStart(3, "0") is "007".
plugin("NextNumber", (context, service, trace) => {

});
`,
      solution: `plugin("NextNumber", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  if (target.GetAttributeValue("accountnumber")) return;

  const query = new QueryExpression("account");
  query.ColumnSet = new ColumnSet("accountnumber");
  query.TopCount = 1;
  query.Criteria.AddCondition("accountnumber", ConditionOperator.BeginsWith, "ACC-");
  query.AddOrder("accountnumber", OrderType.Descending);
  const last = service.RetrieveMultiple(query).Entities[0];
  const number = last ? Number(last["accountnumber"].slice(4)) : 0;
  target["accountnumber"] = "ACC-" + String(number + 1).padStart(3, "0");
});
`,
      checks: [
        after("next", L("A new account gets ACC-007", "Новий акаунт отримує ACC-007"), ['POST accounts {"name":"Coho Winery"}'], { status: 204 }, { record: "account", where: { name: "Coho Winery", accountnumber: "ACC-007" } }),
        after("after", L("…and the one after it ACC-008", "…а наступний — ACC-008"), ['POST accounts {"name":"Coho Winery"}', 'POST accounts {"name":"Coho Vineyard"}'], { record: "account", where: { name: "Coho Vineyard", accountnumber: "ACC-008" } }),
        after("given", L("A number that was given is kept, and the next one continues from it", "Заданий номер зберігається, а наступний продовжує від нього"), ['POST accounts {"name":"Mine","accountnumber":"ACC-050"}', 'POST accounts {"name":"Next"}'], { record: "account", where: { name: "Mine", accountnumber: "ACC-050" } }, { record: "account", where: { name: "Next", accountnumber: "ACC-051" } }),
      ],
    }),
    crmPractice({
      slug: "gym-plugin-no-delete",
      title: L("Practice: Not while a deal is open", "Практика: Не тоді, коли є відкрита угода"),
      mode: "plugin",
      register: ["step add KeepAccount Delete of account prevalidation"],
      demo: ['open account "Contoso"', "delete"],
      starter: `// On Delete the Target is an EntityReference; context.PrimaryEntityId is the id.
plugin("KeepAccount", (context, service, trace) => {

});
`,
      solution: `plugin("KeepAccount", (context, service, trace) => {
  const query = new QueryExpression("opportunity");
  query.ColumnSet = new ColumnSet("name");
  query.Criteria.AddCondition("parentaccountid", ConditionOperator.Equal, context.PrimaryEntityId);
  query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);
  const open = service.RetrieveMultiple(query).Entities;
  if (open.length > 0) {
    throw new InvalidPluginExecutionException("This account has open opportunities: " + open.length);
  }
});
`,
      checks: [
        after("refuse", L("Contoso can't be deleted: the message mentions `open opportunities`", "Contoso не можна видалити: повідомлення згадує `open opportunities`"), ['open account "Contoso"', "delete"], { error: "open opportunit" }, { record: "account", where: { name: "Contoso" } }),
        after("lost", L("Alpine Ski House, whose only deal is lost, can", "Alpine Ski House, чия єдина угода програна, — можна"), ['open account "Alpine Ski House"', "delete"], { ok: true }, { code: "throw" }),
        after("none", L("So can an account with no deals at all", "Як і акаунт зовсім без угод"), ['POST accounts {"name":"Empty"}', 'open account "Empty"', "delete"], { ok: true }, { code: "throw" }),
      ],
    }),
    lecture("gym-plugin-patterns", L("Plug-in patterns: merging images, system rights, other messages", "Патерни плагінів: злиття образів, права системи, інші повідомлення")),
    crmPractice({
      slug: "gym-plugin-reach",
      title: L("Practice: Email or phone", "Практика: Пошта або телефон"),
      mode: "plugin",
      register: ["step add ReachMe Create of contact preoperation", "step add ReachMe Update of contact preoperation filter emailaddress1,mobilephone preimage emailaddress1,mobilephone"],
      demo: ['POST contacts {"lastname":"Ghost"}'],
      starter: `// One plug-in, two steps: Create (no pre-image) and Update (a pre-image with both columns).
plugin("ReachMe", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const image = context.PreEntityImages.Contains("image") ? context.PreEntityImages["image"] : null;

});
`,
      solution: `plugin("ReachMe", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const image = context.PreEntityImages.Contains("image") ? context.PreEntityImages["image"] : null;

  // The value after the save: from the Target if it was sent, otherwise the old one.
  const value = (column) => target.Contains(column) ? target.GetAttributeValue(column) : image && image.GetAttributeValue(column);
  if (!value("emailaddress1") && !value("mobilephone")) {
    throw new InvalidPluginExecutionException("A contact needs an email or a phone.");
  }
});
`,
      checks: [
        after("create", L("A new contact with neither is refused: `email or a phone`", "Новий контакт без обох відхилено: `email or a phone`"), ['POST contacts {"lastname":"Ghost"}'], { status: 400 }, { output: "email or a phone" }),
        after("email", L("A new contact with an email is fine", "Новий контакт із поштою проходить"), ['POST contacts {"lastname":"Mail","emailaddress1":"a@b.example"}'], { status: 204 }, { code: "throw" }),
        after("last", L("Taras has only an email: it can't be cleared", "У Taras є лише пошта: її не можна очистити"), [`PATCH contacts(${TARAS}) {"emailaddress1":null}`], { status: 400 }, { output: "email or a phone" }),
        after("other", L("Olena also has a phone: her email may be cleared", "В Olena є ще й телефон: пошту можна очистити"), [`PATCH contacts(${OLENA}) {"emailaddress1":null}`], { status: 204 }, { code: "throw" }),
        after("swap", L("Taras may swap the email for a phone in one update", "Taras може одним оновленням замінити пошту на телефон"), [`PATCH contacts(${TARAS}) {"emailaddress1":null,"mobilephone":"1"}`], { status: 204 }, { code: "throw" }),
      ],
    }),
    crmPractice({
      slug: "gym-plugin-audit",
      title: L("Practice: Before and after", "Практика: До і після"),
      mode: "plugin",
      register: ["step add LimitHistory Update of account postoperation filter creditlimit preimage creditlimit postimage name,creditlimit"],
      demo: [`PATCH accounts(${CONTOSO}) {"creditlimit":70000}`, "view tasks"],
      starter: `plugin("LimitHistory", (context, service, trace) => {
  const before = context.PreEntityImages["image"].GetAttributeValue("creditlimit");
  const after = context.PostEntityImages["image"];

});
`,
      solution: `plugin("LimitHistory", (context, service, trace) => {
  const before = context.PreEntityImages["image"].GetAttributeValue("creditlimit");
  const after = context.PostEntityImages["image"];
  const now = after.GetAttributeValue("creditlimit");
  const from = before ? before.Value : 0;
  const to = now ? now.Value : 0;
  if (from === to) return;

  const task = new Entity("task");
  task["subject"] = after["name"] + ": " + from + " -> " + to;
  service.Create(task);
});
`,
      checks: [
        after("history", L("Raising Contoso's limit creates the task `Contoso: 50000 -> 70000`", "Підвищення ліміту Contoso створює завдання `Contoso: 50000 -> 70000`"), [`PATCH accounts(${CONTOSO}) {"creditlimit":70000}`], { status: 204 }, { record: "task", where: { subject: "Contoso: 50000 -> 70000" }, count: 1 }),
        after("empty", L("An empty limit counts as 0: `Litware: 0 -> 100`", "Порожній ліміт — це 0: `Litware: 0 -> 100`"), [`PATCH accounts(${recordId("account", 5)}) {"creditlimit":100}`], { status: 204 }, { record: "task", where: { subject: "Litware: 0 -> 100" } }),
        after("same", L("Sending the same limit again creates nothing", "Повторне надсилання того самого ліміту нічого не створює"), [`PATCH accounts(${CONTOSO}) {"creditlimit":50000}`], { status: 204 }, { record: "task", count: 3 }, { code: "Create" }),
      ],
    }),
    crmPractice({
      slug: "gym-plugin-system",
      title: L("Practice: Tell the manager", "Практика: Повідомте менеджера"),
      mode: "plugin",
      register: ["step add BigDeal Create of opportunity postoperation"],
      demo: ['runas "Roman Petrenko"', 'POST opportunities {"name":"Huge","estimatedvalue":150000}'],
      starter: `// It works for an administrator, but not when a salesperson creates the deal. Why?
plugin("BigDeal", (context, service, trace, systemService) => {
  const deal = context.InputParameters["Target"];
  const value = deal.GetAttributeValue("estimatedvalue");
  if (!value || value.Value <= 100000) return;

  const query = new QueryExpression("systemuser");
  query.ColumnSet = new ColumnSet("fullname");
  query.Criteria.AddCondition("fullname", ConditionOperator.Equal, "Viktor Hrytsenko");
  const manager = service.RetrieveMultiple(query).Entities[0];

  const task = new Entity("task");
  task["subject"] = "Big deal: " + deal["name"];
  task["ownerid"] = new EntityReference("systemuser", manager.Id);
  service.Create(task);
});
`,
      solution: `plugin("BigDeal", (context, service, trace, systemService) => {
  const deal = context.InputParameters["Target"];
  const value = deal.GetAttributeValue("estimatedvalue");
  if (!value || value.Value <= 100000) return;

  const query = new QueryExpression("systemuser");
  query.ColumnSet = new ColumnSet("fullname");
  query.Criteria.AddCondition("fullname", ConditionOperator.Equal, "Viktor Hrytsenko");
  const manager = service.RetrieveMultiple(query).Entities[0];

  const task = new Entity("task");
  task["subject"] = "Big deal: " + deal["name"];
  task["ownerid"] = new EntityReference("systemuser", manager.Id);
  systemService.Create(task);
});
`,
      checks: [
        after("roman", L("Roman Petrenko can create a deal of 150 000", "Roman Petrenko може створити угоду на 150 000"), ['runas "Roman Petrenko"', 'POST opportunities {"name":"Huge","estimatedvalue":150000}'], { status: 204 }),
        after("viktor", L("The manager Viktor Hrytsenko gets the task `Big deal: Huge`", "Менеджер Viktor Hrytsenko отримує завдання `Big deal: Huge`"), ['runas "Roman Petrenko"', 'POST opportunities {"name":"Huge","estimatedvalue":150000}'], { record: "task", where: { subject: "Big deal: Huge", ownerid: "Viktor Hrytsenko" }, count: 1 }),
        after("small", L("A deal of 100 000 creates no task, a bigger one does", "Угода на 100 000 не створює завдання, більша — створює"), ['runas "Roman Petrenko"', 'POST opportunities {"name":"Small","estimatedvalue":100000}', 'POST opportunities {"name":"Big","estimatedvalue":100001}'], { record: "task", count: 4 }),
      ],
    }),
    crmPractice({
      slug: "gym-plugin-win",
      title: L("Practice: A prospect becomes a customer", "Практика: Потенційний клієнт стає клієнтом"),
      mode: "plugin",
      register: ["step add NewCustomer Win of opportunity postoperation"],
      demo: ['open opportunity "Adventure Works: POS upgrade"', "win", 'open account "Adventure Works"'],
      starter: `// The message Win has no columns of the deal you can rely on: read what you need.
plugin("NewCustomer", (context, service, trace) => {

});
`,
      solution: `plugin("NewCustomer", (context, service, trace) => {
  const deal = service.Retrieve("opportunity", context.PrimaryEntityId, new ColumnSet("parentaccountid"));
  const account = deal.GetAttributeValue("parentaccountid");
  if (!account) return;

  const update = new Entity("account", account.Id);
  update["customertypecode"] = new OptionSetValue(3);
  service.Update(update);
});
`,
      checks: [
        after("customer", L("Winning `Adventure Works: POS upgrade` makes Adventure Works a Customer", "Виграш `Adventure Works: POS upgrade` робить Adventure Works клієнтом (Customer)"), ['open opportunity "Adventure Works: POS upgrade"', "win"], { ok: true }, { record: "account", where: { name: "Adventure Works", customertypecode: "Customer" } }),
        after("lose", L("Losing a deal changes nothing", "Програш нічого не змінює"), ['open opportunity "Litware: pilot"', "lose"], { record: "account", where: { name: "Litware", customertypecode: "Prospect" } }, { code: "customertypecode" }),
        after("alone", L("A deal without an account can be won too", "Угоду без акаунта теж можна виграти"), ['POST opportunities {"name":"Nobody"}', 'open opportunity "Nobody"', "win"], { ok: true }, { code: "Retrieve" }),
      ],
    }),
    quiz("gym-plugins-quiz", L("Plug-in patterns check", "Перевірка: патерни плагінів"), [
      q("merge", L("An Update plug-in has to know the *final* email of a contact. Where does it look?", "Плагін на Update має знати *кінцеву* пошту контакту. Де її шукати?"), [
        L("Only in the Target", "Лише в Target"),
        L("Only in the pre-image", "Лише в pre-image"),
        L("In the Target, then the pre-image", "У Target, потім у pre-image"),
      ], "c", L("In the Target if it contains the column, otherwise in the pre-image", "У Target, якщо він містить стовпець, інакше в pre-image")),
      q("update-entity", L("How should a plug-in change one column of another record?", "Як плагіну змінити один стовпець іншого запису?"), [
        L("`new Entity(table, id)` with only that column, then Update", "`new Entity(table, id)` лише з цим стовпцем, потім Update"),
        L("Retrieve all columns, change one, Update everything", "Retrieve усіх стовпців, змінити один, Update всього"),
        L("Delete the record and create it again", "Видалити запис і створити знову"),
      ], "a"),
      q("why-not-all", L("Why not update with the whole retrieved record?", "Чому не оновлювати всім отриманим записом?"), [
        L("It triggers every step filtered by any of those columns", "Це запускає кожен крок із фільтром за будь-яким із цих стовпців"),
        L("It may overwrite what somebody else has just changed", "Це може затерти щойно зроблену чужу зміну"),
        L("It's forbidden by the platform", "Це забороняє платформа"),
      ], ["a", "b"]),
      q("system-user", L("When is the system user's service justified?", "Коли виправдано сервіс від імені системи?"), [
        L("Always: it avoids security errors", "Завжди: так немає помилок безпеки"),
        L("When the rule needs data the user can't see", "Коли користувач не бачить потрібних даних"),
        L("Never", "Ніколи"),
      ], "b", L("When the business rule must work although the user has no right to that data", "Коли бізнес-правило має працювати, хоча користувач не має прав на ці дані")),
      q("autonumber", L("Why is *find the highest number and add one* risky in a real system?", "Чому *знайти найбільший номер і додати один* ризиковано в реальній системі?"), [
        L("Two users may get the same number", "Двоє можуть отримати той самий номер"),
        L("Plug-ins can't read numbers", "Плагіни не вміють читати числа"),
        L("It's too slow for ten records", "Це задовго для десяти записів"),
      ], "a", L("Two users saving at the same moment may get the same number", "Двоє, що зберігають одночасно, можуть отримати той самий номер")),
      q("prevalidation-delete", L("Why does a *may it be deleted?* check belong to PreValidation of Delete?", "Чому перевірка *чи можна видалити* має стояти на PreValidation для Delete?"), [
        L("Delete has no other stages", "Delete не має інших стадій"),
        L("It runs before children are deleted", "Він іде до видалення дочірніх записів"),
        L("It's the only synchronous stage", "Це єдина синхронна стадія"),
      ], "b", L("It runs before the transaction starts deleting child records", "Вона виконується до того, як транзакція почне видаляти дочірні записи")),
      q("columnset", L("What is wrong with `new ColumnSet(true)`?", "Що не так із `new ColumnSet(true)`?"), [
        L("It reads every column", "Читає всі стовпці"),
        L("It reads none", "Він не читає жодного"),
        L("It doesn't compile", "Він не компілюється"),
      ], "a", L("It reads every column, which is slow: ask for the ones you need", "Він читає всі стовпці, а це повільно: просіть потрібні")),
      q("query-in-loop", L("A plug-in loads 200 contacts and calls Retrieve for each one's account. What is better?", "Плагін читає 200 контактів і для кожного робить Retrieve його акаунта. Що краще?"), [
        L("An async loop", "Асинхронний цикл"),
        L("One query with a join", "Один запит зі з'єднанням"),
        L("Raising the timeout", "Збільшити таймаут"),
      ], "b", L("One query with a link-entity to account", "Один запит із link-entity до account")),
    ]),
    crmPractice({
      slug: "gym-plugin-review",
      title: L("Practice: Code review", "Практика: Рев'ю коду"),
      mode: "plugin",
      seed: 'column add account new_contacts int "Contacts"',
      register: ["step add CountContacts Create of contact postoperation"],
      demo: [`POST contacts {"lastname":"One","parentcustomerid_account@odata.bind":"/accounts(${CONTOSO})"}`, 'open account "Contoso"'],
      starter: `// A colleague asks for a review. Repair everything you would not let pass:
//   it crashes for a contact without a company, it counts inactive contacts,
//   it reads every column, and it updates the whole account.
plugin("CountContacts", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const account = service.Retrieve("account", target["parentcustomerid"].Id, new ColumnSet(true));

  const query = new QueryExpression("contact");
  query.ColumnSet = new ColumnSet(true);
  query.Criteria.AddCondition("parentcustomerid", ConditionOperator.Equal, account.Id);

  account["new_contacts"] = service.RetrieveMultiple(query).Entities.length;
  service.Update(account);
});
`,
      solution: `plugin("CountContacts", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const company = target.GetAttributeValue("parentcustomerid");
  if (!company) return;

  const query = new QueryExpression("contact");
  query.ColumnSet = new ColumnSet("contactid");
  query.Criteria.AddCondition("parentcustomerid", ConditionOperator.Equal, company.Id);
  query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);

  const update = new Entity("account", company.Id);
  update["new_contacts"] = service.RetrieveMultiple(query).Entities.length;
  service.Update(update);
});
`,
      checks: [
        after("alone", L("A contact without a company is saved", "Контакт без компанії зберігається"), ['POST contacts {"lastname":"Solo"}'], { status: 204 }),
        after("active", L("A third active contact makes Contoso's count 3, not 4", "Третій активний контакт робить лічильник Contoso рівним 3, а не 4"), [`POST contacts {"lastname":"One","parentcustomerid_account@odata.bind":"/accounts(${CONTOSO})"}`], { record: "account", where: { name: "Contoso", new_contacts: 3 } }),
        check("columns", L("No `ColumnSet(true)`", "Жодного `ColumnSet(true)`"), { code: "ColumnSet\\(\\s*true", not: true }),
        check("small", L("The account isn't read at all, and the update sends only the count", "Акаунт узагалі не читають, а оновлення надсилає лише лічильник"), { code: "service\\.Retrieve\\(", not: true }, { code: "new Entity\\(\\s*[\"']account[\"']" }),
      ],
    }),
  ],
};
