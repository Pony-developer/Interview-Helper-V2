import type { ModuleDef } from "../types";
import { check, crmPractice, L, lecture, q, quiz } from "./emulator-shared";

const STARTER = "# Write the steps that make the bug happen, one command per line\n";

/** CRM emulator: reproduce a bug before anyone fixes it. */
export const emulatorReproModule: ModuleDef = {
  slug: "crm-emulator-repro",
  title: L("CRM emulator: reproduce the bug", "Емулятор CRM: відтворіть баг"),
  slides: [
    lecture("repro-why", L("A bug you can't reproduce can't be fixed", "Баг, який не відтворено, не виправити")),
    crmPractice({
      slug: "repro-null",
      title: L("Repro 1: Sometimes the save crashes", "Відтворення 1: Іноді збереження падає"),
      mode: "app",
      starter: STARTER,
      plugins: `plugin("CreditCheck", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  if (target.Contains("creditlimit") && target.GetAttributeValue("creditlimit").Value > 100000) {
    throw new InvalidPluginExecutionException("The credit limit can't be above 100 000.");
  }
});
`,
      seed: "step add CreditCheck Update of account preoperation",
      solution: `open account "Contoso"
clear creditlimit
save`,
      checks: [
        check("crash", L("Your last command ends with the unexpected error", "Ваша остання команда закінчується неочікуваною помилкою"), { error: "Unexpected exception" }),
        check("column", L("…and it's about the credit limit", "…і йдеться про кредитний ліміт"), { code: "creditlimit" }),
      ],
    }),
    crmPractice({
      slug: "repro-user",
      title: L("Repro 2: Only salespeople see it", "Відтворення 2: Бачать лише продавці"),
      mode: "app",
      starter: STARTER,
      plugins: `plugin("NoteLimit", (context, service, trace) => {
  const deal = context.InputParameters["Target"];
  const accountRef = deal.GetAttributeValue("parentaccountid");
  if (!accountRef) return;
  const limit = service.Retrieve("account", accountRef.Id, new ColumnSet("creditlimit")).GetAttributeValue("creditlimit");
  const update = new Entity("opportunity", context.PrimaryEntityId);
  update["description"] = "Credit limit: " + (limit ? limit.Value : "none");
  service.Update(update);
});
`,
      seed: `secure account.creditlimit
step add NoteLimit Create of opportunity postoperation`,
      solution: `runas "Roman Petrenko"
POST opportunities {"name":"Repro","parentaccountid@odata.bind":"/accounts(acc00000-0000-4000-8000-000000000001)"}`,
      checks: [
        check("wrong", L("A deal of Contoso, which has a limit of 50 000, says `Credit limit: none`", "Угода Contoso, яка має ліміт 50 000, каже `Credit limit: none`"), { record: "opportunity", where: { parentaccountid: "Contoso", description: "Credit limit: none" } }),
        check("who", L("It was created by a salesperson", "Її створив продавець"), { record: "opportunity", where: { description: "Credit limit: none", createdby: "/Roman Petrenko|Kateryna Moroz/" } }),
      ],
    }),
    crmPractice({
      slug: "repro-loop",
      title: L("Repro 3: The endless save", "Відтворення 3: Нескінченне збереження"),
      mode: "app",
      starter: STARTER,
      plugins: `plugin("PhoneToDescription", (context, service) => {
  const account = new Entity("account", context.PrimaryEntityId);
  account["description"] = "Phone: " + context.InputParameters["Target"].GetAttributeValue("telephone1");
  service.Update(account);
});

plugin("DescriptionToPhone", (context, service) => {
  const text = context.InputParameters["Target"].GetAttributeValue("description") || "";
  if (!text.startsWith("Phone: ")) return;
  const account = new Entity("account", context.PrimaryEntityId);
  account["telephone1"] = text.slice(7);
  service.Update(account);
});
`,
      seed: `step add PhoneToDescription Update of account postoperation filter telephone1
step add DescriptionToPhone Update of account postoperation filter description`,
      solution: `open account "Contoso"
set telephone1 "+380 44 000 0000"
save`,
      checks: [check("loop", L("Your last command ends with the infinite loop error", "Ваша остання команда закінчується помилкою нескінченного циклу"), { error: "infinite loop" })],
    }),
    crmPractice({
      slug: "repro-script",
      title: L("Repro 4: A script error for some contacts", "Відтворення 4: Помилка скрипту в деяких контактів"),
      mode: "app",
      starter: STARTER,
      script: `var Contoso = window.Contoso || {};
Contoso.Contact = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const company = formContext.getAttribute("parentcustomerid").getValue();
    formContext.ui.setFormNotification("Works at " + company[0].name, "INFO", "company");
  }
};
`,
      seed: "handler add contact onload Contoso.Contact.onLoad",
      solution: 'open contact "Petro Hnatiuk"',
      checks: [check("error", L("Your last command opens a form that shows a Script Error", "Ваша остання команда відкриває форму з Script Error"), { dialog: "Script Error" }, { code: "open|new" })],
    }),
    crmPractice({
      slug: "repro-async",
      title: L("Repro 5: Some accounts get no task", "Відтворення 5: Деякі акаунти без завдання"),
      mode: "app",
      starter: STARTER,
      plugins: `plugin("FollowUp", (context, service, trace) => {
  const account = context.InputParameters["Target"];
  const task = new Entity("task");
  task["subject"] = "Call " + account["name"] + " at " + account["telephone1"].trim();
  task["regardingobjectid"] = new EntityReference("account", context.PrimaryEntityId);
  service.Create(task);
});
`,
      seed: "step add FollowUp Create of account postoperation async",
      solution: `POST accounts {"name":"No phone"}
traces`,
      checks: [
        check("saved", L("You created an account that got no task", "Ви створили акаунт, що не отримав завдання"), { record: "account", where: { createdon: "/2026/" }, count: 7 }, { record: "task", count: 3 }),
        check("log", L("Your last command shows the failed job in the trace log", "Ваша остання команда показує невдале завдання в журналі трасування"), { output: "✗ FollowUp" }),
      ],
    }),
    crmPractice({
      slug: "repro-rule",
      title: L("Repro 6: Locked for no reason", "Відтворення 6: Заблоковано без причини"),
      mode: "app",
      starter: STARTER,
      seed: 'rule add account "Freeze on hold" when creditonhold ne Yes then lock creditlimit',
      solution: 'open account "Contoso"',
      checks: [check("locked", L("The form open at the end shows Credit Limit locked although Credit Hold is No", "Відкрита наприкінці форма показує Credit Limit заблокованим, хоча Credit Hold = No"), { field: "creditonhold", value: "No" }, { field: "creditlimit", disabled: true })],
    }),
    quiz("repro-quiz", L("Reproduction check", "Перевірка: відтворення"), [
      q("first", L("What comes first when a bug is reported?", "Що робити першим, коли повідомили про баг?"), [
        L("Change the code where it looks suspicious", "Змінити підозрілий код"),
        L("Reproduce it, as the same user and with the same data", "Відтворити його від імені того ж користувача й на тих самих даних"),
        L("Ask the user to clear the cache", "Попросити користувача очистити кеш"),
      ], "b"),
      q("minimal", L("What makes a good reproduction?", "Що робить відтворення добрим?"), [
        L("The fewest steps that still show the problem", "Найменше кроків, які все ще показують проблему"),
        L("A video of the user's whole day", "Відео всього робочого дня користувача"),
        L("Steps that work only on your machine", "Кроки, що працюють лише у вас"),
      ], "a"),
      q("as-admin", L("Why is testing as an administrator a trap?", "Чому тестування від імені адміністратора — пастка?"), [
        L("Administrators are slower", "Адміністратори повільніші"),
        L("The administrator passes every security check", "Адміністратор проходить усі перевірки безпеки"),
        L("Plug-ins don't run for administrators", "Для адміністраторів плагіни не виконуються"),
      ], "b", L("The administrator passes every security check, so problems with rights and column security stay hidden", "Адміністратор проходить усі перевірки безпеки, тож проблеми з правами й безпекою стовпців лишаються прихованими")),
      q("intermittent", L("A bug happens *sometimes*. What do you look for?", "Баг стається *іноді*. Що шукати?"), [
        L("What differs between the cases", "Чим відрізняються випадки"),
        L("Bad luck", "Невезіння"),
        L("The server's time zone", "Часовий пояс сервера"),
      ], "a", L("What differs between the times it happens and the times it doesn't: the data, the user, the column sent", "Що відрізняє випадки, коли він є, від тих, коли немає: дані, користувач, надісланий стовпець")),
      q("test-after", L("You have a reproduction and a fix. What is the reproduction good for afterwards?", "У вас є відтворення й виправлення. Навіщо потім відтворення?"), [
        L("Nothing", "Ні для чого"),
        L("It becomes a test", "Стає тестом"),
        L("For the user's manager", "Для менеджера користувача"),
      ], "b", L("It becomes a test that proves the fix and catches the bug if it ever returns", "Воно стає тестом, що доводить виправлення й зловить баг, якщо той повернеться")),
    ]),
  ],
};
