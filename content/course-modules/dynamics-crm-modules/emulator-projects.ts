import type { ModuleDef } from "../types";
import { after, check, crmPractice, fetchPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);

/** CRM emulator project: a sales process from the first web form to the won deal. */
export const emulatorSalesProjectModule: ModuleDef = {
  slug: "crm-emulator-sales-project",
  title: L("CRM emulator project: a sales process", "Проєкт в емуляторі CRM: процес продажів"),
  slides: [
    lecture("sales-project-brief", L("The brief: from lead to won deal", "Завдання: від ліда до виграної угоди")),
    crmPractice({
      slug: "sales-capture",
      title: L("Sales 1: Capture a lead from the website", "Продажі 1: Лід із сайту"),
      mode: "webapi",
      solution: `POST leads
{
  "subject": "Fleet tracking",
  "firstname": "Mariia",
  "lastname": "Hrin",
  "companyname": "Northwind Logistics",
  "emailaddress1": "mariia@northwind-logistics.example",
  "leadsourcecode": 8,
  "estimatedamount": 70000
}
`,
      checks: [
        check("lead", L("There is one lead Mariia Hrin about `Fleet tracking`", "Є один лід Mariia Hrin щодо `Fleet tracking`"), { record: "lead", where: { fullname: "Mariia Hrin", subject: "Fleet tracking" }, count: 1 }),
        check("details", L("Her company, email and estimated value are filled in", "Заповнено компанію, пошту й очікувану суму"), { record: "lead", where: { fullname: "Mariia Hrin", companyname: "Northwind Logistics", emailaddress1: "mariia@northwind-logistics.example", estimatedamount: 70_000 } }),
        check("source", L("The source is Web", "Джерело — Web"), { record: "lead", where: { fullname: "Mariia Hrin", leadsourcecode: "Web" } }, { status: 204 }),
      ],
    }),
    crmPractice({
      slug: "sales-score",
      title: L("Sales 2: Rate leads automatically", "Продажі 2: Автоматичний рейтинг лідів"),
      mode: "plugin",
      register: ["step add RateLead Create of lead preoperation"],
      demo: ['POST leads {"subject":"Fleet tracking","lastname":"Hrin","estimatedamount":70000}', 'open lead "Hrin"'],
      starter: `// leadqualitycode: 1 Hot, 2 Warm, 3 Cold
plugin("RateLead", (context, service, trace) => {

});
`,
      solution: `plugin("RateLead", (context, service, trace) => {
  const lead = context.InputParameters["Target"];
  if (lead.GetAttributeValue("leadqualitycode")) return;

  const amount = lead.GetAttributeValue("estimatedamount");
  const value = amount ? amount.Value : 0;
  const rating = value >= 50000 ? 1 : value >= 10000 ? 2 : 3;
  lead["leadqualitycode"] = new OptionSetValue(rating);
});
`,
      checks: [
        after("hot", L("70 000 makes a lead Hot", "70 000 робить ліда гарячим (Hot)"), ['POST leads {"subject":"A","lastname":"Big","estimatedamount":70000}'], { status: 204 }, { record: "lead", where: { lastname: "Big", leadqualitycode: "Hot" } }),
        after("warm", L("Exactly 10 000 is Warm, 9 999 is Cold", "Рівно 10 000 — Warm, 9 999 — Cold"), ['POST leads {"subject":"B","lastname":"Mid","estimatedamount":10000}', 'POST leads {"subject":"C","lastname":"Small","estimatedamount":9999}'], { record: "lead", where: { lastname: "Mid", leadqualitycode: "Warm" } }, { record: "lead", where: { lastname: "Small", leadqualitycode: "Cold" } }),
        after("none", L("A lead without a value is Cold", "Лід без суми — Cold"), ['POST leads {"subject":"D","lastname":"Unknown"}'], { status: 204 }, { record: "lead", where: { lastname: "Unknown", leadqualitycode: "Cold" } }),
        after("given", L("A rating somebody chose stays", "Обраний кимось рейтинг лишається"), ['POST leads {"subject":"E","lastname":"Chosen","estimatedamount":1,"leadqualitycode":1}'], { record: "lead", where: { lastname: "Chosen", leadqualitycode: "Hot" } }, { code: "OptionSetValue" }),
      ],
    }),
    crmPractice({
      slug: "sales-stage",
      title: L("Sales 3: The pipeline phase follows the probability", "Продажі 3: Фаза воронки за ймовірністю"),
      mode: "form",
      seed: "handler add opportunity onchange closeprobability Contoso.Opportunity.onProbability",
      demo: ['open opportunity "Litware: pilot"', "set closeprobability 75"],
      starter: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  onProbability: function (executionContext) {
    const formContext = executionContext.getFormContext();

  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  onProbability: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const chance = formContext.getAttribute("closeprobability").getValue();
    const phase = formContext.getAttribute("stepname");
    if (chance === null) return phase.setValue(null);
    phase.setValue(chance < 30 ? "1-Qualify" : chance < 70 ? "2-Develop" : chance < 90 ? "3-Propose" : "4-Close");
    formContext.getAttribute("estimatedclosedate").setRequiredLevel(chance >= 70 ? "required" : "none");
  }
};
`,
      checks: [
        after("qualify", L("A probability of 20 gives the phase `1-Qualify`", "Імовірність 20 дає фазу `1-Qualify`"), ['open opportunity "Litware: pilot"', "set closeprobability 21"], { field: "stepname", value: "1-Qualify" }),
        after("develop", L("30 gives `2-Develop`, 69 too", "30 дає `2-Develop`, 69 — теж"), ['open opportunity "Litware: pilot"', "set closeprobability 30"], { field: "stepname", value: "2-Develop" }),
        after("propose", L("70 gives `3-Propose`, and the close date becomes required", "70 дає `3-Propose`, а дата закриття стає обов'язковою"), ['open opportunity "Litware: pilot"', "set closeprobability 70"], { field: "stepname", value: "3-Propose" }, { field: "estimatedclosedate", required: "required" }),
        after("close", L("90 and more give `4-Close`", "90 і більше дають `4-Close`"), ['open opportunity "Litware: pilot"', "set closeprobability 95"], { field: "stepname", value: "4-Close" }),
        after("back", L("Going back below 70 makes the date optional again", "Повернення нижче 70 знову робить дату необов'язковою"), ['open opportunity "Litware: pilot"', "set closeprobability 95", "set closeprobability 40"], { field: "stepname", value: "2-Develop" }, { field: "estimatedclosedate", required: "none" }),
        after("empty", L("An empty probability empties the phase", "Порожня ймовірність очищає фазу"), ['open opportunity "Litware: pilot"', "clear closeprobability"], { field: "stepname", value: null }, { dialog: null }, { code: "setValue" }),
      ],
    }),
    crmPractice({
      slug: "sales-qualify",
      title: L("Sales 4: Qualify and hand over", "Продажі 4: Кваліфікувати й передати"),
      mode: "app",
      solution: `open lead "Anna Marchenko"
qualify
set closeprobability 40
set estimatedclosedate 2026-06-15
save
assign "Kateryna Moroz"`,
      checks: [
        check("lead", L("Anna Marchenko's lead is qualified", "Лід Anna Marchenko кваліфіковано"), { record: "lead", where: { fullname: "Anna Marchenko", statecode: "Qualified" } }),
        check("deal", L("The deal `New store in Kharkiv` has a probability of 40 and should close on 15 June 2026", "Угода `New store in Kharkiv` має ймовірність 40 і має закритися 15 червня 2026"), { record: "opportunity", where: { name: "New store in Kharkiv", closeprobability: 40, estimatedclosedate: "2026-06-15" } }),
        check("owner", L("Kateryna Moroz owns the deal", "Угодою володіє Kateryna Moroz"), { record: "opportunity", where: { name: "New store in Kharkiv", ownerid: "Kateryna Moroz" } }),
        check("account", L("Blue Yonder has become an account with the contact Anna Marchenko", "Blue Yonder стала акаунтом із контактом Anna Marchenko"), { record: "contact", where: { fullname: "Anna Marchenko", parentcustomerid: "Blue Yonder" } }),
      ],
    }),
    crmPractice({
      slug: "sales-won",
      title: L("Sales 5: After the win", "Продажі 5: Після перемоги"),
      mode: "plugin",
      register: ["step add WelcomePack Win of opportunity postoperation"],
      demo: ['open opportunity "Adventure Works: POS upgrade"', "win", "view tasks"],
      starter: `// When a deal is won, the owner of its ACCOUNT gets a task "Send the welcome pack to <account>".
plugin("WelcomePack", (context, service, trace) => {

});
`,
      solution: `plugin("WelcomePack", (context, service, trace) => {
  const deal = service.Retrieve("opportunity", context.PrimaryEntityId, new ColumnSet("parentaccountid"));
  const accountRef = deal.GetAttributeValue("parentaccountid");
  if (!accountRef) return;

  const account = service.Retrieve("account", accountRef.Id, new ColumnSet("name", "ownerid"));
  const task = new Entity("task");
  task["subject"] = "Send the welcome pack to " + account["name"];
  task["regardingobjectid"] = accountRef;
  task["ownerid"] = account.GetAttributeValue("ownerid");
  service.Create(task);
});
`,
      checks: [
        after("task", L("Winning the Adventure Works deal creates `Send the welcome pack to Adventure Works`", "Виграш угоди Adventure Works створює `Send the welcome pack to Adventure Works`"), ['open opportunity "Adventure Works: POS upgrade"', "win"], { ok: true }, { record: "task", where: { subject: "Send the welcome pack to Adventure Works", regardingobjectid: "Adventure Works" }, count: 1 }),
        after("owner", L("It belongs to the account's owner, Kateryna Moroz", "Воно належить власниці акаунта, Kateryna Moroz"), ['open opportunity "Adventure Works: POS upgrade"', "assign \"Roman Petrenko\"", "win"], { record: "task", where: { subject: "Send the welcome pack to Adventure Works", ownerid: "Kateryna Moroz" } }),
        after("lost", L("Losing creates nothing, and a deal without an account can be won", "Програш нічого не створює, а угоду без акаунта можна виграти"), ['open opportunity "Litware: pilot"', "lose", 'POST opportunities {"name":"Nobody"}', 'open opportunity "Nobody"', "win"], { ok: true }, { record: "task", count: 3 }, { code: "Retrieve" }),
      ],
    }),
    fetchPractice({
      slug: "sales-report",
      title: L("Sales 6: The pipeline by rating", "Продажі 6: Воронка за рейтингом"),
      rows: L("For open opportunities, per rating: the rating, the total estimated value and the number of deals, by rating", "Для відкритих угод за рейтингом: рейтинг, загальна очікувана сума та кількість угод, за рейтингом"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="opportunity">
    <attribute name="opportunityratingcode" groupby="true" alias="rating" />
    <attribute name="estimatedvalue" aggregate="sum" alias="total" />
    <attribute name="opportunityid" aggregate="count" alias="deals" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order alias="rating" />
  </entity>
</fetch>
`,
    }),
    crmPractice({
      slug: "sales-assistant",
      title: L("Sales 7: A sales assistant", "Продажі 7: Асистентка продажів"),
      mode: "app",
      solution: `role add "Sales Assistant"
role set "Sales Assistant" lead read org
role set "Sales Assistant" lead create,write user
role assign "Sales Assistant" "Yulia Danylenko"`,
      checks: [
        after("create", L("Yulia Danylenko can create a lead", "Yulia Danylenko може створити ліда"), ['runas "Yulia Danylenko"', 'POST leads {"subject":"Phone call","lastname":"Caller"}'], { status: 204 }),
        after("read", L("…and read every lead of the company", "…і читати кожного ліда компанії"), ['runas "Yulia Danylenko"', 'open lead "Bohdan Lytvyn"'], { ok: true }),
        after("others", L("She can't change the leads of salespeople", "Лідів продавців вона змінювати не може"), ['runas "Yulia Danylenko"', `PATCH leads(${recordId("lead", 2)}) {"jobtitle":"x"}`], { status: 403 }, { code: "role assign" }),
        after("deals", L("Opportunities stay closed to her", "Угоди для неї закриті"), ['runas "Yulia Danylenko"', "GET opportunities?$select=name"], { status: 403 }, { output: "prvReadOpportunity" }, { code: "role assign" }),
      ],
    }),
    crmPractice({
      slug: "sales-quarter-end",
      title: L("Sales 8: The end of the quarter", "Продажі 8: Кінець кварталу"),
      mode: "webapi",
      solution: `GET opportunities?$select=name,estimatedclosedate&$filter=statecode eq 0 and estimatedclosedate lt 2026-04-01

PATCH opportunities(${recordId("opportunity", 3)})
{ "statuscode": 2, "estimatedclosedate": "2026-06-30" }
`,
      checks: [
        check("query", L("A query finds open deals that should close before 1 April 2026", "Запит знаходить відкриті угоди, що мають закритися до 1 квітня 2026"), { code: "GET opportunities\\?[^\\n]*estimatedclosedate (lt|le) 2026-0[34]" }, { code: "statecode eq 0" }),
        check("hold", L("`Litware: pilot` is On Hold, but still open", "`Litware: pilot` має причину On Hold, але досі відкрита"), { record: "opportunity", where: { name: "Litware: pilot", statuscode: "On Hold", statecode: "Open" } }),
        check("date", L("Its close date moved to 30 June 2026", "Її дату закриття перенесено на 30 червня 2026"), { record: "opportunity", where: { name: "Litware: pilot", estimatedclosedate: "2026-06-30" } }),
        check("others", L("No other deal was touched", "Інших угод не зачеплено"), { record: "opportunity", where: { statuscode: "On Hold" }, count: 1 }, { record: "opportunity", where: { name: "Contoso: 200 licences", estimatedclosedate: "2026-04-15" } }),
      ],
    }),
    quiz("sales-project-quiz", L("Sales process check", "Перевірка: процес продажів"), [
      q("why-plugin-rating", L("Why is the lead rating a plug-in and not a form script?", "Чому рейтинг ліда — плагін, а не скрипт форми?"), [
        L("Website leads skip the form", "Ліди із сайту оминають форму"),
        L("Form scripts can't set choices", "Скрипти форм не вміють встановлювати вибір"),
        L("It's faster", "Це швидше"),
      ], "a", L("Leads arrive from the website through the Web API, where no form runs", "Ліди приходять із сайту через Web API, де жодна форма не виконується")),
      q("why-form-phase", L("Why is the pipeline phase a form script and not a plug-in?", "Чому фаза воронки — скрипт форми, а не плагін?"), [
        L("Plug-ins can't change text", "Плагіни не вміють змінювати текст"),
        L("It must change while typing", "Має змінюватися під час введення"),
        L("It doesn't matter", "Байдуже"),
      ], "b", L("The salesperson should see it change while typing, before saving", "Продавець має бачити зміну, поки вводить, ще до збереження")),
      q("which-owner", L("A deal is won. Who should get the welcome-pack task?", "Угоду виграно. Хто має отримати завдання з вітальним пакетом?"), [
        L("Whoever clicked *Win*", "Той, хто натиснув *Win*"),
        L("The owner of the account", "Власник акаунта"),
        L("The administrator", "Адміністратор"),
      ], "b", L("The owner of the account, who looks after the customer from now on", "Власник акаунта, який відтепер опікується клієнтом")),
      q("on-hold", L("A deal is put On Hold. What is its `statecode`?", "Угоду поставили на On Hold. Який її `statecode`?"), [
        L("0, Open", "0, Open"),
        L("1, Won", "1, Won"),
        L("2, Lost", "2, Lost"),
      ], "a", L("0, Open: On Hold is a reason of the open state", "0, Open: On Hold — причина відкритого стану")),
      q("assistant", L("The assistant must create leads but see no deals. What do you give her?", "Асистентка має створювати лідів, але не бачити угод. Що їй дати?"), [
        L("The role Salesperson", "Роль Salesperson"),
        L("A role for leads only", "Роль лише для лідів"),
        L("Share every lead with her", "Ділитися з нею кожним лідом"),
      ], "b", L("A small role of her own with privileges on lead only", "Маленьку окрему роль із привілеями лише на lead")),
      q("qualify-keeps", L("After qualifying, where can you see which campaign or source brought the deal?", "Де після кваліфікації видно, яке джерело принесло угоду?"), [
        L("Nowhere: the lead is gone", "Ніде: ліда більше немає"),
        L("On the originating lead", "На початковому ліді"),
        L("In the audit log only", "Лише в журналі аудиту"),
      ], "b", L("On the lead, which the opportunity points at with Originating Lead", "На ліді, на який угода посилається через Originating Lead")),
    ]),
  ],
};

/** CRM emulator project: a service desk. */
export const emulatorServiceProjectModule: ModuleDef = {
  slug: "crm-emulator-service-project",
  title: L("CRM emulator project: a service desk", "Проєкт в емуляторі CRM: служба підтримки"),
  slides: [
    lecture("service-project-brief", L("The brief: cases from the call to the answer", "Завдання: звернення від дзвінка до відповіді")),
    crmPractice({
      slug: "service-call",
      title: L("Service 1: A phone call", "Сервіс 1: Телефонний дзвінок"),
      mode: "app",
      solution: `new incident
set title "Export fails"
set customerid Litware
set casetypecode Problem
set caseorigincode Phone
set prioritycode High
save`,
      checks: [
        check("case", L("Litware has a case `Export fails`", "Litware має звернення `Export fails`"), { record: "incident", where: { title: "Export fails", customerid: "Litware" }, count: 1 }),
        check("details", L("It's a High-priority Problem that came by Phone", "Це Problem з пріоритетом High, що надійшла телефоном (Phone)"), { record: "incident", where: { title: "Export fails", casetypecode: "Problem", caseorigincode: "Phone", prioritycode: "High" } }),
        check("number", L("It got the next case number, CAS-1005", "Воно отримало наступний номер, CAS-1005"), { record: "incident", where: { title: "Export fails", ticketnumber: "CAS-1005" } }),
      ],
    }),
    crmPractice({
      slug: "service-prefix",
      title: L("Service 2: The customer's number in the title", "Сервіс 2: Номер клієнта в назві"),
      mode: "plugin",
      register: ["step add PrefixTitle Create of incident preoperation"],
      demo: [`POST incidents {"title":"Export fails","customerid_contact@odata.bind":"/contacts(${recordId("contact", 7)})"}`, 'view incidents'],
      starter: `// "Export fails" for Contoso (ACC-001) becomes "[ACC-001] Export fails".
// The customer may be an account, or a contact: then use the contact's company.
plugin("PrefixTitle", (context, service, trace) => {

});
`,
      solution: `plugin("PrefixTitle", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const customer = target.GetAttributeValue("customerid");
  if (!customer) return;

  let accountId = customer.Id;
  if (customer.LogicalName === "contact") {
    const company = service.Retrieve("contact", customer.Id, new ColumnSet("parentcustomerid")).GetAttributeValue("parentcustomerid");
    if (!company) return;
    accountId = company.Id;
  }
  const number = service.Retrieve("account", accountId, new ColumnSet("accountnumber")).GetAttributeValue("accountnumber");
  if (number) target["title"] = "[" + number + "] " + target["title"];
});
`,
      checks: [
        after("account", L("A case of Contoso is called `[ACC-001] Export fails`", "Звернення Contoso зветься `[ACC-001] Export fails`"), [`POST incidents {"title":"Export fails","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }, { record: "incident", where: { title: "[ACC-001] Export fails" }, count: 1 }),
        after("contact", L("A case of Daria Lysenko gets the number of her company: `[ACC-005] …`", "Звернення Daria Lysenko отримує номер її компанії: `[ACC-005] …`"), [`POST incidents {"title":"Login","customerid_contact@odata.bind":"/contacts(${recordId("contact", 7)})"}`], { status: 204 }, { record: "incident", where: { title: "[ACC-005] Login" } }),
        after("alone", L("A contact without a company keeps the title as it is", "Контакт без компанії зберігає назву як є"), [`POST incidents {"title":"Question","customerid_contact@odata.bind":"/contacts(${recordId("contact", 8)})"}`], { status: 204 }, { record: "incident", where: { title: "Question" }, count: 1 }, { code: "LogicalName" }),
      ],
    }),
    crmPractice({
      slug: "service-who",
      title: L("Service 3: Who is calling?", "Сервіс 3: Хто телефонує?"),
      mode: "form",
      seed: `handler add incident onload Contoso.Case.onCustomer
handler add incident onchange customerid Contoso.Case.onCustomer`,
      demo: ['open incident "How to export data"'],
      starter: `var Contoso = window.Contoso || {};
Contoso.Case = {
  onCustomer: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    // customerid is a lookup to an account OR a contact: look at entityType.
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Case = {
  onCustomer: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    formContext.ui.clearFormNotification("customer");
    const customer = formContext.getAttribute("customerid").getValue();
    if (!customer || customer[0].entityType !== "contact") return;

    const contact = await Xrm.WebApi.retrieveRecord("contact", customer[0].id, "?$select=_parentcustomerid_value");
    const company = contact["_parentcustomerid_value@OData.Community.Display.V1.FormattedValue"];
    if (company) formContext.ui.setFormNotification(customer[0].name + " works at " + company, "INFO", "customer");
    else formContext.ui.setFormNotification(customer[0].name + " has no company", "WARNING", "customer");
  }
};
`,
      checks: [
        after("company", L("The case of Daria Lysenko says `Daria Lysenko works at Litware`", "Звернення Daria Lysenko каже `Daria Lysenko works at Litware`"), ['open incident "How to export data"'], { notification: "^Daria Lysenko works at Litware$", level: "INFO" }),
        after("none", L("Switching to Petro Hnatiuk warns that he has no company", "Перехід на Petro Hnatiuk попереджає, що компанії немає"), ['open incident "How to export data"', 'set customerid "Petro Hnatiuk"'], { notification: "^Petro Hnatiuk has no company$", level: "WARNING" }),
        after("account", L("A case of an account shows nothing", "Звернення акаунта нічого не показує"), ['open incident "Cannot sign in"'], { notification: null }, { dialog: null }, { code: "entityType" }),
        after("switch", L("Switching from a contact to an account removes the message", "Перехід від контакту до акаунта прибирає повідомлення"), ['open incident "How to export data"', "set customerid Fabrikam"], { notification: null }, { dialog: null }, { code: "entityType" }),
      ],
    }),
    crmPractice({
      slug: "service-open-tasks",
      title: L("Service 4: Not while work is open", "Сервіс 4: Не поки є відкрита робота"),
      mode: "plugin",
      seed: `new task
set subject "Reset the password"
set regardingobjectid "Cannot sign in"
save`,
      register: ["step add OpenWork Close of incident preoperation"],
      demo: ['open incident "Cannot sign in"', 'resolve "Done"'],
      starter: `plugin("OpenWork", (context, service, trace) => {

});
`,
      solution: `plugin("OpenWork", (context, service, trace) => {
  const query = new QueryExpression("task");
  query.ColumnSet = new ColumnSet("subject");
  query.Criteria.AddCondition("regardingobjectid", ConditionOperator.Equal, context.PrimaryEntityId);
  query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);
  const open = service.RetrieveMultiple(query).Entities;
  if (open.length > 0) {
    throw new InvalidPluginExecutionException("Finish the open tasks first: " + open.map((t) => t["subject"]).join(", "));
  }
});
`,
      checks: [
        after("refuse", L("`Cannot sign in` can't be resolved while `Reset the password` is open, and the message names the task", "`Cannot sign in` не можна вирішити, доки відкрите `Reset the password`, і повідомлення називає завдання"), ['open incident "Cannot sign in"', 'resolve "Done"'], { error: "Reset the password" }, { record: "incident", where: { title: "Cannot sign in", statecode: "Active" } }),
        after("done", L("Once the task is completed, it can", "Коли завдання виконано, — можна"), ['open task "Reset the password"', "deactivate", 'open incident "Cannot sign in"', 'resolve "Done"'], { ok: true }, { record: "incident", where: { title: "Cannot sign in", statecode: "Resolved" } }, { code: "RetrieveMultiple" }),
        after("free", L("A case without tasks can be resolved at once", "Звернення без завдань можна вирішити одразу"), ['open incident "Invoice is wrong"', 'resolve "Corrected"'], { ok: true }, { code: "throw" }),
      ],
    }),
    fetchPractice({
      slug: "service-report",
      title: L("Service 5: Cases by customer", "Сервіс 5: Звернення за клієнтами"),
      rows: L("For active cases, per customer (accounts and contacts alike): the customer and the number of cases, by customer", "Для активних звернень за клієнтом (і акаунти, і контакти): клієнт та кількість звернень, за клієнтом"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="incident">
    <attribute name="customerid" groupby="true" alias="customer" />
    <attribute name="incidentid" aggregate="count" alias="cases" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order alias="customer" />
  </entity>
</fetch>
`,
    }),
    crmPractice({
      slug: "service-team",
      title: L("Service 6: Help from sales on Fridays", "Сервіс 6: Допомога від продажів по п'ятницях"),
      mode: "app",
      solution: `role add "Case Worker"
role set "Case Worker" incident read,write user
role assign "Case Worker" "Service Desk"
team member "Service Desk" "Kateryna Moroz"
open incident "Cannot sign in"
assign "Service Desk"
open incident "Invoice is wrong"
assign "Service Desk"
open incident "How to export data"
assign "Service Desk"`,
      checks: [
        check("owned", L("The three active cases belong to the team Service Desk", "Три активні звернення належать команді Service Desk"), { record: "incident", where: { ownerid: "Service Desk", statecode: "Active" }, count: 3 }),
        after("edit", L("Kateryna Moroz can work on them", "Kateryna Moroz може з ними працювати"), ['runas "Kateryna Moroz"', `PATCH incidents(${recordId("incident", 2)}) {"prioritycode":1}`], { status: 204 }),
        after("history", L("…but not on the resolved case, which still belongs to Yulia", "…але не з вирішеним зверненням, що досі належить Yulia"), ['runas "Kateryna Moroz"', `PATCH incidents(${recordId("incident", 4)}) {"description":"x"}`], { status: 403 }, { code: "assign" }),
        after("yulia", L("Yulia, also in the team, works on them as before", "Yulia, теж у команді, працює з ними як раніше"), ['runas "Yulia Danylenko"', `PATCH incidents(${recordId("incident", 1)}) {"prioritycode":2}`], { status: 204 }, { code: "team member" }),
      ],
    }),
    crmPractice({
      slug: "service-resolve-all",
      title: L("Service 7: Resolve them all", "Сервіс 7: Вирішіть усі"),
      mode: "webapi",
      seed: `POST incidents {"title":"Cannot print","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`,
      solution: `GET incidents?$select=title&$filter=statecode eq 0 and _customerid_value eq ${CONTOSO}

POST CloseIncident
{ "Status": 5, "IncidentResolution": { "subject": "Server restarted", "incidentid@odata.bind": "/incidents(${recordId("incident", 1)})" } }

POST CloseIncident
{ "Status": 5, "IncidentResolution": { "subject": "Server restarted", "incidentid@odata.bind": "/incidents(${recordId("incident", 5)})" } }
`,
      checks: [
        check("find", L("A query finds Contoso's active cases", "Запит знаходить активні звернення Contoso"), { code: `GET incidents\\?[^\\n]*_customerid_value eq ${CONTOSO}` }, { code: "statecode eq 0" }),
        check("closed", L("Contoso has no active case left", "У Contoso не лишилося активних звернень"), { record: "incident", where: { customerid: "Contoso", statecode: "Active" }, count: 0 }),
        check("resolution", L("Both say `Server restarted`", "Обидва кажуть `Server restarted`"), { record: "incident", where: { customerid: "Contoso", resolution: "Server restarted" }, count: 2 }),
        check("others", L("Fabrikam's case stays open", "Звернення Fabrikam лишається відкритим"), { record: "incident", where: { title: "Invoice is wrong", statecode: "Active" } }, { code: "CloseIncident" }),
      ],
    }),
    crmPractice({
      slug: "service-feedback",
      title: L("Service 8: Ask for feedback", "Сервіс 8: Попросіть відгук"),
      mode: "plugin",
      register: ["step add AskFeedback Close of incident postoperation async"],
      demo: ['open incident "Invoice is wrong"', 'resolve "Corrected"', "view tasks"],
      starter: `plugin("AskFeedback", (context, service, trace) => {

});
`,
      solution: `plugin("AskFeedback", (context, service, trace) => {
  const resolved = service.Retrieve("incident", context.PrimaryEntityId, new ColumnSet("title"));
  const task = new Entity("task");
  task["subject"] = "Ask for feedback: " + resolved["title"];
  task["regardingobjectid"] = new EntityReference("incident", context.PrimaryEntityId);
  service.Create(task);
});
`,
      checks: [
        after("task", L("Resolving `Invoice is wrong` creates `Ask for feedback: Invoice is wrong` that regards it", "Вирішення `Invoice is wrong` створює `Ask for feedback: Invoice is wrong`, що його стосується"), ['open incident "Invoice is wrong"', 'resolve "Corrected"'], { ok: true }, { record: "task", where: { subject: "Ask for feedback: Invoice is wrong", regardingobjectid: "Invoice is wrong" }, count: 1 }),
        after("once", L("Only resolving does it: an ordinary update creates nothing", "Це робить лише вирішення: звичайне оновлення нічого не створює"), [`PATCH incidents(${recordId("incident", 2)}) {"prioritycode":1}`], { record: "task", count: 3 }, { code: "Create" }),
      ],
    }),
    quiz("service-project-quiz", L("Service desk check", "Перевірка: служба підтримки"), [
      q("polymorphic", L("`customerid` of a case can point at an account or a contact. What must code check first?", "`customerid` звернення може вказувати на акаунт або контакт. Що код має перевірити спершу?"), [
        L("`LogicalName`", "`LogicalName`"),
        L("The length of the id", "Довжину id"),
        L("Nothing: they are the same", "Нічого: це одне й те саме"),
      ], "a", L("`LogicalName` (or `entityType` in a script)", "`LogicalName` (або `entityType` у скрипті)")),
      q("close-step", L("A rule must stop a case from being resolved. Which message and stage?", "Правило має не давати вирішити звернення. Яке повідомлення й стадія?"), [
        L("Update, PostOperation", "Update, PostOperation"),
        L("Close, PreValidation", "Close, PreValidation"),
        L("Delete, PreOperation", "Delete, PreOperation"),
      ], "b", L("Close, PreValidation or PreOperation", "Close, PreValidation або PreOperation")),
      q("feedback-async", L("Why is *ask for feedback* asynchronous?", "Чому *попросити відгук* — асинхронно?"), [
        L("Asynchronous steps are cheaper to write", "Асинхронні кроки простіше писати"),
        L("The agent shouldn't wait for it", "Агент не має на це чекати"),
        L("Close only allows asynchronous steps", "Close дозволяє лише асинхронні кроки"),
      ], "b", L("The agent shouldn't wait for it, and if it fails, the case should still be resolved", "Агент не має на нього чекати, а якщо воно впаде, звернення все одно має бути вирішене")),
      q("team-owner", L("Cases are assigned to the team Service Desk. What does a member need to edit them?", "Звернення призначено команді Service Desk. Що потрібно учаснику, щоб їх редагувати?"), [
        L("Write at User depth or more", "Write щонайменше на глибині User"),
        L("To be the team's administrator", "Бути адміністратором команди"),
        L("Nothing", "Нічого"),
      ], "a", L("Write at least at User depth, from their own role or the team's", "Write щонайменше на глибині User, зі своєї ролі або ролі команди")),
      q("number", L("Where does `CAS-1005` come from?", "Звідки береться `CAS-1005`?"), [
        L("The user types it", "Користувач його вводить"),
        L("Automatic numbering", "Автоматична нумерація"),
        L("A form script", "Скрипт форми"),
      ], "b", L("The platform numbers cases automatically", "Платформа нумерує звернення автоматично")),
      q("resolve-many", L("Forty cases have to be resolved after an outage. What is wrong with forty CloseIncident requests one after another?", "Після збою треба вирішити сорок звернень. Що не так із сорока запитами CloseIncident поспіль?"), [
        L("Nothing, though a batch is faster", "Нічого, хоча пакет швидший"),
        L("CloseIncident works for one case per day", "CloseIncident працює для одного звернення на день"),
        L("Resolved cases can't be counted", "Вирішені звернення не можна порахувати"),
      ], "a", L("Nothing is wrong, but `$batch` or parallel requests would be faster", "Нічого, але `$batch` або паралельні запити були б швидші")),
    ]),
  ],
};
