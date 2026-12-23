import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz } from "./emulator-shared";

/** CRM emulator: asynchronous plug-ins and system jobs. */
export const emulatorAsyncModule: ModuleDef = {
  slug: "crm-emulator-async",
  title: L("CRM emulator: work in the background", "Емулятор CRM: робота у фоні"),
  slides: [
    lecture("async-jobs", L("Asynchronous steps and system jobs", "Асинхронні кроки та системні завдання")),
    crmPractice({
      slug: "async-offline",
      title: L("Practice: The ERP is offline", "Практика: ERP недоступна"),
      mode: "app",
      plugins: `plugin("NotifyErp", (context, service, trace) => {
  trace.Trace("Sending the account to the ERP");
  throw new InvalidPluginExecutionException("ERP is offline");
});
`,
      seed: "step add NotifyErp Create of account postoperation",
      solution: `step remove NotifyErp
step add NotifyErp Create of account postoperation async`,
      checks: [
        after("saved", L("An account can be created while the ERP is offline", "Акаунт можна створити, поки ERP недоступна"), ['POST accounts {"name":"Coho Winery"}'], { status: 204 }, { record: "account", where: { name: "Coho Winery" }, count: 1 }),
        after("logged", L("The failure is still in the trace log for the admin to see", "Збій усе одно є в журналі трасування для адміністратора"), ['POST accounts {"name":"Coho Winery"}'], { trace: "NotifyErp.*\\(async\\)[\\s\\S]*ERP is offline" }),
        check("step", L("NotifyErp is registered asynchronously, after the create", "NotifyErp зареєстровано асинхронно, після створення"), { step: { plugin: "NotifyErp", message: "Create", table: "account", stage: 40, mode: "async" } }),
      ],
    }),
    crmPractice({
      slug: "async-target",
      title: L("Practice: Too late for the Target", "Практика: Для Target уже запізно"),
      mode: "plugin",
      register: ["step add LowerEmail Create of contact postoperation async"],
      demo: ['POST contacts {"lastname":"Loud","emailaddress1":"LOUD@MAIL.EXAMPLE"}', 'open contact "Loud"'],
      starter: `// Runs in the background after a contact is created. It changes the Target, yet the email stays in capitals. Why?
plugin("LowerEmail", (context, service, trace) => {
  const contact = context.InputParameters["Target"];
  const email = contact.GetAttributeValue("emailaddress1");
  if (email) contact["emailaddress1"] = email.toLowerCase();
});
`,
      solution: `plugin("LowerEmail", (context, service, trace) => {
  const contact = context.InputParameters["Target"];
  const email = contact.GetAttributeValue("emailaddress1");
  if (!email || email === email.toLowerCase()) return;

  const update = new Entity("contact", context.PrimaryEntityId);
  update["emailaddress1"] = email.toLowerCase();
  service.Update(update);
});
`,
      checks: [
        after("lower", L("`LOUD@MAIL.EXAMPLE` ends up as `loud@mail.example`", "`LOUD@MAIL.EXAMPLE` стає `loud@mail.example`"), ['POST contacts {"lastname":"Loud","emailaddress1":"LOUD@MAIL.EXAMPLE"}'], { status: 204 }, { record: "contact", where: { lastname: "Loud", emailaddress1: "loud@mail.example" } }),
        after("quiet", L("A contact without an email is fine", "Контакт без пошти — нормально"), ['POST contacts {"lastname":"Quiet"}'], { status: 204 }, { trace: "LowerEmail[^\\n]*\\n?[^\\n]*Error|Unexpected", not: true }, { code: "Update" }),
      ],
    }),
    crmPractice({
      slug: "async-split",
      title: L("Practice: Split the work", "Практика: Розділіть роботу"),
      mode: "plugin",
      register: ["step add CheckDeal Create of opportunity preoperation", "step add AnnounceDeal Create of opportunity postoperation async"],
      demo: ['POST opportunities {"name":"Huge","estimatedvalue":2000000}', 'POST opportunities {"name":"Big","estimatedvalue":200000}', "view tasks"],
      starter: `// One plug-in did both and made every save slow. Now there are two steps:
//   CheckDeal    - synchronous, before the save: a deal above 1 000 000 is refused ("Too big").
//   AnnounceDeal - in the background, after the save: a deal above 100 000 gets a task "Announce: <name>".
plugin("CheckDeal", (context, service, trace) => {

});

plugin("AnnounceDeal", (context, service, trace) => {

});
`,
      solution: `const valueOf = (context) => {
  const money = context.InputParameters["Target"].GetAttributeValue("estimatedvalue");
  return money ? money.Value : 0;
};

plugin("CheckDeal", (context, service, trace) => {
  if (valueOf(context) > 1000000) throw new InvalidPluginExecutionException("Too big: ask the director.");
});

plugin("AnnounceDeal", (context, service, trace) => {
  if (valueOf(context) <= 100000) return;
  const task = new Entity("task");
  task["subject"] = "Announce: " + context.InputParameters["Target"]["name"];
  task["regardingobjectid"] = new EntityReference("opportunity", context.PrimaryEntityId);
  service.Create(task);
});
`,
      checks: [
        after("refuse", L("A deal of 2 000 000 is refused: `Too big`", "Угоду на 2 000 000 відхилено: `Too big`"), ['POST opportunities {"name":"Huge","estimatedvalue":2000000}'], { status: 400 }, { output: "Too big" }, { record: "opportunity", where: { name: "Huge" }, count: 0 }),
        after("announce", L("A deal of 200 000 is saved and gets the task `Announce: Big`", "Угоду на 200 000 збережено, і вона отримує завдання `Announce: Big`"), ['POST opportunities {"name":"Big","estimatedvalue":200000}'], { status: 204 }, { record: "task", where: { subject: "Announce: Big", regardingobjectid: "Big" }, count: 1 }),
        after("small", L("A small deal gets no task", "Мала угода завдання не отримує"), ['POST opportunities {"name":"Small","estimatedvalue":5000}'], { status: 204 }, { record: "task", count: 3 }, { code: "Create" }),
      ],
    }),
    quiz("async-quiz", L("Background work check", "Перевірка: робота у фоні"), [
      q("when", L("When does an asynchronous step run?", "Коли виконується асинхронний крок?"), [
        L("Before the record is saved", "До збереження запису"),
        L("After the commit", "Після коміту"),
        L("At midnight", "Опівночі"),
      ], "b", L("After the transaction has committed, as a system job", "Після фіксації транзакції, як системне завдання")),
      q("failure", L("An asynchronous step throws an exception. What happens to the user's save?", "Асинхронний крок кидає виняток. Що буде зі збереженням користувача?"), [
        L("It's rolled back", "Його відкочено"),
        L("It stays: the system job is marked as failed", "Воно лишається: системне завдання позначається як невдале"),
        L("The user sees the error on the form", "Користувач бачить помилку на формі"),
      ], "b"),
      q("target", L("An asynchronous plug-in writes into the Target. What happens?", "Асинхронний плагін пише в Target. Що станеться?"), [
        L("The value is saved", "Значення збережеться"),
        L("Nothing", "Нічого"),
        L("An error", "Помилка"),
      ], "b", L("Nothing: the record has been saved already, so an Update is needed", "Нічого: запис уже збережено, тож потрібен Update")),
      q("stages", L("Which stages allow asynchronous steps?", "Які стадії дозволяють асинхронні кроки?"), [
        L("PreValidation", "PreValidation"),
        L("PreOperation", "PreOperation"),
        L("PostOperation", "PostOperation"),
      ], "c"),
      q("validation-async", L("Can an asynchronous plug-in refuse a save?", "Чи може асинхронний плагін відхилити збереження?"), [
        L("Yes, by throwing", "Так, кинувши виняток"),
        L("No", "Ні"),
      ], "b", L("No: by the time it runs, the save is done", "Ні: коли він виконується, збереження вже відбулося")),
      q("delete-jobs", L("A real environment keeps every finished system job. Why do admins care?", "Справжнє середовище зберігає кожне завершене системне завдання. Чому це турбує адміністраторів?"), [
        L("They take up storage", "Вони займають місце"),
        L("They slow down forms", "Вони сповільнюють форми"),
        L("They can't be deleted", "Їх не можна видалити"),
      ], "a", L("They take up storage, so successful jobs are usually set to be deleted automatically", "Вони займають місце, тож успішні завдання зазвичай видаляють автоматично")),
      q("order", L("Two asynchronous steps were registered for the same event. In which order do they run?", "На ту саму подію зареєстровано два асинхронні кроки. У якому порядку вони виконуються?"), [
        L("Strictly by the order of registration", "Строго за порядком реєстрації"),
        L("There's no guarantee", "Гарантії немає"),
        L("Alphabetically", "За абеткою"),
      ], "b", L("There's no guarantee: don't let one depend on the other", "Гарантії немає: не робіть один залежним від іншого")),
    ]),
  ],
};
