import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const dynamicsFormScriptsModule: ModuleDef = {
  slug: "dynamics-form-scripts",
  title: L("JavaScript in Dynamics 365 forms", "JavaScript у формах Dynamics 365"),
  slides: [
    lecture("form-script-patterns", L("Form scripts as JavaScript code", "Скрипти форм як JavaScript-код")),
    jsPractice({
      slug: "form-validation",
      title: L("Practice: Validate a form on change and on save", "Практика: Перевірка форми під час зміни та збереження"),
      starter: `var Contoso = Contoso || {};
Contoso.Contact = {
  isEmail(value) {
    return value.includes("@");
  },
  onEmailChange(ctx) {
    const value = ctx.getFormContext().getAttribute("emailaddress1").getValue();
    if (!this.isEmail(value)) console.log("bad e-mail");
  },
  onSave(ctx) {},
};

// --- a fake form: don't change the code below ---
function fakeForm(values) {
  const log = (...args) => console.log("  ", ...args);
  const form = {
    getAttribute: (name) => ({ getValue: () => values[name] ?? null, setValue: (v) => (values[name] = v) }),
    getControl: (name) => ({
      setNotification: (text, id) => log(\`\${name}: notification \${id} "\${text}"\`),
      clearNotification: (id) => log(\`\${name}: clear \${id}\`),
    }),
    ui: {
      setFormNotification: (text, level, id) => log(\`form: \${level} \${id} "\${text}"\`),
      clearFormNotification: (id) => log(\`form: clear \${id}\`),
    },
  };
  let prevented = false;
  const ctx = {
    getFormContext: () => form,
    getEventArgs: () => ({ preventDefault: () => (prevented = true), isDefaultPrevented: () => prevented }),
  };
  return { ctx, saved: () => !prevented };
}
const run = (label, handler, values) => {
  console.log(label);
  const { ctx, saved } = fakeForm(values);
  try {
    handler(ctx);
  } catch (e) {
    console.log("   crashed:", e.message);
  }
  return saved();
};
const { onEmailChange, onSave } = Contoso.Contact;
run("ann@contoso.com", onEmailChange, { emailaddress1: "ann@contoso.com" });
run("ann@contoso", onEmailChange, { emailaddress1: "ann@contoso" });
run("(empty)", onEmailChange, {});
console.log("saved:", run("save, no contacts", onSave, { fullname: "Ann" }));
console.log("saved:", run("save, phone only", onSave, { telephone1: "+380671234567" }));
`,
      solution: `var Contoso = Contoso || {};
Contoso.Contact = {
  isEmail(value) {
    return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value);
  },
  onEmailChange(ctx) {
    const form = ctx.getFormContext();
    const value = form.getAttribute("emailaddress1").getValue();
    const control = form.getControl("emailaddress1");
    if (value && !Contoso.Contact.isEmail(value)) control.setNotification("Check the e-mail", "email");
    else control.clearNotification("email");
  },
  onSave(ctx) {
    const form = ctx.getFormContext();
    const email = form.getAttribute("emailaddress1").getValue();
    const phone = form.getAttribute("telephone1").getValue();
    if (!email && !phone) {
      ctx.getEventArgs().preventDefault();
      form.ui.setFormNotification("Add an e-mail or a phone", "ERROR", "contact");
    } else {
      form.ui.clearFormNotification("contact");
    }
  },
};

// --- a fake form: don't change the code below ---
function fakeForm(values) {
  const log = (...args) => console.log("  ", ...args);
  const form = {
    getAttribute: (name) => ({ getValue: () => values[name] ?? null, setValue: (v) => (values[name] = v) }),
    getControl: (name) => ({
      setNotification: (text, id) => log(\`\${name}: notification \${id} "\${text}"\`),
      clearNotification: (id) => log(\`\${name}: clear \${id}\`),
    }),
    ui: {
      setFormNotification: (text, level, id) => log(\`form: \${level} \${id} "\${text}"\`),
      clearFormNotification: (id) => log(\`form: clear \${id}\`),
    },
  };
  let prevented = false;
  const ctx = {
    getFormContext: () => form,
    getEventArgs: () => ({ preventDefault: () => (prevented = true), isDefaultPrevented: () => prevented }),
  };
  return { ctx, saved: () => !prevented };
}
const run = (label, handler, values) => {
  console.log(label);
  const { ctx, saved } = fakeForm(values);
  try {
    handler(ctx);
  } catch (e) {
    console.log("   crashed:", e.message);
  }
  return saved();
};
const { onEmailChange, onSave } = Contoso.Contact;
run("ann@contoso.com", onEmailChange, { emailaddress1: "ann@contoso.com" });
run("ann@contoso", onEmailChange, { emailaddress1: "ann@contoso" });
run("(empty)", onEmailChange, {});
console.log("saved:", run("save, no contacts", onSave, { fullname: "Ann" }));
console.log("saved:", run("save, phone only", onSave, { telephone1: "+380671234567" }));
`,
      expectedOutput: "ann@contoso.com\n   emailaddress1: clear email\nann@contoso\n   emailaddress1: notification email \"Check the e-mail\"\n(empty)\n   emailaddress1: clear email\nsave, no contacts\n   form: ERROR contact \"Add an e-mail or a phone\"\nsaved: false\nsave, phone only\n   form: clear contact\nsaved: true\n",
    }),
    jsPractice({
      slug: "form-webapi",
      title: L("Practice: Load related data on form load", "Практика: Завантаження пов'язаних даних під час відкриття форми"),
      starter: `var Contoso = Contoso || {};
Contoso.Opportunity = {
  async onLoad(ctx) {
    const form = ctx.getFormContext();
    const account = form.getAttribute("parentaccountid").getValue();
    const record = await Xrm.WebApi.retrieveRecord("account", account.id, "?$select=creditlimit");
    form.getAttribute("budgetamount").setValue(record.creditlimit);
  },
};

// --- fakes: don't change the code below ---
const records = {
  "account/A1": { creditlimit: 50000 },
  "contact/C1": { emailaddress1: "ann@contoso.com" },
};
let active = 0;
let peak = 0;
const Xrm = {
  WebApi: {
    async retrieveRecord(entity, id, options) {
      active++;
      peak = Math.max(peak, active);
      console.log("   GET", entity, id, options);
      await new Promise((r) => setTimeout(r, 10));
      active--;
      const record = records[\`\${entity}/\${id}\`];
      if (!record) throw new Error(\`\${entity} \${id} not found\`);
      return record;
    },
  },
};
function fakeForm(values) {
  const form = {
    getAttribute: (name) => ({
      getValue: () => values[name] ?? null,
      setValue: (v) => console.log(\`   set \${name} = \${v}\`),
    }),
    ui: { setFormNotification: (text, level, id) => console.log(\`   \${level} \${id}: \${text}\`) },
  };
  return { getFormContext: () => form };
}
const lookup = (entityType, id) => [{ entityType, id, name: id }];
const { onLoad } = Contoso.Opportunity;
for (const [label, values] of [
  ["both", { parentaccountid: lookup("account", "{A1}"), parentcontactid: lookup("contact", "{C1}") }],
  ["contact only", { parentcontactid: lookup("contact", "C1") }],
  ["missing account", { parentaccountid: lookup("account", "{X9}"), parentcontactid: lookup("contact", "C1") }],
  ["nothing", {}],
]) {
  console.log(label);
  peak = 0;
  await onLoad(fakeForm(values)).catch((e) => console.log("   escaped:", e.message));
  console.log("   at the same time:", peak);
}
`,
      solution: `var Contoso = Contoso || {};
Contoso.Opportunity = {
  idOf(lookupValue) {
    return lookupValue?.[0]?.id.replace(/[{}]/g, "") ?? null;
  },

  async onLoad(ctx) {
    const form = ctx.getFormContext();
    const { idOf } = Contoso.Opportunity;
    const accountId = idOf(form.getAttribute("parentaccountid").getValue());
    const contactId = idOf(form.getAttribute("parentcontactid").getValue());

    try {
      const [account, contact] = await Promise.all([
        accountId ? Xrm.WebApi.retrieveRecord("account", accountId, "?$select=creditlimit") : null,
        contactId ? Xrm.WebApi.retrieveRecord("contact", contactId, "?$select=emailaddress1") : null,
      ]);
      if (account) form.getAttribute("budgetamount").setValue(account.creditlimit);
      if (contact) form.ui.setFormNotification(\`Contact: \${contact.emailaddress1}\`, "INFO", "contact");
    } catch {
      form.ui.setFormNotification("Couldn't load related data", "WARNING", "related");
    }
  },
};

// --- fakes: don't change the code below ---
const records = {
  "account/A1": { creditlimit: 50000 },
  "contact/C1": { emailaddress1: "ann@contoso.com" },
};
let active = 0;
let peak = 0;
const Xrm = {
  WebApi: {
    async retrieveRecord(entity, id, options) {
      active++;
      peak = Math.max(peak, active);
      console.log("   GET", entity, id, options);
      await new Promise((r) => setTimeout(r, 10));
      active--;
      const record = records[\`\${entity}/\${id}\`];
      if (!record) throw new Error(\`\${entity} \${id} not found\`);
      return record;
    },
  },
};
function fakeForm(values) {
  const form = {
    getAttribute: (name) => ({
      getValue: () => values[name] ?? null,
      setValue: (v) => console.log(\`   set \${name} = \${v}\`),
    }),
    ui: { setFormNotification: (text, level, id) => console.log(\`   \${level} \${id}: \${text}\`) },
  };
  return { getFormContext: () => form };
}
const lookup = (entityType, id) => [{ entityType, id, name: id }];
const { onLoad } = Contoso.Opportunity;
for (const [label, values] of [
  ["both", { parentaccountid: lookup("account", "{A1}"), parentcontactid: lookup("contact", "{C1}") }],
  ["contact only", { parentcontactid: lookup("contact", "C1") }],
  ["missing account", { parentaccountid: lookup("account", "{X9}"), parentcontactid: lookup("contact", "C1") }],
  ["nothing", {}],
]) {
  console.log(label);
  peak = 0;
  await onLoad(fakeForm(values)).catch((e) => console.log("   escaped:", e.message));
  console.log("   at the same time:", peak);
}
`,
      expectedOutput: "both\n   GET account A1 ?$select=creditlimit\n   GET contact C1 ?$select=emailaddress1\n   set budgetamount = 50000\n   INFO contact: Contact: ann@contoso.com\n   at the same time: 2\ncontact only\n   GET contact C1 ?$select=emailaddress1\n   INFO contact: Contact: ann@contoso.com\n   at the same time: 1\nmissing account\n   GET account X9 ?$select=creditlimit\n   GET contact C1 ?$select=emailaddress1\n   WARNING related: Couldn't load related data\n   at the same time: 2\nnothing\n   at the same time: 0\n",
    }),
    jsPractice({
      slug: "form-rules",
      title: L("Practice: Business rules as pure functions", "Практика: Бізнес-правила як чисті функції"),
      starter: `function opportunityRules(values) {
  return { required: [], disabled: [], notifications: [] };
}

const today = "2026-12-12";
const cases = [
  { statuscode: "open", estimatedvalue: 150000, closedate: "2026-12-01", discountpercentage: 35, today },
  { statuscode: "won", estimatedvalue: 90000, closedate: "2026-11-01", discountpercentage: 0, today },
  { statuscode: "open", estimatedvalue: 100000, closedate: "2026-12-12", today },
  { statuscode: "lost", estimatedvalue: null, closedate: null, discountpercentage: 31, today },
];
for (const values of cases) console.log(opportunityRules(values));
`,
      solution: `function opportunityRules({ statuscode, estimatedvalue, closedate, discountpercentage, today }) {
  const required = [];
  const disabled = [];
  const notifications = [];

  if (estimatedvalue > 100000) required.push("approvername");
  if (statuscode === "won" || statuscode === "lost") disabled.push("estimatedvalue", "closedate");
  if (statuscode === "open" && closedate && closedate < today) notifications.push("The close date has passed");
  if (discountpercentage > 30) notifications.push("A discount over 30% needs a manager");

  return { required: required.sort(), disabled: disabled.sort(), notifications: notifications.sort() };
}

const today = "2026-12-12";
const cases = [
  { statuscode: "open", estimatedvalue: 150000, closedate: "2026-12-01", discountpercentage: 35, today },
  { statuscode: "won", estimatedvalue: 90000, closedate: "2026-11-01", discountpercentage: 0, today },
  { statuscode: "open", estimatedvalue: 100000, closedate: "2026-12-12", today },
  { statuscode: "lost", estimatedvalue: null, closedate: null, discountpercentage: 31, today },
];
for (const values of cases) console.log(opportunityRules(values));
`,
      expectedOutput: "{\n  required: [ 'approvername' ],\n  disabled: [],\n  notifications: [ 'A discount over 30% needs a manager', 'The close date has passed' ]\n}\n{\n  required: [],\n  disabled: [ 'closedate', 'estimatedvalue' ],\n  notifications: []\n}\n{ required: [], disabled: [], notifications: [] }\n{\n  required: [],\n  disabled: [ 'closedate', 'estimatedvalue' ],\n  notifications: [ 'A discount over 30% needs a manager' ]\n}\n",
    }),
    quiz("dynamics-js-quiz", L("Quiz: JavaScript in Dynamics forms", "Квіз: JavaScript у формах Dynamics"), [
      q(
        "context",
        L("Where should a form script take the form from?", "Звідки скрипт форми має брати форму?"),
        [
          L("From `document.forms[0]`", "Із `document.forms[0]`"),
          L("From `window.form`", "Із `window.form`"),
          L("From `Xrm.Page`", "Із `Xrm.Page`"),
          L("From `getFormContext()`", "Із `getFormContext()`"),
        ],
        "d",
        L("From `executionContext.getFormContext()`", "Із `executionContext.getFormContext()`"),
      ),
      q(
        "namespace",
        L("Why put handlers into an object such as `Contoso.Account`?", "Навіщо класти обробники в об'єкт на зразок `Contoso.Account`?"),
        [
          L("Objects can't be minified", "Об'єкти не можна мініфікувати"),
          L("It makes the code run faster", "Код працює швидше"),
          L("The platform requires classes", "Платформа вимагає класів"),
          L("Global names could collide", "Глобальні імена зіткнулися б"),
        ],
        "d",
        L("All scripts of a form share one global scope, and names would collide", "Усі скрипти форми ділять одну глобальну область, і імена зіткнулися б"),
      ),
      q(
        "this-handler",
        L("A handler uses `this.helper()`, and it fails with \"Cannot read properties of undefined\". Why?", "Обробник викликає `this.helper()` і падає з «Cannot read properties of undefined». Чому?"),
        [
          L("The handler has no execution context", "В обробника немає контексту виконання"),
          L("Objects can't have methods in Dynamics", "У Dynamics в об'єктів не може бути методів"),
          L("`helper` must be asynchronous", "`helper` має бути асинхронним"),
          L("The call loses `this`", "Виклик губить `this`"),
        ],
        "d",
        L("The platform calls the function without its object, so `this` is lost", "Платформа викликає функцію без її об'єкта, тож `this` губиться"),
      ),
      q(
        "lookup",
        L("What does `getValue()` of a lookup field return?", "Що повертає `getValue()` lookup-поля?"),
        [
          L("An array or `null`", "Масив або `null`"),
          L("The id as a string", "Id рядком"),
          L("The name of the record", "Назву запису"),
          L("A promise", "Проміс"),
        ],
        "a",
        L("An array of objects with `id`, `name` and `entityType`, or `null`", "Масив об'єктів з `id`, `name` та `entityType` або `null`"),
      ),
      q(
        "cancel-save",
        L("How do you stop a record from being saved in OnSave?", "Як не дати запису зберегтися в OnSave?"),
        [
          L("`throw new Error()`", "`throw new Error()`"),
          L("`getEventArgs().preventDefault()`", "`getEventArgs().preventDefault()`"),
          L("`return false`", "`return false`"),
          L("`event.stopPropagation()`", "`event.stopPropagation()`"),
        ],
        "b",
        L("`executionContext.getEventArgs().preventDefault()`", "`executionContext.getEventArgs().preventDefault()`"),
      ),
      q(
        "two-requests",
        L("A form needs an account and a contact, which don't depend on each other. How should they be loaded?", "Форма потребує облікового запису й контакту, незалежних один від одного. Як їх завантажити?"),
        [
          L("One after the other with `await`", "Один за одним через `await`"),
          L("At the same time with `Promise.all`", "Одночасно через `Promise.all`"),
          L("Through `setTimeout`", "Через `setTimeout`"),
          L("With a synchronous request", "Синхронним запитом"),
        ],
        "b",
      ),
      q(
        "pure-rules",
        L("Why keep form logic in pure functions?", "Навіщо тримати логіку форми в чистих функціях?"),
        [
          L("Dynamics accepts only pure functions", "Dynamics приймає лише чисті функції"),
          L("They don't need a namespace", "Їм не потрібен простір імен"),
          L("They are tested without the platform", "Їх можна перевірити без платформи"),
          L("The platform runs them faster", "Платформа виконує їх швидше"),
        ],
        "c",
        L("They can be tested in a second without the platform", "Їх можна перевірити за секунду без платформи"),
      ),
    ]),
  ],
};
