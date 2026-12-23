import type { ModuleDef } from "../types";
import { after, check, crmPractice, fetchPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);
const FABRIKAM = recordId("account", 2);

/** CRM emulator: the live tasks of a Dynamics developer interview, from Junior to Senior. */
export const emulatorInterviewModule: ModuleDef = {
  slug: "crm-emulator-interview",
  title: L("CRM emulator: the live interview", "Емулятор CRM: жива співбесіда"),
  slides: [
    lecture("live-tips", L("The live task: how to behave", "Живе завдання: як поводитися")),
    fetchPractice({
      slug: "live-junior-query",
      title: L("Junior live task: A query", "Junior, живе завдання: Запит"),
      rows: L("The full names and companies of active contacts of active accounts who have no mobile phone, by full name", "Повні імена та компанії активних контактів активних акаунтів, що не мають мобільного, за іменем"),
      ordered: true,
      solution: `<fetch>
  <entity name="contact">
    <attribute name="fullname" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition attribute="mobilephone" operator="null" />
    </filter>
    <link-entity name="account" from="accountid" to="parentcustomerid" alias="a">
      <attribute name="name" />
      <filter>
        <condition attribute="statecode" operator="eq" value="0" />
      </filter>
    </link-entity>
    <order attribute="fullname" />
  </entity>
</fetch>
`,
    }),
    crmPractice({
      slug: "live-junior-form",
      title: L("Junior live task: A form script", "Junior, живе завдання: Скрипт форми"),
      mode: "form",
      seed: `handler add lead onload Contoso.Lead.onRating
handler add lead onchange leadqualitycode Contoso.Lead.onRating`,
      demo: ['open lead "Bohdan Lytvyn"'],
      starter: `var Contoso = window.Contoso || {};
Contoso.Lead = {
  onRating: function (executionContext) {

  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Lead = {
  onRating: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const hot = formContext.getAttribute("leadqualitycode").getValue() === 1;
    formContext.getAttribute("telephone1").setRequiredLevel(hot ? "required" : "none");
    if (hot) formContext.ui.setFormNotification("Hot lead: call today", "INFO", "hot");
    else formContext.ui.clearFormNotification("hot");
  }
};
`,
      checks: [
        after("hot", L("The Hot lead Bohdan Lytvyn opens with `Hot lead: call today`, and the phone is required", "Гарячий лід Bohdan Lytvyn відкривається з `Hot lead: call today`, а телефон обов'язковий"), ['open lead "Bohdan Lytvyn"'], { notification: "^Hot lead: call today$" }, { field: "telephone1", required: "required" }),
        after("warm", L("The Warm lead Anna Marchenko has neither", "Теплий лід Anna Marchenko не має ні того, ні того"), ['open lead "Anna Marchenko"'], { notification: null }, { field: "telephone1", required: "none" }, { dialog: null }, { code: "getFormContext" }),
        after("change", L("Changing the rating updates both at once", "Зміна рейтингу одразу оновлює обидва"), ['open lead "Bohdan Lytvyn"', "set leadqualitycode Cold"], { notification: null }, { field: "telephone1", required: "none" }, { code: "getFormContext" }),
      ],
    }),
    crmPractice({
      slug: "live-junior-api",
      title: L("Junior live task: Web API", "Junior, живе завдання: Web API"),
      mode: "webapi",
      solution: `POST tasks
{
  "subject": "Prepare the demo",
  "scheduledend": "2026-03-20",
  "prioritycode": 2,
  "regardingobjectid_opportunity_task@odata.bind": "/opportunities(${recordId("opportunity", 1)})"
}

PATCH opportunities(${recordId("opportunity", 1)})
{ "closeprobability": 80 }
`,
      checks: [
        check("task", L("A High task `Prepare the demo`, due on 20 March 2026", "Завдання High `Prepare the demo` до 20 березня 2026"), { record: "task", where: { subject: "Prepare the demo", scheduledend: "2026-03-20", prioritycode: "High" }, count: 1 }),
        check("regarding", L("It regards `Contoso: 200 licences`", "Воно стосується `Contoso: 200 licences`"), { record: "task", where: { subject: "Prepare the demo", regardingobjectid: "Contoso: 200 licences" } }),
        check("chance", L("That deal now has a probability of 80", "Ця угода тепер має ймовірність 80"), { record: "opportunity", where: { name: "Contoso: 200 licences", closeprobability: 80 } }),
      ],
    }),
    crmPractice({
      slug: "live-middle-plugin",
      title: L("Middle live task: A plug-in", "Middle, живе завдання: Плагін"),
      mode: "plugin",
      register: ["step add ReadyToWin Win of opportunity preoperation"],
      demo: ['open opportunity "Litware: pilot"', "win"],
      starter: `plugin("ReadyToWin", (context, service, trace) => {

});
`,
      solution: `plugin("ReadyToWin", (context, service, trace) => {
  const deal = service.Retrieve("opportunity", context.PrimaryEntityId, new ColumnSet("parentcontactid", "estimatedvalue"));
  const missing = [];
  if (!deal.GetAttributeValue("parentcontactid")) missing.push("a contact");
  const value = deal.GetAttributeValue("estimatedvalue");
  if (!value || value.Value <= 0) missing.push("a value");
  if (missing.length) throw new InvalidPluginExecutionException("Before you win, add " + missing.join(" and ") + ".");
});
`,
      checks: [
        after("contact", L("`Litware: pilot`, which has no contact, can't be won: the message says `contact`", "`Litware: pilot` без контакту не можна виграти: повідомлення каже `contact`"), ['open opportunity "Litware: pilot"', "win"], { error: "contact" }),
        after("open", L("…and stays open", "…і вона лишається відкритою"), ['open opportunity "Litware: pilot"', "win"], { record: "opportunity", where: { name: "Litware: pilot", statecode: "Open" } }, { error: "contact" }),
        after("value", L("Nor can a deal without a value: the message says `value`", "Угоду без суми теж: повідомлення каже `value`"), [`PATCH opportunities(${recordId("opportunity", 1)}) {"estimatedvalue":null}`, 'open opportunity "Contoso: 200 licences"', "win"], { error: "value" }),
        after("fine", L("`Contoso: 200 licences` has both and can be won", "`Contoso: 200 licences` має все, і її можна виграти"), ['open opportunity "Contoso: 200 licences"', "win"], { ok: true }, { code: "throw" }),
        after("lose", L("Any deal can still be lost", "Програти можна будь-яку"), ['open opportunity "Litware: pilot"', "lose"], { ok: true }, { code: "throw" }),
      ],
    }),
    crmPractice({
      slug: "live-middle-data",
      title: L("Middle live task: A takeover", "Middle, живе завдання: Поглинання"),
      mode: "webapi",
      solution: `PATCH contacts(${recordId("contact", 4)})
{ "parentcustomerid_account@odata.bind": "/accounts(${CONTOSO})" }

PATCH contacts(${recordId("contact", 5)})
{ "parentcustomerid_account@odata.bind": "/accounts(${CONTOSO})" }

PATCH opportunities(${recordId("opportunity", 2)})
{ "parentaccountid@odata.bind": "/accounts(${CONTOSO})" }

PATCH accounts(${FABRIKAM})
{ "parentaccountid@odata.bind": "/accounts(${CONTOSO})", "statecode": 1 }
`,
      checks: [
        check("people", L("Maksym Kravets and Sofia Tkachenko work at Contoso", "Maksym Kravets і Sofia Tkachenko працюють у Contoso"), { record: "contact", where: { fullname: "Maksym Kravets", parentcustomerid: "Contoso" } }, { record: "contact", where: { fullname: "Sofia Tkachenko", parentcustomerid: "Contoso" } }),
        check("deal", L("The deal `Fabrikam: warehouse rollout` belongs to Contoso", "Угода `Fabrikam: warehouse rollout` належить Contoso"), { record: "opportunity", where: { name: "Fabrikam: warehouse rollout", parentaccountid: "Contoso" } }),
        check("parent", L("Contoso is the Parent Account of Fabrikam, which is inactive", "Contoso — Parent Account для Fabrikam, яка неактивна"), { record: "account", where: { name: "Fabrikam", parentaccountid: "Contoso", statecode: "Inactive" } }),
      ],
    }),
    crmPractice({
      slug: "live-middle-security",
      title: L("Middle live task: Access", "Middle, живе завдання: Доступ"),
      mode: "app",
      solution: `role add "Case Reader"
role set "Case Reader" incident read org
role set "Case Reader" task create,read,write,append,appendto user
role assign "Case Reader" "Roman Petrenko"
role assign "Case Reader" "Kateryna Moroz"`,
      checks: [
        after("roman", L("Roman can read the case `Cannot sign in`", "Roman може прочитати звернення `Cannot sign in`"), ['runas "Roman Petrenko"', 'open incident "Cannot sign in"'], { ok: true }),
        after("kateryna", L("So can Kateryna", "Kateryna теж"), ['runas "Kateryna Moroz"', 'open incident "Invoice is wrong"'], { ok: true }),
        after("readonly", L("Neither can change a case", "Жоден не може змінити звернення"), ['runas "Roman Petrenko"', 'open incident "Cannot sign in"', `PATCH incidents(${recordId("incident", 1)}) {"title":"x"}`], { status: 403 }),
        after("other", L("Accounts of the other city stay invisible", "Акаунти іншого міста лишаються невидимими"), ['runas "Roman Petrenko"', 'open incident "Cannot sign in"', 'open account "Fabrikam"'], { error: "ReadAccess" }),
        check("role", L("The role Salesperson hasn't been touched", "Роль Salesperson не змінено"), { code: 'role set "?Salesperson', not: true }, { code: "role" }),
      ],
    }),
    lecture("live-design", L("Senior tasks: think aloud", "Завдання для Senior: думайте вголос")),
    crmPractice({
      slug: "live-senior-counter",
      title: L("Senior live task: A counter that is always right", "Senior, живе завдання: Лічильник, що завжди правильний"),
      mode: "plugin",
      maxScore: 8,
      seed: 'column add account new_opencases int "Open Cases"',
      register: [
        "step add OpenCases Create of incident postoperation",
        "step add OpenCases Close of incident postoperation preimage customerid",
        "step add OpenCases Delete of incident postoperation preimage customerid",
      ],
      demo: [`POST incidents {"title":"New one","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`, 'open account "Contoso"'],
      starter: `// Keeps account.new_opencases equal to the number of active cases.
// One plug-in, three steps: Create, Close and Delete of a case. Close and Delete have a pre-image with customerid.
// The customer of a case may be an account or a contact.
plugin("OpenCases", (context, service, trace) => {

});
`,
      solution: `function customerOf(context) {
  if (context.PreEntityImages.Contains("image")) return context.PreEntityImages["image"].GetAttributeValue("customerid");
  return context.InputParameters["Target"].GetAttributeValue("customerid");
}

plugin("OpenCases", (context, service, trace) => {
  const customer = customerOf(context);
  if (!customer || customer.LogicalName !== "account") return;

  const query = new QueryExpression("incident");
  query.ColumnSet = new ColumnSet("incidentid");
  query.Criteria.AddCondition("customerid", ConditionOperator.Equal, customer.Id);
  query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);

  const account = new Entity("account", customer.Id);
  account["new_opencases"] = service.RetrieveMultiple(query).Entities.length;
  service.Update(account);
});
`,
      checks: [
        after("create", L("A new case makes Contoso's count 2", "Нове звернення робить лічильник Contoso рівним 2"), [`POST incidents {"title":"New one","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }, { record: "account", where: { name: "Contoso", new_opencases: 2 } }),
        after("close", L("Resolving `Cannot sign in` makes it 0", "Вирішення `Cannot sign in` робить його 0"), ['open incident "Cannot sign in"', 'resolve "Done"'], { ok: true }, { record: "account", where: { name: "Contoso", new_opencases: 0 } }),
        after("delete", L("So does deleting it", "Як і його видалення"), ['open incident "Cannot sign in"', "delete"], { ok: true }, { record: "account", where: { name: "Contoso", new_opencases: 0 } }),
        after("contact", L("A case of a contact is no problem", "Звернення контакту — не проблема"), ['open incident "How to export data"', 'resolve "Sent the manual"'], { ok: true }, { code: "new_opencases" }),
        after("fabrikam", L("Other accounts count separately", "Інші акаунти рахуються окремо"), [`POST incidents {"title":"Another","customerid_account@odata.bind":"/accounts(${FABRIKAM})"}`], { record: "account", where: { name: "Fabrikam", new_opencases: 2 } }, { record: "account", where: { name: "Contoso", new_opencases: null } }),
      ],
    }),
    crmPractice({
      slug: "live-senior-discount",
      title: L("Senior live task: Discounts", "Senior, живе завдання: Знижки"),
      mode: "app",
      maxScore: 8,
      solution: `column add opportunity new_discount int "Discount, %"
rule add opportunity "Discount ceiling" scope table when new_discount gt 30 then error new_discount "At most 30%"
rule add opportunity "Explain a discount" when new_discount gt 10 then require description
secure opportunity.new_discount
allow "Viktor Hrytsenko" opportunity.new_discount read,update
allow "Roman Petrenko" opportunity.new_discount read
allow "Kateryna Moroz" opportunity.new_discount read`,
      checks: [
        check("column", L("`opportunity` has a whole number `new_discount`", "`opportunity` має ціле число `new_discount`"), { column: "opportunity.new_discount", type: "int" }),
        after("ceiling", L("40 is refused even through the Web API", "40 відхиляється навіть через Web API"), [`PATCH opportunities(${recordId("opportunity", 1)}) {"new_discount":40}`], { status: 400 }, { column: "opportunity.new_discount" }),
        after("explain", L("From 11 on the form requires a description; 10 needs none", "Від 11 форма вимагає опис; для 10 не треба"), ['open opportunity "Contoso: 200 licences"', "set new_discount 11"], { field: "description", required: "required" }),
        after("manager", L("Viktor can give 20", "Viktor може дати 20"), ['runas "Viktor Hrytsenko"', `PATCH opportunities(${recordId("opportunity", 1)}) {"new_discount":20}`], { status: 204 }),
        after("seller", L("Roman can't change it…", "Roman не може її змінити…"), ['runas "Roman Petrenko"', `PATCH opportunities(${recordId("opportunity", 1)}) {"new_discount":5}`], { status: 403 }),
        after("reads", L("…but he sees it", "…але бачить"), [`PATCH opportunities(${recordId("opportunity", 1)}) {"new_discount":15}`, 'runas "Roman Petrenko"', `GET opportunities(${recordId("opportunity", 1)})?$select=new_discount`], { output: '"new_discount": 15' }),
        after("yulia", L("He can still change everything else of his own deals", "Решту власних угод він змінювати може"), ['runas "Roman Petrenko"', `PATCH opportunities(${recordId("opportunity", 1)}) {"closeprobability":75}`], { status: 204 }, { code: "secure" }),
      ],
    }),
    quiz("live-junior-quiz", L("Lightning round: Junior", "Бліцраунд: Junior"), [
      q("table-row", L("What was a *table* called in older versions of Dynamics?", "Як у старіших версіях Dynamics називали *таблицю* (table)?"), [L("Attribute", "Attribute"), L("Entity", "Entity"), L("Form", "Form")], "b"),
      q("lookup-type", L("What does a lookup column store?", "Що зберігає стовпець-lookup?"), [L("The name of another record", "Назву іншого запису"), L("A reference to another record", "Посилання на інший запис"), L("A copy of another record", "Копію іншого запису")], "b", L("A reference (table and id) to another record", "Посилання (таблиця та id) на інший запис")),
      q("view", L("What is a view?", "Що таке подання (view)?"), [L("A saved query", "Збережений запит"), L("A copy of the data", "Копія даних"), L("A read-only form", "Форма лише для читання")], "a", L("A saved query with columns, shown as a list", "Збережений запит зі стовпцями, показаний списком")),
      q("br-or-js", L("Make a field required depending on another one, without code. What do you use?", "Зробити поле обов'язковим залежно від іншого, без коду. Що використати?"), [L("A plug-in", "Плагін"), L("A business rule", "Бізнес-правило"), L("A report", "Звіт")], "b"),
      q("odata-verb", L("Which HTTP method changes some columns of a record?", "Який метод HTTP змінює окремі стовпці запису?"), [L("GET", "GET"), L("POST", "POST"), L("PATCH", "PATCH")], "c"),
      q("owner", L("Who sees a record of a user-owned table, if roles give only User depth?", "Хто бачить запис таблиці з власником, якщо ролі дають лише глибину User?"), [L("Its owner and shared users", "Власник і ті, з ким поділилися"), L("Everybody", "Усі"), L("Only administrators", "Лише адміністратори")], "a", L("Its owner, the owner's team, and those it's shared with", "Власник, команда-власник і ті, з ким ним поділилися")),
      q("statecode0", L("What does `statecode = 0` mean for an account?", "Що означає `statecode = 0` для акаунта?"), [L("Deleted", "Видалений"), L("Inactive", "Неактивний"), L("Active", "Активний")], "c"),
      q("formcontext", L("How does a form script get the form?", "Як скрипт форми отримує форму?"), [L("From the execution context", "З контексту виконання"), L("`document.forms[0]`", "`document.forms[0]`"), L("`Xrm.getForm()`", "`Xrm.getForm()`")], "a", L("`executionContext.getFormContext()`", "`executionContext.getFormContext()`")),
    ]),
    quiz("live-senior-quiz", L("Lightning round: Middle and Senior", "Бліцраунд: Middle і Senior"), [
      q("sync-async", L("A plug-in calls an external service that sometimes takes 30 seconds. What do you choose?", "Плагін викликає зовнішній сервіс, що іноді відповідає 30 секунд. Що обрати?"), [
        L("A synchronous step, so that the user sees the result", "Синхронний крок, щоб користувач бачив результат"),
        L("An asynchronous step or a message queue", "Асинхронний крок або чергу повідомлень"),
        L("A form script", "Скрипт форми"),
      ], "b"),
      q("transaction", L("In which stages may a thrown exception undo the user's change?", "У яких стадіях кинутий виняток може скасувати зміну користувача?"), [
        L("PreValidation", "PreValidation"),
        L("PreOperation", "PreOperation"),
        L("PostOperation, synchronous", "PostOperation, синхронно"),
        L("PostOperation, asynchronous", "PostOperation, асинхронно"),
      ], ["a", "b", "c"]),
      q("depth-check", L("Why is `if (context.Depth > 1) return;` a poor general habit?", "Чому `if (context.Depth > 1) return;` — погана загальна звичка?"), [
        L("It ignores legitimate changes", "Ігнорує законні зміни"),
        L("Depth is always 1", "Depth завжди 1"),
        L("It's slow", "Це повільно"),
      ], "a", L("The plug-in also keeps quiet when another plug-in changes the record legitimately", "Плагін мовчить і тоді, коли запис законно змінює інший плагін")),
      q("recalc", L("A counter on the parent: add one, or recalculate? Why?", "Лічильник на батьківському записі: додавати одиницю чи перераховувати? Чому?"), [
        L("Add one: it's faster and always right", "Додавати: швидше й завжди правильно"),
        L("Recalculate", "Перераховувати"),
        L("It makes no difference", "Різниці немає"),
      ], "b", L("Recalculate: it heals itself after imports, deletes and missed events", "Перераховувати: він сам виправляється після імпорту, видалень і пропущених подій")),
      q("stateless", L("Why must a C# plug-in class not keep data in its fields?", "Чому клас плагіна на C# не має тримати дані у своїх полях?"), [
        L("Fields aren't allowed in C#", "У C# немає полів"),
        L("Many executions share it", "Він спільний для запусків"),
        L("It would be too slow", "Це було б повільно"),
      ], "b", L("One instance is cached and shared by many executions", "Один екземпляр кешується і спільний для багатьох виконань")),
      q("managed", L("What do you deploy to production?", "Що розгортають у продакшн?"), [
        L("A managed solution", "Кероване рішення (managed)"),
        L("An unmanaged solution", "Некероване рішення (unmanaged)"),
        L("Changes made by hand", "Зміни, зроблені вручну"),
      ], "a"),
      q("limits", L("An integration gets 429 Too Many Requests. What must it do?", "Інтеграція отримує 429 Too Many Requests. Що вона має зробити?"), [
        L("Repeat at once", "Одразу повторити"),
        L("Wait, then retry", "Зачекати й повторити"),
        L("Log in as another user", "Увійти іншим користувачем"),
      ], "b", L("Wait as long as the Retry-After header says", "Чекати стільки, скільки каже заголовок Retry-After")),
      q("column-vs-form", L("The salary must be visible to HR only. The right tool?", "Зарплату має бачити лише HR. Правильний інструмент?"), [
        L("Leave it off the form", "Прибрати з форми"),
        L("A script that hides it", "Скрипт, що її ховає"),
        L("Column security", "Безпека стовпців"),
      ], "c"),
      q("elastic-unique", L("How do you guarantee that two integrations don't create the same customer twice?", "Як гарантувати, що дві інтеграції не створять клієнта двічі?"), [
        L("Query before every create", "Запит перед кожним створенням"),
        L("An alternate key, and upsert by it", "Альтернативний ключ та upsert за ним"),
        L("Run them at different hours", "Запускати в різний час"),
      ], "b"),
    ]),
  ],
};
