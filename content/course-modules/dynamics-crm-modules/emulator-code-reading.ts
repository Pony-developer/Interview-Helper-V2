import type { ModuleDef } from "../types";
import { L, lecture, q, quiz } from "./emulator-shared";

const code = (language: string, text: string) => `\n\n\`\`\`${language}\n${text}\n\`\`\``;
const both = (en: string, uk: string, language: string, text: string) => L(en + code(language, text), uk + code(language, text));

/** CRM emulator: read code and predict what it does. Every answer can be checked in the emulator. */
export const emulatorCodeReadingModule: ModuleDef = {
  slug: "crm-emulator-code-reading",
  title: L("CRM emulator: reading code", "Емулятор CRM: читання коду"),
  slides: [
    lecture("reading-code", L("Read first, then run", "Спершу прочитайте, потім виконайте")),
    quiz("read-plugins", L("Read the plug-in", "Прочитайте плагін"), [
      q("contains-null", both(
        "Registered on Update of account, PreOperation. A form clears Credit Limit and saves. What happens?",
        "Зареєстровано на Update акаунта, PreOperation. Форма очищає Credit Limit і зберігає. Що станеться?",
        "javascript",
        `const target = context.InputParameters["Target"];
if (target.Contains("creditlimit") && target.GetAttributeValue("creditlimit").Value > 100000) {
  throw new InvalidPluginExecutionException("Too much");
}`,
      ), [
        L("The save goes through", "Збереження проходить"),
        L("It fails with *Too much*", "Падає з *Too much*"),
        L("It fails with an unexpected error", "Падає з неочікуваною помилкою"),
      ], "c", L("It fails with an unexpected error: the value is null, and `.Value` of null throws", "Падає з неочікуваною помилкою: значення null, а `.Value` від null кидає виняток")),
      q("update-self", both(
        "Registered on Update of account, PostOperation, **without** filtering attributes. A user changes the phone. What happens?",
        "Зареєстровано на Update акаунта, PostOperation, **без** фільтра стовпців. Користувач змінює телефон. Що станеться?",
        "javascript",
        `const account = new Entity("account", context.PrimaryEntityId);
account["description"] = "Checked " + context.Depth;
service.Update(account);`,
      ), [
        L("The description becomes *Checked 1*", "Опис стає *Checked 1*"),
        L("The plug-in loops until depth 8", "Плагін зациклюється до глибини 8"),
        L("The update is ignored", "Оновлення ігнорується"),
      ], "b", L("The plug-in starts itself again and again, until the platform stops it at depth 8", "Плагін запускає сам себе знову й знову, доки платформа не зупинить його на глибині 8")),
      q("pre-create-ref", both(
        "Registered on Create of account, **PreOperation**. What happens when an account is created?",
        "Зареєстровано на Create акаунта, **PreOperation**. Що станеться при створенні акаунта?",
        "javascript",
        `const task = new Entity("task");
task["subject"] = "Welcome";
task["regardingobjectid"] = new EntityReference("account", context.PrimaryEntityId);
service.Create(task);`,
      ), [
        L("A task is created", "Створюється завдання"),
        L("It fails", "Падає"),
        L("The task is created without Regarding", "Завдання створюється без Regarding"),
      ], "b", L("It fails: the account doesn't exist yet, so the task can't refer to it", "Падає: акаунта ще немає, тож завдання не може на нього посилатися")),
      q("choice-number", both(
        "What happens when this runs in PreOperation of Create of a contact?",
        "Що станеться, коли це виконається в PreOperation при Create контакту?",
        "javascript",
        `const target = context.InputParameters["Target"];
target["preferredcontactmethodcode"] = 2;`,
      ), [
        L("The contact prefers Email", "Контакт обирає Email"),
        L("It fails", "Падає"),
        L("The value is ignored", "Значення ігнорується"),
      ], "b", L("It fails: a choice needs `new OptionSetValue(2)`", "Падає: вибору потрібен `new OptionSetValue(2)`")),
      q("retrieve-missing", both(
        "The account has no city. What does the last line do?",
        "В акаунта немає міста. Що робить останній рядок?",
        "javascript",
        `const account = service.Retrieve("account", id, new ColumnSet("name", "address1_city"));
const city = account["address1_city"];`,
      ), [
        L("`city` is null", "`city` дорівнює null"),
        L("It throws", "Кидає виняток"),
        L("`city` is an empty string", "`city` — порожній рядок"),
      ], "b", L("It throws: an empty column isn't in the retrieved Entity, so use GetAttributeValue", "Кидає виняток: порожнього стовпця немає в отриманому Entity, тож потрібен GetAttributeValue")),
      q("rollback", both(
        "Both run synchronously on Create of account: A in PostOperation with `order 1`, B in PostOperation with `order 2`. What is in the database after a create?",
        "Обидва виконуються синхронно при Create акаунта: A у PostOperation з `order 1`, B у PostOperation з `order 2`. Що буде в базі після створення?",
        "javascript",
        `plugin("A", (context, service) => {
  const task = new Entity("task");
  task["subject"] = "From A";
  service.Create(task);
});
plugin("B", () => { throw new InvalidPluginExecutionException("No"); });`,
      ), [
        L("The account and the task", "Акаунт і завдання"),
        L("Only the task", "Лише завдання"),
        L("Nothing", "Нічого"),
      ], "c", L("Nothing: B undoes the whole transaction, A's task included", "Нічого: B скасовує всю транзакцію разом із завданням A")),
      q("filter-sent", both(
        "Registered on Update of account with the filter `creditlimit`. An integration sends `PATCH` with the name and the **unchanged** credit limit. Does the plug-in run?",
        "Зареєстровано на Update акаунта з фільтром `creditlimit`. Інтеграція надсилає `PATCH` з назвою та **незміненим** кредитним лімітом. Чи виконається плагін?",
        "http",
        `PATCH accounts(…)
{ "name": "Contoso", "creditlimit": 50000 }`,
      ), [
        L("No: the value hasn't changed", "Ні: значення не змінилося"),
        L("Yes", "Так"),
      ], "b", L("Yes: the column was sent, and that's what the filter looks at", "Так: стовпець надіслано, а саме на це дивиться фільтр")),
      q("system", both(
        "Roman, a salesperson, creates an opportunity. Who is the owner of the task?",
        "Roman, продавець, створює угоду. Хто власник завдання?",
        "javascript",
        `plugin("Note", (context, service, trace, systemService) => {
  const task = new Entity("task");
  task["subject"] = "New deal";
  systemService.Create(task);
});`,
      ), [
        L("Roman", "Roman"),
        L("The system", "Система"),
        L("Nobody", "Ніхто"),
      ], "b", L("The system user (in the emulator, the administrator): the service that created it", "Системний користувач (в емуляторі — адміністратор): сервіс, що його створив")),
    ]),
    quiz("read-queries", L("Read the query", "Прочитайте запит"), [
      q("inner-count", both(
        "How many rows does this return in the emulator? (Contoso has 3 contacts, Fabrikam 2, Northwind Traders 1, Litware 1; the others none.)",
        "Скільки рядків це поверне в емуляторі? (У Contoso 3 контакти, у Fabrikam 2, у Northwind Traders 1, у Litware 1; в інших — жодного.)",
        "xml",
        `<fetch>
  <entity name="account">
    <attribute name="name" />
    <link-entity name="contact" from="parentcustomerid" to="accountid" />
  </entity>
</fetch>`,
      ), [L("6", "6"), L("7", "7"), L("4", "4")], "b"),
      q("outer-filter-main", both(
        "Which accounts does this return?",
        "Які акаунти це поверне?",
        "xml",
        `<fetch>
  <entity name="account">
    <attribute name="name" />
    <link-entity name="contact" from="parentcustomerid" to="accountid" link-type="outer" alias="c" />
    <filter>
      <condition entityname="c" attribute="address1_city" operator="eq" value="Lviv" />
    </filter>
  </entity>
</fetch>`,
      ), [
        L("Every account, with or without Lviv contacts", "Кожен акаунт, з контактами зі Львова чи без"),
        L("Only accounts with a contact in Lviv", "Лише акаунти з контактом у Львові"),
        L("None", "Жодного"),
      ], "b", L("Only accounts with a contact in Lviv: the condition on the outer join turned it into an inner join", "Лише акаунти з контактом у Львові: умова на outer join перетворила його на inner")),
      q("and-or", both(
        "Which opportunities does this return?",
        "Які угоди це поверне?",
        "xml",
        `<filter type="or">
  <condition attribute="statecode" operator="eq" value="0" />
  <condition attribute="estimatedvalue" operator="gt" value="50000" />
</filter>`,
      ), [
        L("Open deals above 50 000", "Відкриті угоди понад 50 000"),
        L("All open deals, and big closed ones", "Усі відкриті й великі закриті угоди"),
        L("Only closed deals", "Лише закриті угоди"),
      ], "b", L("All open deals, and closed ones above 50 000", "Усі відкриті угоди та закриті понад 50 000")),
      q("odata-quotes", both(
        "What does the server answer?",
        "Що відповість сервер?",
        "http",
        "GET accounts?$filter=statecode eq '0'",
      ), [
        L("The active accounts", "Активні акаунти"),
        L("400", "400"),
        L("An empty list", "Порожній список"),
      ], "b", L("400: a choice is a number and is written without quotes", "400: вибір — це число, і його пишуть без лапок")),
      q("select-lookup", both(
        "What does the server answer?",
        "Що відповість сервер?",
        "http",
        "GET contacts?$select=fullname,parentcustomerid",
      ), [
        L("The names and the ids of the companies", "Імена та id компаній"),
        L("400", "400"),
        L("The names and the names of the companies", "Імена та назви компаній"),
      ], "b", L("400: a lookup is selected as `_parentcustomerid_value`", "400: lookup вибирають як `_parentcustomerid_value`")),
      q("aggregate-null", both(
        "Two opportunities: one of 100, one with an empty value. What does the query return?",
        "Дві угоди: одна на 100, друга з порожньою сумою. Що поверне запит?",
        "xml",
        `<fetch aggregate="true">
  <entity name="opportunity">
    <attribute name="estimatedvalue" aggregate="avg" alias="average" />
  </entity>
</fetch>`,
      ), [
        L("50", "50"),
        L("100", "100"),
        L("An error", "Помилку"),
      ], "b", L("100: empty values are skipped", "100: порожні значення пропускаються")),
      q("top-order", both(
        "What is wrong with this query for *the three newest accounts*?",
        "Що не так із цим запитом на *три найновіші акаунти*?",
        "xml",
        `<fetch top="3">
  <entity name="account">
    <attribute name="name" />
  </entity>
</fetch>`,
      ), [
        L("Nothing", "Нічого"),
        L("It has no order", "Немає сортування"),
        L("`top` doesn't exist", "`top` не існує"),
      ], "b", L("Without `<order attribute=\"createdon\" descending=\"true\" />` it's just any three", "Без `<order attribute=\"createdon\" descending=\"true\" />` це просто будь-які три")),
    ]),
    quiz("read-scripts", L("Read the form script", "Прочитайте скрипт форми"), [
      q("lookup-name", both(
        "What does `name` contain for a contact of Contoso?",
        "Що міститиме `name` для контакту Contoso?",
        "javascript",
        `const company = formContext.getAttribute("parentcustomerid").getValue();
const name = company.name;`,
      ), [
        L("\"Contoso\"", "\"Contoso\""),
        L("undefined", "undefined"),
        L("The id of Contoso", "Id Contoso"),
      ], "b", L("undefined: the value is an array, so it's `company[0].name`", "undefined: значення — масив, тож потрібно `company[0].name`")),
      q("onload-change", both(
        "Registered **only** on OnChange of `customertypecode`. A user opens a prospect. Is the Billing tab visible?",
        "Зареєстровано **лише** на OnChange стовпця `customertypecode`. Користувач відкриває потенційного клієнта. Чи видно вкладку Billing?",
        "javascript",
        `const isCustomer = formContext.getAttribute("customertypecode").getValue() === 3;
formContext.ui.tabs.get("BILLING_TAB").setVisible(isCustomer);`,
      ), [
        L("No", "Ні"),
        L("Yes", "Так"),
      ], "b", L("Yes: OnChange doesn't run when the form opens", "Так: OnChange не виконується при відкритті форми")),
      q("await-save", both(
        "This is the OnSave handler. The account is on credit hold. Is it saved?",
        "Це обробник OnSave. Акаунт на credit hold. Чи збережеться він?",
        "javascript",
        `onSave: async function (executionContext) {
  const r = await Xrm.WebApi.retrieveRecord("account", id, "?$select=creditonhold");
  if (r.creditonhold) executionContext.getEventArgs().preventDefault();
}`,
      ), [
        L("No", "Ні"),
        L("Yes", "Так"),
      ], "b", L("Yes: by the time the answer arrives, the save has gone on without waiting", "Так: поки прийде відповідь, збереження вже пройшло, не чекаючи")),
      q("set-required", both(
        "The user chooses Email, then Phone. Which fields are required now?",
        "Користувач обирає Email, потім Phone. Які поля тепер обов'язкові?",
        "javascript",
        `const method = formContext.getAttribute("preferredcontactmethodcode").getValue();
if (method === 2) formContext.getAttribute("emailaddress1").setRequiredLevel("required");
if (method === 3) formContext.getAttribute("mobilephone").setRequiredLevel("required");`,
      ), [
        L("Only Mobile Phone", "Лише Mobile Phone"),
        L("Both", "Обидва"),
        L("Neither", "Жодне"),
      ], "b", L("Both: nothing ever makes Email optional again", "Обидва: ніщо не робить Email знову необов'язковим")),
      q("new-id", both(
        "What does `id` contain on the form of a **new** account?",
        "Що міститиме `id` на формі **нового** акаунта?",
        "javascript",
        `const id = formContext.data.entity.getId().replace(/[{}]/g, "");`,
      ), [
        L("A new GUID", "Новий GUID"),
        L("An empty string", "Порожній рядок"),
        L("null", "null"),
      ], "b", L("An empty string: the record has no id until it's saved", "Порожній рядок: у запису немає id, доки його не збережено")),
      q("set-value-fire", both(
        "`telephone1` has an OnChange handler that shows a message. Does it run?",
        "`telephone1` має обробник OnChange, що показує повідомлення. Чи виконається він?",
        "javascript",
        `formContext.getAttribute("telephone1").setValue("+380440000000");`,
      ), [
        L("Yes", "Так"),
        L("No", "Ні"),
      ], "b", L("No, unless the script also calls `fireOnChange()`", "Ні, якщо скрипт не викличе ще й `fireOnChange()`")),
      q("zero-check", both(
        "Probability is 0. What does the user see?",
        "Імовірність дорівнює 0. Що бачить користувач?",
        "javascript",
        `const chance = formContext.getAttribute("closeprobability").getValue();
if (!chance) return formContext.ui.clearFormNotification("p");
formContext.ui.setFormNotification("Chance: " + chance + "%", "INFO", "p");`,
      ), [
        L("*Chance: 0%*", "*Chance: 0%*"),
        L("Nothing", "Нічого"),
      ], "b", L("Nothing: `!0` is true, so 0 is treated like an empty value", "Нічого: `!0` — це true, тож 0 сприймається як порожнє значення")),
    ]),
  ],
};
