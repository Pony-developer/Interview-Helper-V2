import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz } from "./emulator-shared";

/** The usual skeleton of a form script. */
const script = (table: string, ...functions: string[]) => `var Contoso = window.Contoso || {};
Contoso.${table} = {
${functions.map((f) => `  ${f}: function (executionContext) {
    const formContext = executionContext.getFormContext();

  }`).join(",\n\n")}
};
`;

/** CRM emulator lab: form scripts that run. */
export const emulatorClientModule: ModuleDef = {
  slug: "crm-emulator-client",
  title: L("CRM emulator: form scripts that run", "Емулятор CRM: скрипти форм наживо"),
  slides: [
    lecture("lab-form-scripts", L("Form scripts in the emulator", "Скрипти форм в емуляторі")),
    crmPractice({
      slug: "lab-form-notification",
      title: L("Practice: Warn about the credit hold", "Практика: Попередьте про Credit Hold"),
      mode: "form",
      seed: "handler add account onload Contoso.Account.onLoad",
      demo: ['open account "Alpine Ski House"'],
      starter: script("Account", "onLoad"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    if (formContext.getAttribute("creditonhold").getValue()) {
      formContext.ui.setFormNotification("This customer is on credit hold", "WARNING", "hold");
    }
  }
};
`,
      checks: [
        after("warn", L("Opening Alpine Ski House shows a WARNING about the `credit hold`", "Відкриття Alpine Ski House показує попередження (WARNING) про `credit hold`"), ['open account "Alpine Ski House"'], { notification: "credit hold", level: "WARNING" }, { dialog: null }),
        after("quiet", L("Contoso, which isn't on hold, opens without it", "Contoso, що не на утриманні, відкривається без нього"), ['open account "Contoso"'], { notification: null }, { dialog: null }, { code: "setFormNotification" }),
      ],
    }),
    crmPractice({
      slug: "lab-form-show-hide",
      title: L("Practice: A tab only for customers", "Практика: Вкладка лише для клієнтів"),
      mode: "form",
      seed: `handler add account onload Contoso.Account.showBilling
handler add account onchange customertypecode Contoso.Account.showBilling`,
      demo: ['open account "Litware"'],
      starter: script("Account", "showBilling"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  showBilling: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const isCustomer = formContext.getAttribute("customertypecode").getValue() === 3;
    formContext.ui.tabs.get("BILLING_TAB").setVisible(isCustomer);
  }
};
`,
      checks: [
        after("hidden", L("Litware is a prospect: the Billing tab is hidden", "Litware — потенційний клієнт: вкладка Billing прихована"), ['open account "Litware"'], { area: "BILLING_TAB", visible: false }),
        after("shown", L("Contoso is a customer: the tab is there", "Contoso — клієнт: вкладка на місці"), ['open account "Contoso"'], { area: "BILLING_TAB", visible: true }, { dialog: null }, { code: "setVisible" }),
        after("change", L("Changing the type updates the tab at once, both ways", "Зміна типу одразу оновлює вкладку в обидва боки"), ['open account "Contoso"', "set customertypecode Prospect"], { area: "BILLING_TAB", visible: false }),
        after("back", L("…and it comes back for a customer", "…і для клієнта вона повертається"), ['open account "Litware"', "set customertypecode Customer"], { area: "BILLING_TAB", visible: true }, { code: "setVisible" }),
      ],
    }),
    crmPractice({
      slug: "lab-form-required",
      title: L("Practice: Required by the chosen method", "Практика: Обов'язкове за обраним способом"),
      mode: "form",
      seed: `handler add contact onload Contoso.Contact.onMethod
handler add contact onchange preferredcontactmethodcode Contoso.Contact.onMethod`,
      demo: ['open contact "Taras Melnyk"', "set preferredcontactmethodcode Phone"],
      starter: script("Contact", "onMethod"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Contact = {
  onMethod: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const method = formContext.getAttribute("preferredcontactmethodcode").getValue();
    formContext.getAttribute("emailaddress1").setRequiredLevel(method === 2 ? "required" : "none");
    formContext.getAttribute("mobilephone").setRequiredLevel(method === 3 ? "required" : "none");
  }
};
`,
      checks: [
        after("email", L("Email chosen: the email is required, the mobile phone isn't", "Обрано Email: пошта обов'язкова, мобільний — ні"), ['open contact "Taras Melnyk"', "set preferredcontactmethodcode Email"], { field: "emailaddress1", required: "required" }, { field: "mobilephone", required: "none" }),
        after("phone", L("Phone chosen: the other way round", "Обрано Phone: навпаки"), ['open contact "Taras Melnyk"', "set preferredcontactmethodcode Email", "set preferredcontactmethodcode Phone"], { field: "emailaddress1", required: "none" }, { field: "mobilephone", required: "required" }),
        after("any", L("Any chosen: neither is required", "Обрано Any: жодне не обов'язкове"), ['open contact "Taras Melnyk"', "set preferredcontactmethodcode Phone", "set preferredcontactmethodcode Any"], { field: "emailaddress1", required: "none" }, { field: "mobilephone", required: "none" }, { code: "setRequiredLevel" }),
        after("save", L("A contact who prefers Phone can't be saved without a mobile phone", "Контакт, що обирає Phone, не зберігається без мобільного"), ['open contact "Taras Melnyk"', "set preferredcontactmethodcode Phone", "save"], { error: "Mobile Phone" }),
      ],
    }),
    crmPractice({
      slug: "lab-form-onsave",
      title: L("Practice: Stop a bad save", "Практика: Зупиніть хибне збереження"),
      mode: "form",
      seed: "handler add opportunity onsave Contoso.Opportunity.onSave",
      demo: ['open opportunity "Contoso: 200 licences"', "set estimatedvalue 0", "save"],
      starter: script("Opportunity", "onSave"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  onSave: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const value = formContext.getAttribute("estimatedvalue").getValue();
    const control = formContext.getControl("estimatedvalue");
    if (value === null || value <= 0) {
      executionContext.getEventArgs().preventDefault();
      control.setNotification("Enter a value above zero", "value");
    } else {
      control.clearNotification("value");
    }
  }
};
`,
      checks: [
        after("zero", L("An Est. Revenue of 0 isn't saved", "Est. Revenue, що дорівнює 0, не зберігається"), ['open opportunity "Contoso: 200 licences"', "set estimatedvalue 0", "save"], { error: "cancelled" }, { record: "opportunity", where: { name: "Contoso: 200 licences", estimatedvalue: 120_000 } }),
        after("note", L("The field says why", "Поле пояснює чому"), ['open opportunity "Contoso: 200 licences"', "set estimatedvalue 0", "save"], { field: "estimatedvalue", note: "\\w" }),
        after("empty", L("An empty value isn't saved either", "Порожнє значення теж не зберігається"), ['open opportunity "Contoso: 200 licences"', "clear estimatedvalue", "save"], { error: "cancelled" }),
        after("fixed", L("A good value is saved, and the message goes away", "Правильне значення зберігається, а повідомлення зникає"), ['open opportunity "Contoso: 200 licences"', "set estimatedvalue 500", "save"], { ok: true }, { field: "estimatedvalue", value: "$500.00", note: null }, { code: "clearNotification" }),
      ],
    }),
    lecture("lab-form-patterns", L("Server calls, lookups and debugging in form scripts", "Виклики сервера, lookup-поля та налагодження скриптів")),
    crmPractice({
      slug: "lab-form-webapi",
      title: L("Practice: Count on the server", "Практика: Порахуйте на сервері"),
      mode: "form",
      seed: "handler add account onload Contoso.Account.onLoad",
      demo: ['open account "Contoso"'],
      starter: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    const id = formContext.data.entity.getId().replace(/[{}]/g, "");   // "" for a new account

    // const result = await Xrm.WebApi.retrieveMultipleRecords("contact", "?$select=…&$filter=…");
    // result.entities.length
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
      "contact",
      "?$select=contactid&$filter=statecode eq 0 and _parentcustomerid_value eq " + id
    );
    formContext.ui.setFormNotification("Active contacts: " + result.entities.length, "INFO", "contacts");
  }
};
`,
      checks: [
        after("two", L("Contoso shows `Active contacts: 2`", "Contoso показує `Active contacts: 2`"), ['open account "Contoso"'], { notification: "Active contacts: 2" }),
        after("zero", L("Adventure Works shows `Active contacts: 0`", "Adventure Works показує `Active contacts: 0`"), ['open account "Adventure Works"'], { notification: "Active contacts: 0" }),
        after("new", L("A new account opens with no notification and no script error", "Новий акаунт відкривається без повідомлення й без помилки скрипту"), ["new account"], { notification: null }, { dialog: null }, { code: "Xrm\\.WebApi" }),
      ],
    }),
    crmPractice({
      slug: "lab-form-autofill",
      title: L("Practice: Fill in the primary contact", "Практика: Підставте основний контакт"),
      mode: "form",
      seed: "handler add opportunity onchange parentaccountid Contoso.Opportunity.onAccount",
      demo: ["new opportunity", "set parentaccountid Fabrikam"],
      starter: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  onAccount: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    const account = formContext.getAttribute("parentaccountid").getValue();   // null or [{ id, name, entityType }]

    // const row = await Xrm.WebApi.retrieveRecord("account", id, "?$select=_primarycontactid_value");
    // row["_primarycontactid_value"]                                              the contact's id or null
    // row["_primarycontactid_value@OData.Community.Display.V1.FormattedValue"]    the contact's name
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  onAccount: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    const account = formContext.getAttribute("parentaccountid").getValue();
    const contact = formContext.getAttribute("parentcontactid");
    if (!account) {
      contact.setValue(null);
      return;
    }
    const row = await Xrm.WebApi.retrieveRecord("account", account[0].id, "?$select=_primarycontactid_value");
    const id = row["_primarycontactid_value"];
    contact.setValue(id ? [{
      id: id,
      name: row["_primarycontactid_value@OData.Community.Display.V1.FormattedValue"],
      entityType: "contact"
    }] : null);
  }
};
`,
      checks: [
        after("fill", L("Choosing Fabrikam on a new opportunity fills in Maksym Kravets", "Вибір Fabrikam у новій угоді підставляє Maksym Kravets"), ["new opportunity", "set parentaccountid Fabrikam"], { field: "parentcontactid", value: "Maksym Kravets" }, { dialog: null }),
        after("none", L("Switching to Adventure Works, which has no primary contact, empties the contact", "Перехід на Adventure Works без основного контакту очищає контакт"), ["new opportunity", "set parentaccountid Fabrikam", 'set parentaccountid "Adventure Works"'], { field: "parentcontactid", value: null }, { dialog: null }, { code: "retrieveRecord" }),
        after("clear", L("Clearing the account empties the contact without a script error", "Очищення акаунта очищає контакт без помилки скрипту"), ['open opportunity "Contoso: 200 licences"', "clear parentaccountid"], { field: "parentcontactid", value: null }, { dialog: null }),
      ],
    }),
    crmPractice({
      slug: "lab-form-lookup",
      title: L("Practice: Filter a lookup", "Практика: Відфільтруйте lookup"),
      mode: "form",
      seed: "handler add opportunity onload Contoso.Opportunity.onLoad",
      demo: ['open opportunity "Contoso: 200 licences"'],
      starter: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();

    // control.addPreSearch(function () {
    //   control.addCustomFilter("<filter>…</filter>", "contact");
    // });
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const control = formContext.getControl("parentcontactid");
    control.addPreSearch(function () {
      const account = formContext.getAttribute("parentaccountid").getValue();
      if (!account) return;
      const id = account[0].id.replace(/[{}]/g, "");
      control.addCustomFilter('<filter><condition attribute="parentcustomerid" operator="eq" value="' + id + '" /></filter>', "contact");
    });
  }
};
`,
      checks: [
        after("contoso", L("For a Contoso deal, Contact offers only Olena Koval and Taras Melnyk", "Для угоди Contoso поле Contact пропонує лише Olena Koval і Taras Melnyk"), ['open opportunity "Contoso: 200 licences"'], { field: "parentcontactid", options: ["Olena Koval", "Taras Melnyk"] }),
        after("switch", L("After switching the account to Fabrikam: Maksym Kravets and Sofia Tkachenko", "Після зміни акаунта на Fabrikam: Maksym Kravets і Sofia Tkachenko"), ['open opportunity "Contoso: 200 licences"', "set parentaccountid Fabrikam"], { field: "parentcontactid", options: ["Maksym Kravets", "Sofia Tkachenko"] }),
        after("none", L("With no account, every active contact, and no script error", "Без акаунта — кожен активний контакт, без помилок скрипту"), ['open opportunity "Contoso: 200 licences"', "clear parentaccountid", 'set parentcontactid "Petro Hnatiuk"'], { ok: true }, { field: "parentcontactid", value: "Petro Hnatiuk" }, { dialog: null }, { code: "addCustomFilter" }),
      ],
    }),
    crmPractice({
      slug: "lab-form-options",
      title: L("Practice: Fewer options", "Практика: Менше варіантів"),
      mode: "form",
      seed: `handler add lead onload Contoso.Lead.onSource
handler add lead onchange leadsourcecode Contoso.Lead.onSource`,
      demo: ['open lead "Anna Marchenko"', "set leadsourcecode Partner"],
      starter: script("Lead", "onSource"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Lead = {
  onSource: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const fromPartner = formContext.getAttribute("leadsourcecode").getValue() === 3;
    const control = formContext.getControl("leadqualitycode");
    control.clearOptions();
    formContext.getAttribute("leadqualitycode").getOptions().forEach(function (option) {
      if (!(fromPartner && option.value === 3)) control.addOption(option);
    });
  }
};
`,
      checks: [
        after("partner", L("A lead from a Partner can be Hot or Warm, but not Cold", "Лід від Partner може бути Hot або Warm, але не Cold"), ['open lead "Anna Marchenko"', "set leadsourcecode Partner"], { field: "leadqualitycode", options: ["Hot", "Warm"] }),
        after("back", L("Changing the source back to Web returns all three", "Повернення до Web повертає всі три"), ['open lead "Anna Marchenko"', "set leadsourcecode Partner", "set leadsourcecode Web"], { field: "leadqualitycode", options: ["Hot", "Warm", "Cold"] }, { code: "addOption|removeOption" }),
        after("twice", L("Choosing Partner twice doesn't double the options", "Повторний вибір Partner не дублює варіантів"), ['open lead "Anna Marchenko"', "set leadsourcecode Partner", "set leadsourcecode Web", "set leadsourcecode Partner"], { field: "leadqualitycode", options: ["Hot", "Warm"] }),
      ],
    }),
    crmPractice({
      slug: "lab-form-debug",
      title: L("Practice: Repair a broken script", "Практика: Полагодьте зламаний скрипт"),
      mode: "form",
      seed: "handler add contact onload Contoso.Contact.onLoad",
      demo: ['open contact "Petro Hnatiuk"'],
      starter: `var Contoso = window.Contoso || {};
Contoso.Contact = {
  // Should show "Works at <company>" for a contact who has a company, and nothing for the others.
  onLoad: function () {
    var company = Xrm.Page.getAttribute("parentcustomerid").getValue();
    Xrm.Page.ui.setFormNotification("Works at " + company.name, "info", "company");
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Contact = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const company = formContext.getAttribute("parentcustomerid").getValue();
    if (company) {
      formContext.ui.setFormNotification("Works at " + company[0].name, "INFO", "company");
    }
  }
};
`,
      checks: [
        after("works", L("Taras Melnyk: `Works at Contoso`", "Taras Melnyk: `Works at Contoso`"), ['open contact "Taras Melnyk"'], { notification: "^Works at Contoso$", level: "INFO" }, { dialog: null }),
        after("nobody", L("Petro Hnatiuk, who has no company: no notification and no error", "Petro Hnatiuk без компанії: ні повідомлення, ні помилки"), ['open contact "Petro Hnatiuk"'], { notification: null }, { dialog: null }),
        check("modern", L("No deprecated `Xrm.Page`", "Без застарілого `Xrm.Page`"), { code: "Xrm\\.Page", not: true }, { code: "getFormContext" }),
      ],
    }),
    quiz("emulator-client-quiz", L("Form scripts in action check", "Перевірка: скрипти форм у дії"), [
      q("on-load-too", L("The Billing tab must depend on Relationship Type. Why is the same function registered both for OnLoad and for OnChange?", "Вкладка Billing має залежати від Relationship Type. Чому ту саму функцію реєструють і на OnLoad, і на OnChange?"), [
        L("OnChange doesn't run when the form opens", "OnChange не спрацьовує при відкритті форми"),
        L("OnChange only works after OnLoad has registered it", "OnChange працює, лише якщо його зареєстрував OnLoad"),
        L("To make the script run faster", "Щоб скрипт працював швидше"),
      ], "a", L("OnChange doesn't run when the form opens, so the first state needs OnLoad", "OnChange не спрацьовує при відкритті форми, тож початковий стан потребує OnLoad")),
      q("lookup-value", L("`getValue()` of the empty lookup `parentcustomerid` returns…", "`getValue()` порожнього lookup-поля `parentcustomerid` повертає…"), [
        L("an empty array `[]`", "порожній масив `[]`"),
        L("`null`", "`null`"),
        L("`\"\"`", "`\"\"`"),
      ], "b"),
      q("await-onsave", L("OnSave starts `await Xrm.WebApi.retrieveRecord(…)` and calls `preventDefault()` after it. Why is the record saved anyway?", "OnSave робить `await Xrm.WebApi.retrieveRecord(…)` і після нього викликає `preventDefault()`. Чому запис усе одно зберігається?"), [
        L("`preventDefault()` only works in OnLoad", "`preventDefault()` працює лише в OnLoad"),
        L("The Web API is slower than the form", "Web API повільніший за форму"),
        L("The handler returned before the answer came", "Обробник завершився до приходу відповіді"),
      ], "c", L("By the time the answer comes, the handler has already returned and the save is on its way", "Коли приходить відповідь, обробник уже завершився, і збереження триває")),
      q("null-control", L("`formContext.getControl(\"creditlimit\")` returns null on a form. What is the likely reason?", "`formContext.getControl(\"creditlimit\")` повертає null. Яка ймовірна причина?"), [
        L("The column is empty", "Стовпець порожній"),
        L("The column isn't on this form", "Стовпця немає на цій формі"),
        L("The field is hidden", "Поле приховане"),
      ], "b"),
      q("notify-clear", L("A field notification set by `setNotification` blocks…", "Повідомлення поля, встановлене через `setNotification`, блокує…"), [
        L("saving the form until it's cleared", "збереження форми, доки його не приберуть"),
        L("other scripts", "інші скрипти"),
        L("nothing, it's only text", "нічого, це лише текст"),
      ], "a"),
      q("set-value-change", L("A script calls `setValue` on a column that has an OnChange handler. What happens?", "Скрипт викликає `setValue` для стовпця з обробником OnChange. Що станеться?"), [
        L("The handler runs", "Обробник виконається"),
        L("The handler doesn't run", "Обробник не запускається"),
        L("An error: setValue isn't allowed there", "Помилка: setValue там заборонено"),
      ], "b", L("The handler doesn't run, unless the script also calls `fireOnChange()`", "Обробник не виконається, якщо скрипт не викличе ще й `fireOnChange()`")),
      q("server-truth", L("A form script refuses a credit limit above 100 000. Is the rule safe?", "Скрипт форми відхиляє кредитний ліміт понад 100 000. Чи надійне це правило?"), [
        L("Yes: nobody can save without the form", "Так: без форми ніхто не збереже"),
        L("No", "Ні"),
        L("Yes, if the script is in a managed solution", "Так, якщо скрипт у керованому рішенні"),
      ], "b", L("No: the Web API, imports and flows don't run form scripts, so a plug-in must repeat the rule", "Ні: Web API, імпорт і потоки не виконують скриптів форм, тож правило має повторити плагін")),
    ]),
  ],
};
