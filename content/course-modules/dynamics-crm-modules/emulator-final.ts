import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);

/** CRM emulator lab: tasks that need several tools at once. */
export const emulatorFinalModule: ModuleDef = {
  slug: "crm-emulator-final",
  title: L("CRM emulator: final project", "Емулятор CRM: фінальний проєкт"),
  slides: [
    lecture("lab-to-real", L("From the emulator to a real environment", "Від емулятора до справжнього середовища")),
    crmPractice({
      slug: "final-contracts",
      title: L("Final project 1: Contracts", "Фінальний проєкт 1: Контракти"),
      mode: "app",
      maxScore: 10,
      solution: `table add new_contract "Contract" "Contracts"
column add new_contract new_accountid lookup "Account" account
column add new_contract new_amount money "Amount"
column add new_contract new_stage choice "Stage" "Draft, Signed, Cancelled"
column add new_contract new_reason text "Reason"
rule add new_contract "Why cancelled" when new_stage eq Cancelled then require new_reason
rule add new_contract "No giants" scope table when new_amount gt 1000000 then error new_amount "Ask the director"
role set Salesperson new_contract create,read,write,append user
new new_contract
set new_name "Contoso 2026"
set new_accountid Contoso
set new_amount 120000
set new_stage Signed
save`,
      checks: [
        check("columns", L("`new_contract` has `new_accountid` (account), `new_amount` (money) and `new_stage` (Draft, Signed, Cancelled)", "`new_contract` має `new_accountid` (account), `new_amount` (гроші) і `new_stage` (Draft, Signed, Cancelled)"), { column: "new_contract.new_accountid", type: "lookup", target: "account" }, { column: "new_contract.new_amount", type: "money" }, { column: "new_contract.new_stage", type: "choice", options: ["Draft", "Signed", "Cancelled"] }),
        after("rule", L("A cancelled contract requires `new_reason` on the form", "Для скасованого контракту форма вимагає `new_reason`"), ["new new_contract", "set new_stage Cancelled"], { field: "new_reason", required: "required" }),
        after("draft", L("…and a draft doesn't", "…а для чернетки — ні"), ["new new_contract", "set new_stage Cancelled", "set new_stage Draft"], { field: "new_reason", required: "none" }),
        after("api", L("An amount above 1 000 000 is refused even through the Web API", "Сума понад 1 000 000 відхиляється навіть через Web API"), ['POST new_contracts {"new_name":"Huge","new_amount":1000001}'], { status: 400 }),
        after("roman", L("Roman Petrenko can create a contract for Contoso", "Roman Petrenko може створити контракт для Contoso"), ['runas "Roman Petrenko"', `POST new_contracts {"new_name":"Mine","new_accountid@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }),
        after("hidden", L("…but doesn't see the contracts of others", "…але не бачить чужих контрактів"), ['runas "Roman Petrenko"', "GET new_contracts?$select=new_name"], { status: 200 }, { output: "^(?!.*Contoso 2026)" }),
        after("record", L("There is a signed contract `Contoso 2026` for 120 000", "Є підписаний контракт `Contoso 2026` на 120 000"), ["GET new_contracts?$select=new_name,new_amount,new_stage"], { output: '"new_name": "Contoso 2026",\\s*"new_amount": 120000,\\s*"new_stage": 100000001' }),
      ],
    }),
    crmPractice({
      slug: "final-escalation",
      title: L("Final project 2: Case escalation", "Фінальний проєкт 2: Ескалація звернень"),
      mode: "plugin",
      maxScore: 10,
      register: [
        "step add OneUrgentCase Create of incident preoperation",
        "step add EscalateCase Create of incident postoperation",
      ],
      demo: [`POST incidents {"title":"Server is down","prioritycode":1,"customerid_account@odata.bind":"/accounts(${recordId("account", 2)})"}`, "view tasks"],
      starter: `// prioritycode of a case: 1 High, 2 Normal, 3 Low. prioritycode of a task: 2 High.

// Pre-operation of Create: a customer may have only one active High case.
plugin("OneUrgentCase", (context, service, trace) => {

});

// Post-operation of Create: a High case gets a High task "Escalation: <title>".
plugin("EscalateCase", (context, service, trace) => {

});
`,
      solution: `const isHigh = (target) => target.GetAttributeValue("prioritycode")?.Value === 1;

plugin("OneUrgentCase", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const customer = target.GetAttributeValue("customerid");
  if (!isHigh(target) || !customer) return;

  const query = new QueryExpression("incident");
  query.ColumnSet = new ColumnSet("title");
  query.Criteria.AddCondition("customerid", ConditionOperator.Equal, customer.Id);
  query.Criteria.AddCondition("prioritycode", ConditionOperator.Equal, 1);
  query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);
  const found = service.RetrieveMultiple(query).Entities;
  if (found.length > 0) {
    throw new InvalidPluginExecutionException("This customer already has an urgent case: " + found[0]["title"]);
  }
});

plugin("EscalateCase", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  if (!isHigh(target)) return;

  const task = new Entity("task");
  task["subject"] = "Escalation: " + target["title"];
  task["prioritycode"] = new OptionSetValue(2);
  task["regardingobjectid"] = new EntityReference("incident", context.PrimaryEntityId);
  service.Create(task);
});
`,
      checks: [
        after("task", L("A High case for Fabrikam is saved, and a High task `Escalation: Server is down` regards it", "Звернення High для Fabrikam збережено, і його стосується завдання High `Escalation: Server is down`"), [`POST incidents {"title":"Server is down","prioritycode":1,"customerid_account@odata.bind":"/accounts(${recordId("account", 2)})"}`], { status: 204 }, { record: "task", where: { subject: "Escalation: Server is down", prioritycode: "High", regardingobjectid: "Server is down" }, count: 1 }),
        after("second", L("Contoso already has an active High case (`Cannot sign in`): a second one is refused, naming it", "У Contoso вже є активне звернення High (`Cannot sign in`): друге відхилено з його назвою"), [`POST incidents {"title":"Again","prioritycode":1,"customerid_account@odata.bind":"/accounts(${CONTOSO})"}`], { status: 400 }, { output: "Cannot sign in" }),
        after("normal", L("A Normal case for Contoso is fine and creates no task", "Звернення Normal для Contoso проходить і не створює завдання"), [`POST incidents {"title":"Small","prioritycode":2,"customerid_account@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }, { record: "task", count: 3 }, { code: "throw" }),
        after("none", L("So does a case without a priority", "Як і звернення без пріоритету"), [`POST incidents {"title":"Unknown","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }, { record: "task", count: 3 }, { code: "throw" }),
        after("resolved", L("Once the first case is resolved, a new High one is welcome", "Коли перше звернення вирішено, нове High приймається"), ['open incident "Cannot sign in"', 'resolve "Done"', `POST incidents {"title":"Another","prioritycode":1,"customerid_account@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }, { code: "throw" }),
      ],
    }),
    crmPractice({
      slug: "final-case-form",
      title: L("Final project 3: A smart case form", "Фінальний проєкт 3: Розумна форма звернення"),
      mode: "form",
      maxScore: 10,
      seed: `handler add incident onload Contoso.Case.onLoad
handler add incident onchange prioritycode Contoso.Case.onPriority
handler add incident onsave Contoso.Case.onSave`,
      demo: ['open incident "Invoice is wrong"', "set prioritycode High"],
      starter: `var Contoso = window.Contoso || {};
Contoso.Case = {
  onLoad: function (executionContext) {
    // the same rules as onPriority, right after the form opens
  },

  onPriority: function (executionContext) {
    const formContext = executionContext.getFormContext();

  },

  onSave: function (executionContext) {
    const formContext = executionContext.getFormContext();

  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Case = {
  onLoad: function (executionContext) {
    Contoso.Case.onPriority(executionContext);
  },

  onPriority: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const high = formContext.getAttribute("prioritycode").getValue() === 1;
    formContext.getControl("escalated").setVisible(high);
    formContext.getAttribute("followupby").setRequiredLevel(high ? "required" : "none");
    if (high) formContext.ui.setFormNotification("Urgent: answer within an hour", "WARNING", "urgent");
    else formContext.ui.clearFormNotification("urgent");
  },

  onSave: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const date = formContext.getAttribute("followupby").getValue();
    const control = formContext.getControl("followupby");
    if (date && (date.getUTCDay() === 0 || date.getUTCDay() === 6)) {
      executionContext.getEventArgs().preventDefault();
      control.setNotification("Choose a working day", "weekend");
    } else {
      control.clearNotification("weekend");
    }
  }
};
`,
      checks: [
        after("load", L("The High case `Cannot sign in` opens with an `urgent` warning and shows Is Escalated", "Звернення High `Cannot sign in` відкривається з попередженням `urgent` і показує Is Escalated"), ['open incident "Cannot sign in"'], { notification: "urgent", level: "WARNING" }, { field: "escalated", visible: true }),
        after("normal", L("The Normal case `Invoice is wrong` has no warning and hides Is Escalated", "Звернення Normal `Invoice is wrong` без попередження й ховає Is Escalated"), ['open incident "Invoice is wrong"'], { notification: null }, { field: "escalated", visible: false }, { dialog: null }),
        after("high", L("Raising it to High brings the warning and makes Follow Up By required", "Підняття до High показує попередження й робить Follow Up By обов'язковим"), ['open incident "Invoice is wrong"', "set prioritycode High"], { notification: "urgent" }, { field: "followupby", required: "required" }),
        after("low", L("Lowering it back undoes all that", "Повернення назад усе скасовує"), ['open incident "Invoice is wrong"', "set prioritycode High", "set prioritycode Low"], { notification: null }, { field: "followupby", required: "none" }, { field: "escalated", visible: false }),
        after("weekend", L("Follow Up By on Saturday, 7 March 2026, isn't saved, and the field says why", "Follow Up By у суботу, 7 березня 2026, не зберігається, і поле пояснює чому"), ['open incident "Invoice is wrong"', "set followupby 2026-03-07", "save"], { error: "cancelled" }, { field: "followupby", note: "\\w" }),
        after("monday", L("Monday, 9 March, is saved", "Понеділок, 9 березня, зберігається"), ['open incident "Invoice is wrong"', "set followupby 2026-03-09", "save"], { ok: true }, { record: "incident", where: { title: "Invoice is wrong", followupby: "2026-03-09" } }, { code: "preventDefault" }),
      ],
    }),
    crmPractice({
      slug: "final-integration",
      title: L("Final project 4: An ERP integration", "Фінальний проєкт 4: Інтеграція з ERP"),
      mode: "webapi",
      maxScore: 10,
      seed: "key add account accountnumber",
      solution: `GET accounts?$select=name,accountnumber&$filter=opportunity_parent_account/any(o:o/statecode eq 0 and o/estimatedvalue ge 45000)&$orderby=name

PATCH accounts(accountnumber='ACC-001')
{ "creditlimit": 75000 }

PATCH accounts(accountnumber='ACC-900')
{
  "name": "Wide World Importers",
  "customertypecode": 3
}

POST contacts
{
  "firstname": "Ihor",
  "lastname": "Savka",
  "parentcustomerid_account@odata.bind": "/accounts(accountnumber='ACC-900')"
}

POST tasks
{
  "subject": "ERP sync finished",
  "regardingobjectid_account_task@odata.bind": "/accounts(accountnumber='ACC-900')"
}
`,
      checks: [
        check("read", L("The first request reads, with `any`, accounts that have an open opportunity of at least 45 000", "Перший запит через `any` читає акаунти, що мають відкриту угоду від 45 000"), { code: "^\\s*GET\\s+accounts\\?[^\\n]*opportunity_parent_account/any\\(" }, { code: "45000" }),
        check("limit", L("Contoso (ACC-001) has a credit limit of 75 000", "Contoso (ACC-001) має кредитний ліміт 75 000"), { record: "account", where: { name: "Contoso", creditlimit: 75_000 } }),
        check("created", L("ACC-900 is the new customer Wide World Importers", "ACC-900 — новий клієнт Wide World Importers"), { record: "account", where: { accountnumber: "ACC-900", name: "Wide World Importers", customertypecode: "Customer" }, count: 1 }),
        check("contact", L("Its contact is Ihor Savka", "Його контакт — Ihor Savka"), { record: "contact", where: { fullname: "Ihor Savka", parentcustomerid: "Wide World Importers" } }),
        check("task", L("The task `ERP sync finished` regards it", "Завдання `ERP sync finished` стосується його"), { record: "task", where: { subject: "ERP sync finished", regardingobjectid: "Wide World Importers" } }),
        check("keys", L("Accounts are addressed by their number, never by id, and the last request succeeds", "До акаунтів звертаються за номером, а не за id, і останній запит успішний"), { code: "acc00000", not: true }, { status: 204 }),
      ],
    }),
    quiz("emulator-final-quiz", L("Final check: which tool?", "Фінальна перевірка: який інструмент?"), [
      q("validate-everywhere", L("A contract above 1 000 000 must never be saved, whoever sends it. A single simple condition. The lightest reliable tool?", "Контракт понад 1 000 000 не має зберегтися ніколи, хто б його не надіслав. Умова одна й проста. Найлегший надійний інструмент?"), [
        L("A form script", "Скрипт форми"),
        L("A business rule with Entity scope", "Бізнес-правило з областю Entity"),
        L("A Power Automate flow", "Потік Power Automate"),
      ], "b"),
      q("other-records", L("*A customer may have only one active High case.* Why isn't a business rule enough?", "*Клієнт може мати лише одне активне звернення High.* Чому бізнес-правила замало?"), [
        L("A business rule sees one record", "Бізнес-правило бачить один запис"),
        L("Business rules don't work with choices", "Бізнес-правила не працюють із виборами"),
        L("Business rules run after the save", "Бізнес-правила виконуються після збереження"),
      ], "a", L("A business rule sees one record: it can't query other cases", "Бізнес-правило бачить один запис: воно не може шукати інші звернення")),
      q("async-task", L("A new account gets a welcome email that takes ten seconds to send. Which step?", "Новому акаунту надсилають вітальний лист, це триває десять секунд. Який крок?"), [
        L("PreOperation, synchronous", "PreOperation, синхронно"),
        L("PreValidation, synchronous", "PreValidation, синхронно"),
        L("PostOperation, asynchronous", "PostOperation, асинхронно"),
      ], "c"),
      q("instant-ui", L("Is Escalated must disappear the moment the user changes the priority. Which tool?", "Is Escalated має зникати щойно користувач змінить пріоритет. Який інструмент?"), [
        L("A plug-in on Update", "Плагін на Update"),
        L("A business rule", "Бізнес-правило"),
        L("A workflow", "Робочий процес (workflow)"),
      ], "b", L("A business rule or a form script", "Бізнес-правило або скрипт форми")),
      q("sync-ids", L("An ERP knows accounts by number, not by Dataverse id. What should the integration use?", "ERP знає акаунти за номером, а не за id Dataverse. Що має використати інтеграція?"), [
        L("An alternate key and upsert", "Альтернативний ключ та upsert"),
        L("A query for the id before every update", "Запит id перед кожним оновленням"),
        L("The account's name", "Назву акаунта"),
      ], "a"),
      q("least", L("A salesperson needs to see one account of another unit for a week. What is the smallest change?", "Продавцю на тиждень потрібен один акаунт іншого підрозділу. Яка найменша зміна?"), [
        L("Raise Read of the role to Organization", "Підняти Read ролі до Organization"),
        L("Move the user to the other business unit", "Перевести користувача в інший підрозділ"),
        L("Share that account with the user for reading", "Поділитися цим акаунтом із користувачем на читання"),
      ], "c"),
      q("emulator-csharp", L("What changes when you take a plug-in from the emulator to a real environment?", "Що зміниться, коли ви перенесете плагін з емулятора у справжнє середовище?"), [
        L("It's written in C# and compiled into a signed assembly or a package", "Його пишуть на C# і компілюють у підписану збірку або пакет"),
        L("It's registered with the Plug-in Registration Tool instead of a command", "Його реєструють через Plug-in Registration Tool, а не командою"),
        L("Stages, Target and images work differently", "Стадії, Target і образи працюють інакше"),
      ], ["a", "b"]),
      q("debug-first", L("A user reports: *saving an account fails with a strange error*. You know nothing else. Where do you look first?", "Користувач каже: *збереження акаунта падає з дивною помилкою*. Більше нічого не відомо. Куди глянути спершу?"), [
        L("Reinstall the solution", "Перевстановити рішення"),
        L("The plug-in trace log", "Журнал трасування плагінів"),
        L("The browser cache", "У кеш браузера"),
      ], "b", L("The plug-in trace log and the steps registered on that message", "У журнал трасування плагінів і на кроки, зареєстровані на це повідомлення")),
    ]),
  ],
};
