import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);
const DEAL = recordId("opportunity", 1);

/** Two ready plug-ins for the registration practices. */
const READY = `plugin("CreditLimit", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const limit = target.GetAttributeValue("creditlimit");
  trace.Trace("CreditLimit ran");
  if (limit && limit.Value > 100000) {
    throw new InvalidPluginExecutionException("The credit limit can't be above 100 000.");
  }
});

plugin("FollowUpTask", (context, service, trace) => {
  const task = new Entity("task");
  task["subject"] = "Call the new customer";
  task["regardingobjectid"] = new EntityReference("account", context.PrimaryEntityId);
  service.Create(task);
});
`;

/** CRM emulator lab: plug-ins that run. */
export const emulatorPluginsModule: ModuleDef = {
  slug: "crm-emulator-plugins",
  title: L("CRM emulator: plug-ins that run", "Емулятор CRM: плагіни наживо"),
  slides: [
    lecture("lab-plugins-js", L("Writing plug-ins in the emulator", "Пишемо плагіни в емуляторі")),
    crmPractice({
      slug: "lab-plugin-hello",
      title: L("Practice: Hello from a plug-in", "Практика: Привіт від плагіна"),
      mode: "plugin",
      register: ["step add HelloTrace Create of account postoperation"],
      demo: ['POST accounts {"name":"Wide World Importers"}', "traces"],
      starter: `plugin("HelloTrace", (context, service, trace) => {
  const target = context.InputParameters["Target"];

});
`,
      solution: `plugin("HelloTrace", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  trace.Trace("Hello from {0}", target["name"]);
});
`,
      checks: [
        after("hello", L("Creating the account Wide World Importers leaves the trace `Hello from Wide World Importers`", "Створення акаунта Wide World Importers лишає трасу `Hello from Wide World Importers`"), ['POST accounts {"name":"Wide World Importers"}'], { status: 204 }, { trace: "Hello from Wide World Importers" }),
        after("any", L("It says the name of any other account as well", "І називає будь-який інший акаунт"), ['POST accounts {"name":"Coho Winery"}'], { trace: "Hello from Coho Winery" }),
      ],
    }),
    crmPractice({
      slug: "lab-plugin-validate",
      title: L("Practice: Refuse a huge credit limit", "Практика: Відхиліть завеликий кредитний ліміт"),
      mode: "plugin",
      register: ["step add CheckCredit Create of account preoperation", "step add CheckCredit Update of account preoperation"],
      demo: ['open account "Contoso"', "set creditlimit 250000", "save"],
      starter: `plugin("CheckCredit", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  // The limit must not be above 100 000.

});
`,
      solution: `plugin("CheckCredit", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  if (!target.Contains("creditlimit")) return;
  const limit = target.GetAttributeValue("creditlimit");
  if (limit && limit.Value > 100000) {
    throw new InvalidPluginExecutionException("The credit limit can't be above 100 000.");
  }
});
`,
      checks: [
        after("refuse", L("A limit of 250 000 is refused with a message that mentions the credit limit", "Ліміт 250 000 відхилено з повідомленням про кредитний ліміт (`credit limit`)"), [`PATCH accounts(${CONTOSO}) {"creditlimit":250000}`], { status: 400 }, { output: "0x80040265" }, { output: "credit limit" }),
        after("create", L("…for a new account too", "…і для нового акаунта"), ['POST accounts {"name":"Rich","creditlimit":100001}'], { status: 400 }, { output: "credit limit" }),
        after("fine", L("100 000 is fine, and so are updates without the limit", "100 000 можна, як і зміни без ліміту"), [`PATCH accounts(${CONTOSO}) {"telephone1":"1"}`, `PATCH accounts(${CONTOSO}) {"creditlimit":100000}`], { status: 204 }, { code: "throw" }),
        after("clear", L("Clearing the limit is fine", "Очистити ліміт можна"), [`PATCH accounts(${CONTOSO}) {"creditlimit":null}`], { status: 204 }, { code: "throw" }),
      ],
    }),
    crmPractice({
      slug: "lab-plugin-default",
      title: L("Practice: A default value", "Практика: Значення за замовчуванням"),
      mode: "plugin",
      register: ["step add PreferEmail Create of contact preoperation"],
      demo: ['POST contacts {"lastname":"Novak"}', 'open contact "Novak"'],
      starter: `plugin("PreferEmail", (context, service, trace) => {
  // preferredcontactmethodcode: 1 Any, 2 Email, 3 Phone

});
`,
      solution: `plugin("PreferEmail", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  if (!target.Contains("preferredcontactmethodcode")) {
    target["preferredcontactmethodcode"] = new OptionSetValue(2);
  }
});
`,
      checks: [
        after("default", L("A new contact without a preferred method gets Email", "Новий контакт без способу зв'язку отримує Email"), ['POST contacts {"lastname":"Novak"}'], { record: "contact", where: { lastname: "Novak", preferredcontactmethodcode: "Email" } }),
        after("keep", L("A contact that comes with Phone keeps it, and the default still works", "Контакт, що приходить із Phone, його зберігає, а типове значення діє"), ['POST contacts {"lastname":"Kim","preferredcontactmethodcode":3}', 'POST contacts {"lastname":"Lee"}'], { record: "contact", where: { lastname: "Kim", preferredcontactmethodcode: "Phone" } }, { record: "contact", where: { lastname: "Lee", preferredcontactmethodcode: "Email" } }),
        check("cheap", L("The plug-in changes the Target: no extra Update", "Плагін змінює Target: жодного зайвого Update"), { code: "service\\s*\\.\\s*Update", not: true }, { code: "OptionSetValue" }),
      ],
    }),
    crmPractice({
      slug: "lab-plugin-task",
      title: L("Practice: A welcome task", "Практика: Вітальне завдання"),
      mode: "plugin",
      register: ["step add WelcomeTask Create of account postoperation"],
      demo: ['POST accounts {"name":"Wide World Importers"}', "view tasks"],
      starter: `plugin("WelcomeTask", (context, service, trace) => {

});
`,
      solution: `plugin("WelcomeTask", (context, service, trace) => {
  const account = context.InputParameters["Target"];
  const task = new Entity("task");
  task["subject"] = "Welcome " + account["name"];
  task["prioritycode"] = new OptionSetValue(2);
  task["regardingobjectid"] = new EntityReference("account", context.PrimaryEntityId);
  service.Create(task);
});
`,
      checks: [
        after("task", L("A new account Coho Winery gets a task `Welcome Coho Winery`", "Новий акаунт Coho Winery отримує завдання `Welcome Coho Winery`"), ['POST accounts {"name":"Coho Winery"}'], { status: 204 }, { record: "task", where: { subject: "Welcome Coho Winery" }, count: 1 }),
        after("regarding", L("The task regards that account", "Завдання стосується цього акаунта"), ['POST accounts {"name":"Coho Winery"}'], { record: "task", where: { subject: "Welcome Coho Winery", regardingobjectid: "Coho Winery" } }),
        after("priority", L("Its priority is High", "Його пріоритет — High"), ['POST accounts {"name":"Coho Winery"}'], { record: "task", where: { subject: "Welcome Coho Winery", prioritycode: "High" } }),
      ],
    }),
    lecture("lab-plugin-steps", L("Steps, stages and images in the emulator", "Кроки, стадії та образи в емуляторі")),
    crmPractice({
      slug: "lab-register-step",
      title: L("Practice: Register two steps", "Практика: Зареєструйте два кроки"),
      mode: "app",
      plugins: READY,
      solution: `step add CreditLimit Update of account preoperation filter creditlimit
step add FollowUpTask Create of account postoperation async`,
      checks: [
        check("credit", L("CreditLimit runs before an account is updated, only when the credit limit is sent", "CreditLimit виконується перед оновленням акаунта, лише коли надсилають кредитний ліміт"), { step: { plugin: "CreditLimit", message: "Update", table: "account", stage: 20, mode: "sync", filter: ["creditlimit"] } }),
        check("task", L("FollowUpTask runs in the background after an account is created", "FollowUpTask виконується у фоні після створення акаунта"), { step: { plugin: "FollowUpTask", message: "Create", table: "account", stage: 40, mode: "async" } }),
        after("works", L("Together: a new account gets a task, and 250 000 is refused", "Разом: новий акаунт отримує завдання, а 250 000 відхиляється"), ['POST accounts {"name":"Coho Winery"}', `PATCH accounts(${CONTOSO}) {"creditlimit":250000}`], { status: 400 }, { record: "task", where: { regardingobjectid: "Coho Winery" }, count: 1 }),
      ],
    }),
    crmPractice({
      slug: "lab-register-fix",
      title: L("Practice: Repair a registration", "Практика: Полагодьте реєстрацію"),
      mode: "app",
      plugins: READY,
      seed: `step add FollowUpTask Create of account preoperation
step add CreditLimit Update of account postoperation`,
      solution: `step remove FollowUpTask
step add FollowUpTask Create of account postoperation
step remove CreditLimit
step add CreditLimit Update of account preoperation filter creditlimit`,
      checks: [
        after("create", L("A new account can be saved and gets its task", "Новий акаунт зберігається й отримує завдання"), ['POST accounts {"name":"Coho Winery"}'], { status: 204 }, { record: "task", where: { regardingobjectid: "Coho Winery" }, count: 1 }),
        after("filter", L("CreditLimit doesn't run when only the phone changes", "CreditLimit не виконується, коли змінюється лише телефон"), [`PATCH accounts(${CONTOSO}) {"telephone1":"1"}`], { status: 204 }, { trace: "CreditLimit ran", not: true }),
        after("refuse", L("It still refuses 250 000, and before anything is written to the database", "Воно все ще відхиляє 250 000, ще до запису в базу"), [`PATCH accounts(${CONTOSO}) {"creditlimit":250000}`], { status: 400 }, { trace: "CreditLimit.*Pre(Validation|Operation)" }),
      ],
    }),
    crmPractice({
      slug: "lab-plugin-preimage",
      title: L("Practice: Compare with the old value", "Практика: Порівняйте зі старим значенням"),
      mode: "plugin",
      register: ["step add GuardDeal Update of opportunity preoperation filter estimatedvalue preimage estimatedvalue"],
      demo: ['open opportunity "Contoso: 200 licences"', "set estimatedvalue 50000", "save"],
      starter: `plugin("GuardDeal", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  // The pre-image is registered with the alias "image": context.PreEntityImages["image"]

});
`,
      solution: `plugin("GuardDeal", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const before = context.PreEntityImages["image"].GetAttributeValue("estimatedvalue");
  const after = target.GetAttributeValue("estimatedvalue");
  if (before && after && after.Value < before.Value / 2) {
    throw new InvalidPluginExecutionException("A discount above 50% needs approval.");
  }
});
`,
      checks: [
        after("refuse", L("Cutting 120 000 down to 50 000 is refused: `approval` is needed", "Зменшення зі 120 000 до 50 000 відхилено: потрібне погодження (`approval`)"), [`PATCH opportunities(${DEAL}) {"estimatedvalue":50000}`], { status: 400 }, { output: "approval" }),
        after("half", L("Exactly half, 60 000, is allowed", "Рівно половина, 60 000, дозволена"), [`PATCH opportunities(${DEAL}) {"estimatedvalue":60000}`], { status: 204 }, { code: "throw" }),
        after("up", L("Raising the value is allowed", "Збільшувати суму можна"), [`PATCH opportunities(${DEAL}) {"estimatedvalue":500000}`], { status: 204 }, { code: "throw" }),
        check("image", L("The old value comes from the pre-image, not from an extra query", "Старе значення — з pre-image, а не з додаткового запиту"), { code: "PreEntityImages" }, { code: "Retrieve", not: true }),
      ],
    }),
    crmPractice({
      slug: "lab-plugin-rollup",
      title: L("Practice: Keep a total up to date", "Практика: Підтримуйте підсумок"),
      mode: "plugin",
      seed: 'column add account new_pipeline money "Pipeline"',
      register: ["step add Pipeline Create of opportunity postoperation"],
      demo: [`POST opportunities {"name":"Litware: more seats","estimatedvalue":5000,"parentaccountid@odata.bind":"/accounts(${recordId("account", 5)})"}`, 'open account "Litware"'],
      starter: `plugin("Pipeline", (context, service, trace) => {
  const opportunity = context.InputParameters["Target"];
  const account = opportunity.GetAttributeValue("parentaccountid");   // EntityReference or null

  // 1. Read the open opportunities of the account:
  //    const query = new QueryExpression("opportunity");
  //    query.ColumnSet = new ColumnSet("estimatedvalue");
  //    query.Criteria.AddCondition("parentaccountid", ConditionOperator.Equal, account.Id);
  //    service.RetrieveMultiple(query).Entities
  // 2. Add up their estimated values.
  // 3. Update the account's new_pipeline (Money).
});
`,
      solution: `plugin("Pipeline", (context, service, trace) => {
  const opportunity = context.InputParameters["Target"];
  const account = opportunity.GetAttributeValue("parentaccountid");
  if (!account) return;

  const query = new QueryExpression("opportunity");
  query.ColumnSet = new ColumnSet("estimatedvalue");
  query.Criteria.AddCondition("parentaccountid", ConditionOperator.Equal, account.Id);
  query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0);

  let total = 0;
  for (const row of service.RetrieveMultiple(query).Entities) {
    const value = row.GetAttributeValue("estimatedvalue");
    if (value) total += value.Value;
  }

  const update = new Entity("account", account.Id);
  update["new_pipeline"] = new Money(total);
  service.Update(update);
});
`,
      checks: [
        after("total", L("A new 5 000 opportunity of Litware makes its Pipeline 20 000", "Нова угода Litware на 5 000 робить її Pipeline рівним 20 000"), [`POST opportunities {"name":"More seats","estimatedvalue":5000,"parentaccountid@odata.bind":"/accounts(${recordId("account", 5)})"}`], { status: 204 }, { record: "account", where: { name: "Litware", new_pipeline: 20_000 } }),
        after("open", L("Closed opportunities don't count: 1 000 more makes Contoso's Pipeline 121 000", "Закриті угоди не рахуються: ще 1 000 — і Pipeline Contoso дорівнює 121 000"), [`POST opportunities {"name":"Support","estimatedvalue":1000,"parentaccountid@odata.bind":"/accounts(${CONTOSO})"}`], { record: "account", where: { name: "Contoso", new_pipeline: 121_000 } }),
        after("empty", L("An opportunity without a value is no problem", "Угода без суми — не проблема"), [`POST opportunities {"name":"Unknown","parentaccountid@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }, { record: "account", where: { name: "Contoso", new_pipeline: 120_000 } }),
        after("none", L("…nor is one without an account", "…як і угода без акаунта"), ['POST opportunities {"name":"Nobody yet","estimatedvalue":7}'], { status: 204 }, { code: "Money" }),
      ],
    }),
    lecture("lab-plugin-debug", L("Finding mistakes: traces, rollback and loops", "Шукаємо помилки: траси, відкат і цикли")),
    crmPractice({
      slug: "lab-plugin-loop",
      title: L("Practice: Stop the endless loop", "Практика: Зупиніть нескінченний цикл"),
      mode: "plugin",
      register: ["step add CleanPhone Update of account preoperation filter telephone1"],
      demo: ['open account "Contoso"', 'set telephone1 "+380 44 000 0000"', "save"],
      starter: `// Removes the spaces from the phone number. Every save ends with an error: why?
plugin("CleanPhone", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  trace.Trace("Depth {0}", context.Depth);

  const account = new Entity("account", context.PrimaryEntityId);
  account["telephone1"] = target["telephone1"].replace(/\\s/g, "");
  service.Update(account);
});
`,
      solution: `plugin("CleanPhone", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  trace.Trace("Depth {0}", context.Depth);

  const phone = target.GetAttributeValue("telephone1");
  if (phone) target["telephone1"] = phone.replace(/\\s/g, "");
});
`,
      checks: [
        after("clean", L("`+380 44 000 0000` is saved as `+380440000000`", "`+380 44 000 0000` зберігається як `+380440000000`"), [`PATCH accounts(${CONTOSO}) {"telephone1":"+380 44 000 0000"}`], { status: 204 }, { record: "account", where: { name: "Contoso", telephone1: "+380440000000" } }),
        after("once", L("The plug-in runs only once for a save", "Плагін виконується лише раз на збереження"), [`PATCH accounts(${CONTOSO}) {"telephone1":"+380 44 000 0000"}`], { trace: "CleanPhone.*depth 1" }, { trace: "depth 2", not: true }),
        after("empty", L("Clearing the phone works", "Телефон можна очистити"), [`PATCH accounts(${CONTOSO}) {"telephone1":null}`], { status: 204 }, { code: "replace" }),
      ],
    }),
    crmPractice({
      slug: "lab-plugin-shared",
      title: L("Practice: Two plug-ins, one secret", "Практика: Два плагіни, одна таємниця"),
      mode: "plugin",
      register: ["step add NoteTheHold Update of account preoperation filter creditonhold preimage name,creditonhold", "step add TellTheManager Update of account postoperation filter creditonhold"],
      demo: ['open account "Contoso"', "set creditonhold Yes", "save", "view tasks"],
      starter: `// Pre-operation: has a pre-image with name and creditonhold.
plugin("NoteTheHold", (context, service, trace) => {

});

// Post-operation, in the same transaction.
plugin("TellTheManager", (context, service, trace) => {

});
`,
      solution: `plugin("NoteTheHold", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const image = context.PreEntityImages["image"];
  if (target["creditonhold"] === true && image.GetAttributeValue("creditonhold") !== true) {
    context.SharedVariables["reason"] = "Credit hold: " + image["name"];
  }
});

plugin("TellTheManager", (context, service, trace) => {
  if (!context.SharedVariables.Contains("reason")) return;
  const task = new Entity("task");
  task["subject"] = context.SharedVariables["reason"];
  service.Create(task);
});
`,
      checks: [
        after("told", L("Putting Contoso on hold creates the task `Credit hold: Contoso`", "Увімкнення Credit Hold для Contoso створює завдання `Credit hold: Contoso`"), [`PATCH accounts(${CONTOSO}) {"creditonhold":true}`], { status: 204 }, { record: "task", where: { subject: "Credit hold: Contoso" }, count: 1 }),
        after("already", L("Alpine Ski House is on hold already: saving Yes again creates nothing", "Alpine Ski House уже на Credit Hold: повторне Yes нічого не створює"), [`PATCH accounts(${recordId("account", 6)}) {"creditonhold":true}`], { status: 204 }, { record: "task", count: 3 }, { code: "SharedVariables" }),
        after("off", L("Taking the hold off creates nothing either", "Зняття Credit Hold теж нічого не створює"), [`PATCH accounts(${recordId("account", 6)}) {"creditonhold":false}`], { status: 204 }, { record: "task", count: 3 }, { code: "SharedVariables" }),
      ],
    }),
    quiz("emulator-plugins-quiz", L("Plug-ins in action check", "Перевірка: плагіни в дії"), [
      q("stage-validate", L("A plug-in checks the data and may refuse the save. Which stage is the usual choice?", "Плагін перевіряє дані й може відхилити збереження. Яку стадію зазвичай обирають?"), [
        L("PostOperation, asynchronous", "PostOperation, асинхронно"),
        L("PreValidation, synchronous", "PreValidation, синхронно"),
        L("The main operation (30)", "Основна операція (30)"),
      ], "b", L("PreValidation or PreOperation, synchronous", "PreValidation або PreOperation, синхронно")),
      q("pre-create-ref", L("FollowUpTask ran in PreOperation of Create and failed: `account With Id = … Does Not Exist`. Why?", "FollowUpTask виконався в PreOperation повідомлення Create й упав: `account With Id = … Does Not Exist`. Чому?"), [
        L("The account isn't in the database yet", "Акаунта ще немає в базі"),
        L("The plug-in has no right to read accounts", "Плагін не має права читати акаунти"),
        L("Tasks can't regard accounts", "Завдання не можуть стосуватися акаунтів"),
      ], "a", L("The account isn't in the database yet: the main operation hasn't run", "Акаунта ще немає в базі: основна операція не відбулася")),
      q("filter", L("CreditLimit is registered on Update with the filtering attribute `creditlimit`. A user changes only the phone. What happens?", "CreditLimit зареєстровано на Update з фільтром `creditlimit`. Користувач змінює лише телефон. Що станеться?"), [
        L("The plug-in runs, and the Target has the old credit limit", "Плагін виконається, і в Target буде старий ліміт"),
        L("The plug-in runs with an empty Target", "Плагін виконається з порожнім Target"),
        L("The plug-in doesn't run", "Плагін не виконається"),
      ], "c"),
      q("rollback", L("A synchronous PostOperation plug-in creates a task and then throws. What is in the database?", "Синхронний PostOperation-плагін створює завдання, а потім кидає виняток. Що буде в базі?"), [
        L("The task, but not the user's change", "Завдання, але не зміна користувача"),
        L("Neither: the whole transaction is rolled back", "Нічого: відкочується вся транзакція"),
        L("Both", "І те, й інше"),
      ], "b"),
      q("trace-after", L("And what about the trace log of that failed plug-in?", "А що з трасою плагіна, який упав?"), [
        L("It stays", "Вона лишається"),
        L("It's rolled back too", "Її теж відкочено"),
        L("It's written only for successful runs", "Її пишуть лише для успішних запусків"),
      ], "a", L("It stays: traces are kept even when the transaction is rolled back", "Вона лишається: траси зберігаються навіть після відкату транзакції")),
      q("loop", L("A plug-in on Update of account updates the same account through the service. What are good ways out?", "Плагін на Update акаунта оновлює той самий акаунт через сервіс. Які виходи добрі?"), [
        L("Change the Target in PreOperation instead of calling Update", "Змінити Target у PreOperation замість виклику Update"),
        L("Set filtering attributes so that its own update doesn't trigger it", "Задати фільтр стовпців, щоб власне оновлення його не запускало"),
        L("Catch the infinite loop exception and ignore it", "Перехопити виняток про нескінченний цикл і проігнорувати"),
      ], ["a", "b"]),
      q("image-create", L("Why can't a pre-image be registered for Create?", "Чому для Create не можна зареєструвати pre-image?"), [
        L("Images are only for asynchronous steps", "Образи лише для асинхронних кроків"),
        L("There is no record before Create", "До Create запису немає"),
        L("The Target already contains the pre-image", "Target уже містить pre-image"),
      ], "b", L("There is no record before Create, so there is nothing to take a picture of", "До Create запису немає, тож немає чого фіксувати")),
      q("missing-key", L("`target[\"creditlimit\"]` throws *The given key was not present in the dictionary*. What does that mean in an Update plug-in?", "`target[\"creditlimit\"]` кидає *The given key was not present in the dictionary*. Що це означає у плагіні на Update?"), [
        L("The column doesn't exist in the table", "Такого стовпця немає в таблиці"),
        L("The credit limit is empty in the database", "Кредитний ліміт у базі порожній"),
        L("The caller didn't send the column", "Той, хто викликав, не надіслав цей стовпець"),
      ], "c", L("The caller didn't send the column: the Target has only what was sent", "Той, хто викликав, не надіслав цей стовпець: у Target є лише надіслане")),
    ]),
  ],
};
