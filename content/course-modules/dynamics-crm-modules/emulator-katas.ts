import type { ModuleDef } from "../types";
import { after, check, crmPractice, fetchPractice, L, lecture, recordId } from "./emulator-shared";

/** CRM emulator katas: short tasks, five minutes each. */
export const emulatorKatasModule: ModuleDef = {
  slug: "crm-emulator-katas",
  title: L("CRM emulator: five-minute katas", "Емулятор CRM: п'ятихвилинні вправи"),
  slides: [
    lecture("katas-rules", L("How to use the katas", "Як працювати з вправами")),
    crmPractice({
      slug: "kata-deactivate",
      title: L("Kata 1: Deactivate a contact", "Вправа 1: Деактивуйте контакт"),
      mode: "app",
      solution: `open contact "Petro Hnatiuk"
deactivate`,
      checks: [check("inactive", L("Petro Hnatiuk is inactive and still exists", "Petro Hnatiuk неактивний і досі існує"), { record: "contact", where: { fullname: "Petro Hnatiuk", statecode: "Inactive" }, count: 1 })],
    }),
    fetchPractice({
      slug: "kata-fetch-ends",
      title: L("Kata 2: Everybody at Contoso", "Вправа 2: Усі з Contoso"),
      rows: L("The full names of contacts whose email ends with `@contoso.example`", "Повні імена контактів, чия пошта закінчується на `@contoso.example`"),
      solution: `<fetch>
  <entity name="contact">
    <attribute name="fullname" />
    <filter>
      <condition attribute="emailaddress1" operator="like" value="%@contoso.example" />
    </filter>
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "kata-fetch-cities",
      title: L("Kata 3: Contacts per city", "Вправа 3: Контакти за містами"),
      rows: L("For active contacts: the city and the number of contacts, by city", "Для активних контактів: місто та кількість контактів, за містом"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="contact">
    <attribute name="address1_city" groupby="true" alias="city" />
    <attribute name="contactid" aggregate="count" alias="contacts" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order alias="city" />
  </entity>
</fetch>
`,
    }),
    crmPractice({
      slug: "kata-api-top",
      title: L("Kata 4: The two richest", "Вправа 4: Двоє найбагатших"),
      mode: "webapi",
      solution: "GET accounts?$select=name,revenue&$orderby=revenue desc&$top=2\n",
      checks: [check("rows", L("The name and revenue of the two accounts with the highest revenue, the richest first", "Назва й дохід двох акаунтів з найбільшим доходом, найбагатший перший"), { rows: [["Contoso", "12000000", recordId("account", 1)], ["Fabrikam", "3500000", recordId("account", 2)]], ordered: true }, { code: "\\$top=2" })],
    }),
    crmPractice({
      slug: "kata-api-deactivate",
      title: L("Kata 5: Deactivate through the API", "Вправа 5: Деактивація через API"),
      mode: "webapi",
      solution: `PATCH accounts(${recordId("account", 5)})
{ "statecode": 1, "statuscode": 2 }
`,
      checks: [check("inactive", L("Litware is inactive", "Litware неактивна"), { record: "account", where: { name: "Litware", statecode: "Inactive", statuscode: "Inactive" } }, { status: 204 })],
    }),
    crmPractice({
      slug: "kata-rule",
      title: L("Kata 6: A rule that sets a value", "Вправа 6: Правило, що встановлює значення"),
      mode: "app",
      solution: 'rule add lead "Big is hot" when estimatedamount gt 50000 then set leadqualitycode Hot',
      checks: [
        after("hot", L("Typing 60 000 into a lead's Est. Value makes it Hot", "Введення 60 000 в Est. Value ліда робить його Hot"), ['open lead "Anna Marchenko"', "set estimatedamount 60000"], { field: "leadqualitycode", value: "Hot" }),
        after("small", L("50 000 changes nothing", "50 000 нічого не змінює"), ['open lead "Anna Marchenko"', "set estimatedamount 50000"], { field: "leadqualitycode", value: "Warm" }, { code: "rule add" }),
      ],
    }),
    crmPractice({
      slug: "kata-team-share",
      title: L("Kata 7: Share with a team", "Вправа 7: Поділіться з командою"),
      mode: "app",
      solution: `open account "Fabrikam"
share "Key Accounts" read`,
      checks: [
        after("roman", L("Roman, a member of Key Accounts, can open Fabrikam", "Roman, учасник Key Accounts, може відкрити Fabrikam"), ['runas "Roman Petrenko"', 'open account "Fabrikam"'], { ok: true }),
        after("only", L("…but not change it", "…але не змінити"), ['runas "Roman Petrenko"', `PATCH accounts(${recordId("account", 2)}) {"telephone1":"1"}`], { status: 403 }, { code: "Key Accounts" }),
      ],
    }),
    crmPractice({
      slug: "kata-form-lock",
      title: L("Kata 8: Lock the number after creation", "Вправа 8: Заблокуйте номер після створення"),
      mode: "form",
      seed: "handler add account onload Contoso.Account.onLoad",
      demo: ['open account "Contoso"'],
      starter: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();

  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    formContext.getControl("accountnumber").setDisabled(formContext.ui.getFormType() !== 1);
  }
};
`,
      checks: [
        after("old", L("On Contoso the Account Number is locked", "У Contoso Account Number заблоковано"), ['open account "Contoso"'], { field: "accountnumber", disabled: true }),
        after("new", L("On a new account it can be typed", "У новому акаунті його можна ввести"), ["new account"], { field: "accountnumber", disabled: false }, { dialog: null }, { code: "getFormType" }),
      ],
    }),
    crmPractice({
      slug: "kata-plugin-upper",
      title: L("Kata 9: Capital letters", "Вправа 9: Великі літери"),
      mode: "plugin",
      register: ["step add UpperNumber Create of account preoperation", "step add UpperNumber Update of account preoperation filter accountnumber"],
      demo: ['POST accounts {"name":"Coho","accountnumber":"acc-100"}', 'open account "Coho"'],
      starter: `plugin("UpperNumber", (context, service, trace) => {

});
`,
      solution: `plugin("UpperNumber", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const number = target.GetAttributeValue("accountnumber");
  if (number) target["accountnumber"] = number.toUpperCase();
});
`,
      checks: [
        after("create", L("`acc-100` is saved as `ACC-100`", "`acc-100` зберігається як `ACC-100`"), ['POST accounts {"name":"Coho","accountnumber":"acc-100"}'], { record: "account", where: { name: "Coho", accountnumber: "ACC-100" } }),
        after("update", L("…and on update too; an account without a number is fine", "…і при оновленні; акаунт без номера — нормально"), ['POST accounts {"name":"Plain"}', `PATCH accounts(${recordId("account", 1)}) {"accountnumber":"acc-001b"}`], { status: 204 }, { record: "account", where: { name: "Contoso", accountnumber: "ACC-001B" } }),
      ],
    }),
    crmPractice({
      slug: "kata-plugin-history",
      title: L("Kata 10: Completed tasks are history", "Вправа 10: Виконані завдання — це історія"),
      mode: "plugin",
      register: ["step add KeepHistory Delete of task prevalidation"],
      demo: ['open task "Check the server log"', "delete"],
      starter: `plugin("KeepHistory", (context, service, trace) => {

});
`,
      solution: `plugin("KeepHistory", (context, service, trace) => {
  const task = service.Retrieve("task", context.PrimaryEntityId, new ColumnSet("statecode"));
  if (task.GetAttributeValue("statecode").Value !== 0) {
    throw new InvalidPluginExecutionException("Completed and canceled tasks are history: they can't be deleted.");
  }
});
`,
      checks: [
        after("keep", L("The completed task `Check the server log` can't be deleted", "Виконане завдання `Check the server log` видалити не можна"), ['open task "Check the server log"', "delete"], { error: "history" }, { record: "task", where: { subject: "Check the server log" }, count: 1 }),
        after("open", L("An open task can", "Відкрите — можна"), ['open task "Send a quote"', "delete"], { ok: true }, { record: "task", where: { subject: "Send a quote" }, count: 0 }, { code: "Retrieve" }),
      ],
    }),
  ],
};
