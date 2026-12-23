import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz } from "./emulator-shared";

const script = (table: string, fn: string, isAsync = false) => `var Contoso = window.Contoso || {};
Contoso.${table} = {
  ${fn}: ${isAsync ? "async " : ""}function (executionContext) {
    const formContext = executionContext.getFormContext();

  }
};
`;

/** CRM emulator gym: form scripts from real projects. */
export const emulatorGymClientModule: ModuleDef = {
  slug: "crm-emulator-gym-client",
  title: L("CRM emulator gym: everyday form scripts", "Тренажер CRM: щоденні скрипти форм"),
  slides: [
    lecture("gym-form-recipes", L("Ten form script recipes", "Десять рецептів для скриптів форм")),
    crmPractice({
      slug: "gym-form-type",
      title: L("Practice: New or existing?", "Практика: Новий чи наявний?"),
      mode: "form",
      seed: "handler add account onload Contoso.Account.onLoad",
      demo: ["new account"],
      starter: script("Account", "onLoad"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const isNew = formContext.ui.getFormType() === 1;
    formContext.ui.tabs.get("ADMIN_TAB").setVisible(!isNew);
    if (isNew) formContext.getAttribute("customertypecode").setValue(8);
  }
};
`,
      checks: [
        after("new", L("A new account starts as a Prospect", "Новий акаунт починається як Prospect"), ["new account"], { field: "customertypecode", value: "Prospect" }, { dialog: null }),
        after("tab", L("…and has no Administration tab", "…і не має вкладки Administration"), ["new account"], { area: "ADMIN_TAB", visible: false }),
        after("old", L("Contoso stays a Customer and keeps the tab", "Contoso лишається клієнтом (Customer) і зберігає вкладку"), ['open account "Contoso"'], { field: "customertypecode", value: "Customer" }, { area: "ADMIN_TAB", visible: true }, { dialog: null }, { code: "getFormType" }),
      ],
    }),
    crmPractice({
      slug: "gym-form-section",
      title: L("Practice: Show the outcome of closed deals", "Практика: Показуйте результат закритих угод"),
      mode: "form",
      seed: "handler add opportunity onload Contoso.Opportunity.onLoad",
      demo: ['open opportunity "Contoso: 200 licences"'],
      starter: script("Opportunity", "onLoad"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const closed = formContext.getAttribute("statecode").getValue() !== 0;
    formContext.ui.tabs.get("SUMMARY_TAB").sections.get("OUTCOME").setVisible(closed);
  }
};
`,
      checks: [
        after("open", L("The open deal `Contoso: 200 licences` hides the section Outcome", "Відкрита угода `Contoso: 200 licences` ховає секцію Outcome"), ['open opportunity "Contoso: 200 licences"'], { area: "SUMMARY_TAB/OUTCOME", visible: false }),
        after("won", L("The won deal `Contoso: training` shows it", "Виграна угода `Contoso: training` її показує"), ['open opportunity "Contoso: training"'], { area: "SUMMARY_TAB/OUTCOME", visible: true }, { dialog: null }, { code: "sections" }),
        after("rest", L("The rest of the tab is always there", "Решта вкладки є завжди"), ['open opportunity "Contoso: 200 licences"'], { area: "SUMMARY_TAB/SALES", visible: true }, { area: "SUMMARY_TAB/OUTCOME", visible: false }),
      ],
    }),
    crmPractice({
      slug: "gym-form-calc",
      title: L("Practice: A live calculation", "Практика: Обчислення наживо"),
      mode: "form",
      seed: `handler add opportunity onload Contoso.Opportunity.weigh
handler add opportunity onchange estimatedvalue Contoso.Opportunity.weigh
handler add opportunity onchange closeprobability Contoso.Opportunity.weigh`,
      demo: ['open opportunity "Contoso: 200 licences"'],
      starter: script("Opportunity", "weigh"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Opportunity = {
  weigh: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const value = formContext.getAttribute("estimatedvalue").getValue();
    const chance = formContext.getAttribute("closeprobability").getValue();
    if (value === null || chance === null) {
      formContext.ui.clearFormNotification("weighted");
      return;
    }
    formContext.ui.setFormNotification("Weighted value: " + (value * chance) / 100, "INFO", "weighted");
  }
};
`,
      checks: [
        after("load", L("`Contoso: 200 licences` opens with `Weighted value: 84000`", "`Contoso: 200 licences` відкривається з `Weighted value: 84000`"), ['open opportunity "Contoso: 200 licences"'], { notification: "^Weighted value: 84000$", level: "INFO" }),
        after("change", L("At a probability of 50 it becomes 60000", "За ймовірності 50 стає 60000"), ['open opportunity "Contoso: 200 licences"', "set closeprobability 50"], { notification: "^Weighted value: 60000$" }),
        after("gone", L("Clearing the value removes the notification", "Очищення суми прибирає повідомлення"), ['open opportunity "Contoso: 200 licences"', "clear estimatedvalue"], { notification: null }, { dialog: null }, { code: "setFormNotification" }),
        after("zero", L("A probability of 0 gives 0, not an empty form", "Імовірність 0 дає 0, а не порожню форму"), ['open opportunity "Contoso: 200 licences"', "set closeprobability 0"], { notification: "^Weighted value: 0$" }),
      ],
    }),
    crmPractice({
      slug: "gym-form-phone",
      title: L("Practice: Clean up the phone", "Практика: Приведіть телефон до ладу"),
      mode: "form",
      seed: "handler add account onchange telephone1 Contoso.Account.onPhone",
      demo: ['open account "Contoso"', 'set telephone1 "(044) 555-66-77"'],
      starter: script("Account", "onPhone"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onPhone: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const phone = formContext.getAttribute("telephone1");
    const control = formContext.getControl("telephone1");
    control.clearNotification("phone");
    if (!phone.getValue()) return;

    let digits = phone.getValue().replace(/\\D/g, "");
    if (digits.length === 10 && digits[0] === "0") digits = "38" + digits;
    if (/^380\\d{9}$/.test(digits)) phone.setValue("+" + digits);
    else control.setNotification("Use the format +380XXXXXXXXX", "phone");
  }
};
`,
      checks: [
        after("local", L("`(044) 555-66-77` becomes `+380445556677`", "`(044) 555-66-77` стає `+380445556677`"), ['open account "Contoso"', 'set telephone1 "(044) 555-66-77"'], { field: "telephone1", value: "+380445556677", note: null }),
        after("full", L("`+380 44 555 66 77` becomes `+380445556677`", "`+380 44 555 66 77` стає `+380445556677`"), ['open account "Contoso"', 'set telephone1 "+380 44 555 66 77"'], { field: "telephone1", value: "+380445556677", note: null }),
        after("bad", L("`12345` stays, and the field shows a message", "`12345` лишається, а поле показує повідомлення"), ['open account "Contoso"', "set telephone1 12345"], { field: "telephone1", value: "12345", note: "\\w" }),
        after("fixed", L("A good number removes the message", "Правильний номер прибирає повідомлення"), ['open account "Contoso"', "set telephone1 12345", "set telephone1 0445556677"], { field: "telephone1", value: "+380445556677", note: null }),
        after("empty", L("Clearing the phone is fine", "Телефон можна очистити"), ['open account "Contoso"', "clear telephone1"], { field: "telephone1", value: null, note: null }, { dialog: null }, { code: "setNotification" }),
      ],
    }),
    crmPractice({
      slug: "gym-form-lock",
      title: L("Practice: Freeze the form", "Практика: Заморозьте форму"),
      mode: "form",
      seed: `handler add account onload Contoso.Account.freeze
handler add account onchange creditonhold Contoso.Account.freeze`,
      demo: ['open account "Alpine Ski House"'],
      starter: script("Account", "freeze"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  freeze: function (executionContext) {
    const formContext = executionContext.getFormContext();
    const onHold = formContext.getAttribute("creditonhold").getValue() === true;
    formContext.ui.controls.forEach(function (control) {
      if (control.getName() !== "creditonhold") control.setDisabled(onHold);
    });
  }
};
`,
      checks: [
        after("frozen", L("On Alpine Ski House, which is on hold, the phone and the revenue are locked", "В Alpine Ski House, що на утриманні, телефон і дохід заблоковано"), ['open account "Alpine Ski House"'], { field: "telephone1", disabled: true }, { field: "revenue", disabled: true }),
        after("switch", L("Credit Hold itself stays open", "Саме поле Credit Hold лишається доступним"), ['open account "Alpine Ski House"'], { field: "creditonhold", disabled: false }, { field: "telephone1", disabled: true }),
        after("thaw", L("Turning the hold off unlocks the form", "Вимкнення утримання розблоковує форму"), ['open account "Alpine Ski House"', "set creditonhold No"], { field: "telephone1", disabled: false }, { field: "revenue", disabled: false }, { code: "setDisabled" }),
        after("free", L("Contoso isn't locked", "Contoso не заблоковано"), ['open account "Contoso"'], { field: "telephone1", disabled: false }, { dialog: null }, { code: "setDisabled" }),
      ],
    }),
    lecture("gym-form-users", L("Dialogs, users and errors", "Діалоги, користувачі та помилки")),
    crmPractice({
      slug: "gym-form-confirm",
      title: L("Practice: Are you sure?", "Практика: Ви впевнені?"),
      mode: "form",
      seed: "handler add account onchange creditonhold Contoso.Account.onHold",
      demo: ['open account "Contoso"', "answer no", "set creditonhold Yes"],
      starter: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onHold: async function (executionContext) {
    const formContext = executionContext.getFormContext();

    // const result = await Xrm.Navigation.openConfirmDialog({ title: "…", text: "…" });
    // result.confirmed is true or false
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onHold: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    const hold = formContext.getAttribute("creditonhold");
    if (!hold.getValue()) return;
    const result = await Xrm.Navigation.openConfirmDialog({ title: "Credit hold", text: "Stop all orders of this customer?" });
    if (!result.confirmed) hold.setValue(false);
  }
};
`,
      checks: [
        after("ask", L("Turning Credit Hold on asks for confirmation", "Увімкнення Credit Hold просить підтвердження"), ['open account "Contoso"', "set creditonhold Yes"], { dialog: "OK" }),
        after("yes", L("OK keeps it on", "OK лишає його ввімкненим"), ['open account "Contoso"', "answer yes", "set creditonhold Yes"], { field: "creditonhold", value: "Yes" }, { dialog: "OK" }),
        after("no", L("Cancel turns it off again", "Cancel вимикає його знову"), ['open account "Contoso"', "answer no", "set creditonhold Yes"], { field: "creditonhold", value: "No" }, { dialog: "Cancel" }),
        after("off", L("Turning it off asks nothing", "Вимкнення нічого не питає"), ['open account "Alpine Ski House"', "set creditonhold No"], { field: "creditonhold", value: "No" }, { dialog: null }, { code: "openConfirmDialog" }),
      ],
    }),
    crmPractice({
      slug: "gym-form-roles",
      title: L("Practice: A tab for managers", "Практика: Вкладка для менеджерів"),
      mode: "form",
      seed: "handler add account onload Contoso.Account.onLoad",
      demo: ['runas "Roman Petrenko"', 'open account "Contoso"'],
      starter: script("Account", "onLoad"),
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    let allowed = false;
    Xrm.Utility.getGlobalContext().userSettings.roles.forEach(function (role) {
      if (role.name === "Sales Manager" || role.name === "System Administrator") allowed = true;
    });
    formContext.ui.tabs.get("BILLING_TAB").setVisible(allowed);
  }
};
`,
      checks: [
        after("roman", L("The salesperson Roman doesn't see the Billing tab", "Продавець Roman не бачить вкладки Billing"), ['runas "Roman Petrenko"', 'open account "Contoso"'], { area: "BILLING_TAB", visible: false }),
        after("viktor", L("The manager Viktor does", "Менеджер Viktor бачить"), ['runas "Viktor Hrytsenko"', 'open account "Contoso"'], { area: "BILLING_TAB", visible: true }, { dialog: null }, { code: "roles" }),
        after("nina", L("So does the administrator", "Як і адміністратор"), ['open account "Contoso"'], { area: "BILLING_TAB", visible: true }, { dialog: null }, { code: "roles" }),
      ],
    }),
    crmPractice({
      slug: "gym-form-create",
      title: L("Practice: Create a record from a form", "Практика: Створіть запис із форми"),
      mode: "form",
      seed: "handler add account onchange creditonhold Contoso.Account.onHold",
      demo: ['open account "Contoso"', "set creditonhold Yes", "view tasks"],
      starter: script("Account", "onHold", true),
      solution: `var Contoso = window.Contoso || {};
Contoso.Account = {
  onHold: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    if (!formContext.getAttribute("creditonhold").getValue()) return;
    const id = formContext.data.entity.getId().replace(/[{}]/g, "");
    if (!id) return;
    await Xrm.WebApi.createRecord("task", {
      subject: "Check the payments",
      prioritycode: 2,
      "regardingobjectid_account_task@odata.bind": "/accounts(" + id + ")"
    });
  }
};
`,
      checks: [
        after("task", L("Putting Contoso on hold creates a High task `Check the payments` that regards it", "Увімкнення утримання Contoso створює завдання High `Check the payments`, що її стосується"), ['open account "Contoso"', "set creditonhold Yes"], { record: "task", where: { subject: "Check the payments", regardingobjectid: "Contoso", prioritycode: "High" }, count: 1 }, { dialog: null }),
        after("off", L("Taking the hold off creates nothing", "Вимкнення утримання нічого не створює"), ['open account "Alpine Ski House"', "set creditonhold No"], { record: "task", count: 3 }, { dialog: null }, { code: "createRecord" }),
        after("new", L("A new account, which has no id yet, causes no error", "Новий акаунт, що ще не має id, не спричиняє помилки"), ["new account", "set creditonhold Yes"], { dialog: null }, { record: "task", count: 3 }, { code: "createRecord" }),
      ],
    }),
    crmPractice({
      slug: "gym-form-errors",
      title: L("Practice: Fail politely", "Практика: Падайте чемно"),
      mode: "form",
      seed: `handler add contact onload Contoso.Contact.onLoad
open contact "Maksym Kravets"
share "Roman Petrenko" read`,
      demo: ['runas "Roman Petrenko"', 'open contact "Maksym Kravets"'],
      starter: `var Contoso = window.Contoso || {};
Contoso.Contact = {
  // Roman may see Maksym Kravets, but not his company: the script breaks for him.
  onLoad: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    const company = formContext.getAttribute("parentcustomerid").getValue();
    const account = await Xrm.WebApi.retrieveRecord("account", company[0].id, "?$select=telephone1");
    formContext.ui.setFormNotification("Company phone: " + account.telephone1, "INFO", "phone");
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Contact = {
  onLoad: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    const company = formContext.getAttribute("parentcustomerid").getValue();
    if (!company) return;
    try {
      const account = await Xrm.WebApi.retrieveRecord("account", company[0].id, "?$select=telephone1");
      formContext.ui.setFormNotification("Company phone: " + account.telephone1, "INFO", "phone");
    } catch (error) {
      console.error(error.message);
      formContext.ui.setFormNotification("The company phone isn't available", "WARNING", "phone");
    }
  }
};
`,
      checks: [
        after("works", L("The administrator sees `Company phone: +380 32 222 2222` on Maksym Kravets", "Адміністратор бачить `Company phone: +380 32 222 2222` у Maksym Kravets"), ['open contact "Maksym Kravets"'], { notification: "Company phone: \\+380 32 222 2222", level: "INFO" }),
        after("polite", L("Roman sees a WARNING instead of a script error", "Roman бачить WARNING замість помилки скрипту"), ['runas "Roman Petrenko"', 'open contact "Maksym Kravets"'], { notification: "\\w", level: "WARNING" }, { dialog: null }),
        after("none", L("Petro Hnatiuk, who has no company, opens in silence", "Petro Hnatiuk без компанії відкривається мовчки"), ['open contact "Petro Hnatiuk"'], { notification: null }, { dialog: null }),
      ],
    }),
    quiz("gym-client-quiz", L("Form script recipes check", "Перевірка: рецепти скриптів"), [
      q("form-type", L("What does `formContext.ui.getFormType() === 1` mean?", "Що означає `formContext.ui.getFormType() === 1`?"), [
        L("The form is read-only", "Форма лише для читання"),
        L("The user is creating a new record", "Користувач створює новий запис"),
        L("It's the first form of the app", "Це перша форма застосунку"),
      ], "b"),
      q("zero-null", L("`if (!value) return;` guards a calculation with a number column. What goes wrong?", "`if (!value) return;` охороняє обчислення з числовим стовпцем. Що піде не так?"), [
        L("Zero is treated like an empty value", "Нуль сприйметься як порожнє значення"),
        L("Negative numbers are skipped", "Від'ємні числа пропускаються"),
        L("Nothing", "Нічого"),
      ], "a"),
      q("roles-hide", L("A script hides the Billing tab from salespeople. Is the credit limit protected?", "Скрипт ховає вкладку Billing від продавців. Чи захищено кредитний ліміт?"), [
        L("Yes", "Так"),
        L("No", "Ні"),
        L("Yes, if the script is minified", "Так, якщо скрипт мініфіковано"),
      ], "b", L("No: they can still read it through the Web API, views and exports. Use column security", "Ні: його видно через Web API, подання та експорт. Потрібна безпека стовпців")),
      q("role-name", L("What is fragile about checking roles by name in a script?", "Що ненадійного в перевірці ролей за назвою у скрипті?"), [
        L("Names can't be read", "Назви не можна прочитати"),
        L("Names change", "Назви змінюються"),
        L("Nothing", "Нічого"),
      ], "b", L("A role may be renamed or translated, and its id differs between business units", "Роль можуть перейменувати чи перекласти, а id різний у різних підрозділах")),
      q("notification-id", L("Why does `setFormNotification` take an id?", "Навіщо `setFormNotification` приймає id?"), [
        L("To clear that very one later", "Щоб потім прибрати саме його"),
        L("For the audit log", "Для журналу аудиту"),
        L("It's the id of the record", "Це id запису"),
      ], "a", L("To replace or clear that very notification later", "Щоб згодом замінити або прибрати саме це повідомлення")),
      q("change-loop", L("OnChange of the phone calls `setValue` on the phone. Is that an endless loop?", "OnChange телефону викликає `setValue` для телефону. Це нескінченний цикл?"), [
        L("Yes", "Так"),
        L("No", "Ні"),
      ], "b", L("No: setValue from a script doesn't fire OnChange", "Ні: setValue зі скрипту не запускає OnChange")),
      q("catch", L("What should the `catch` of a failed Web API call do?", "Що має робити `catch` невдалого виклику Web API?"), [
        L("Stay empty, so that nobody is disturbed", "Бути порожнім, щоб нікого не турбувати"),
        L("Tell the user something useful and log the details", "Сказати користувачу щось корисне й записати деталі"),
        L("Repeat the call until it works", "Повторювати виклик, доки не вдасться"),
      ], "b"),
    ]),
    crmPractice({
      slug: "gym-form-wizard",
      title: L("Practice: A helpful contact form", "Практика: Корисна форма контакту"),
      mode: "form",
      maxScore: 8,
      seed: `handler add contact onload Contoso.Contact.onLoad
handler add contact onchange parentcustomerid Contoso.Contact.onCompany`,
      demo: ["new contact", "set parentcustomerid Fabrikam"],
      starter: `var Contoso = window.Contoso || {};
Contoso.Contact = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    // a new contact: preferredcontactmethodcode = Email (2)
  },

  onCompany: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    // City from the company, if the contact's city is empty
    // A warning when the company is on credit hold
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Contact = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    if (formContext.ui.getFormType() === 1) formContext.getAttribute("preferredcontactmethodcode").setValue(2);
  },

  onCompany: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    formContext.ui.clearFormNotification("hold");
    const company = formContext.getAttribute("parentcustomerid").getValue();
    if (!company) return;
    const account = await Xrm.WebApi.retrieveRecord("account", company[0].id, "?$select=address1_city,creditonhold");
    const city = formContext.getAttribute("address1_city");
    if (!city.getValue()) city.setValue(account.address1_city);
    if (account.creditonhold) formContext.ui.setFormNotification(company[0].name + " is on credit hold", "WARNING", "hold");
  }
};
`,
      checks: [
        after("method", L("A new contact prefers Email", "Новий контакт має спосіб Email"), ["new contact"], { field: "preferredcontactmethodcode", value: "Email" }),
        after("existing", L("An existing contact isn't changed", "Наявний контакт не змінюється"), ['open contact "Taras Melnyk"'], { field: "preferredcontactmethodcode", value: null }, { dialog: null }, { code: "getFormType" }),
        after("city", L("Choosing Fabrikam fills in the city Lviv", "Вибір Fabrikam підставляє місто Lviv"), ["new contact", "set parentcustomerid Fabrikam"], { field: "address1_city", value: "Lviv" }, { dialog: null }),
        after("keep", L("A city that was typed stays", "Введене місто лишається"), ["new contact", "set address1_city Poltava", "set parentcustomerid Fabrikam"], { field: "address1_city", value: "Poltava" }, { code: "address1_city" }),
        after("warn", L("Choosing Alpine Ski House warns about the `credit hold`", "Вибір Alpine Ski House попереджає про `credit hold`"), ["new contact", 'set parentcustomerid "Alpine Ski House"'], { notification: "credit hold", level: "WARNING" }),
        after("gone", L("Switching to Fabrikam removes the warning", "Перехід на Fabrikam прибирає попередження"), ["new contact", 'set parentcustomerid "Alpine Ski House"', "set parentcustomerid Fabrikam"], { notification: null }, { dialog: null }, { code: "setFormNotification" }),
        check("server", L("The data comes from `Xrm.WebApi`", "Дані надходять через `Xrm.WebApi`"), { code: "Xrm\\.WebApi" }),
      ],
    }),
  ],
};
