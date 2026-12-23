import type { ModuleDef } from "../types";
import { after, check, crmPractice, fetchPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);
const OLENA = recordId("contact", 1);
const KOWAL = recordId("contact", 9);

/** A messy environment: a second Olena (contact 9), a careless contact (10) and a second Contoso (account 7). */
const MESS = `POST contacts {"firstname":"Olena","lastname":"Kowal","emailaddress1":"olena@contoso.example","parentcustomerid_account@odata.bind":"/accounts(${CONTOSO})"}
POST contacts {"firstname":"ivan","lastname":"PETRENKO","emailaddress1":"Ivan@Mail.Example","mobilephone":"050 123 45 67"}
POST accounts {"name":"Contoso Ltd."}
POST tasks {"subject":"Send the price list","regardingobjectid_contact_task@odata.bind":"/contacts(${KOWAL})"}
PATCH opportunities(${recordId("opportunity", 1)}) {"parentcontactid@odata.bind":"/contacts(${KOWAL})"}`;

/** CRM emulator: keeping data clean. */
export const emulatorDataQualityModule: ModuleDef = {
  slug: "crm-emulator-data-quality",
  title: L("CRM emulator: data quality", "Емулятор CRM: якість даних"),
  slides: [
    lecture("dq-intro", L("Clean data: find, repair, prevent", "Чисті дані: знайти, виправити, запобігти")),
    crmPractice({
      slug: "dq-find",
      title: L("Data quality 1: Find the duplicates", "Якість даних 1: Знайдіть дублікати"),
      mode: "fetch",
      seed: MESS,
      solution: `<fetch aggregate="true">
  <entity name="contact">
    <attribute name="emailaddress1" groupby="true" alias="email" />
    <attribute name="contactid" aggregate="count" alias="contacts" />
    <filter>
      <condition attribute="emailaddress1" operator="not-null" />
    </filter>
    <order alias="contacts" descending="true" />
    <order alias="email" />
  </entity>
</fetch>
`,
      checks: [check("rows", L("Each email and how many contacts have it, the most common first, then by email", "Кожна пошта та скільки контактів її мають, найчастіша перша, потім за поштою"), { rows: [["olena@contoso.example", "2"], ["andrii@northwind.example", "1"], ["daria@litware.example", "1"], ["Ivan@Mail.Example", "1"], ["maksym@fabrikam.example", "1"], ["petro@mail.example", "1"], ["taras@contoso.example", "1"]], ordered: true })],
    }),
    fetchPractice({
      slug: "dq-gaps",
      title: L("Data quality 2: Who can't be reached?", "Якість даних 2: З ким не зв'язатися?"),
      rows: L("The names of active accounts that have no phone or no email, by name", "Назви активних акаунтів, у яких немає телефону або пошти, за назвою"),
      ordered: true,
      solution: `<fetch>
  <entity name="account">
    <attribute name="name" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <filter type="or">
        <condition attribute="telephone1" operator="null" />
        <condition attribute="emailaddress1" operator="null" />
      </filter>
    </filter>
    <order attribute="name" />
  </entity>
</fetch>
`,
    }),
    crmPractice({
      slug: "dq-normalize",
      title: L("Data quality 3: Tidy up a record", "Якість даних 3: Наведіть лад у записі"),
      mode: "webapi",
      seed: MESS,
      solution: `PATCH contacts(${recordId("contact", 10)})
{
  "firstname": "Ivan",
  "lastname": "Petrenko",
  "emailaddress1": "ivan@mail.example",
  "mobilephone": "+380501234567"
}
`,
      checks: [
        check("name", L("The contact is called Ivan Petrenko", "Контакт зветься Ivan Petrenko"), { record: "contact", where: { fullname: "Ivan Petrenko" }, count: 1 }),
        check("email", L("The email is in lower case", "Пошта малими літерами"), { record: "contact", where: { fullname: "Ivan Petrenko", emailaddress1: "ivan@mail.example" } }),
        check("phone", L("The mobile phone is `+380501234567`", "Мобільний — `+380501234567`"), { record: "contact", where: { fullname: "Ivan Petrenko", mobilephone: "+380501234567" } }),
      ],
    }),
    crmPractice({
      slug: "dq-merge",
      title: L("Data quality 4: Merge two Olenas", "Якість даних 4: Об'єднайте двох Olena"),
      mode: "webapi",
      seed: MESS,
      solution: `PATCH tasks(7a5c0000-0000-4000-8000-000000000004)
{ "regardingobjectid_contact_task@odata.bind": "/contacts(${OLENA})" }

PATCH opportunities(${recordId("opportunity", 1)})
{ "parentcontactid@odata.bind": "/contacts(${OLENA})" }

PATCH contacts(${KOWAL})
{ "statecode": 1, "description": "Duplicate of Olena Koval" }
`,
      checks: [
        check("task", L("The task `Send the price list` regards Olena Koval", "Завдання `Send the price list` стосується Olena Koval"), { record: "task", where: { subject: "Send the price list", regardingobjectid: "Olena Koval" } }),
        check("deal", L("`Contoso: 200 licences` has Olena Koval as its contact again", "`Contoso: 200 licences` знову має контактом Olena Koval"), { record: "opportunity", where: { name: "Contoso: 200 licences", parentcontactid: "Olena Koval" } }),
        check("dup", L("Olena Kowal is inactive, and says why", "Olena Kowal неактивна й пояснює чому"), { record: "contact", where: { fullname: "Olena Kowal", statecode: "Inactive", description: "/Olena Koval/" }, count: 1 }),
        check("keep", L("Olena Koval herself is untouched and active", "Сама Olena Koval не зачеплена й активна"), { record: "contact", where: { fullname: "Olena Koval", statecode: "Active", jobtitle: "Sales Manager" } }, { code: "statecode" }),
      ],
    }),
    crmPractice({
      slug: "dq-key",
      title: L("Data quality 5: A key that guards emails", "Якість даних 5: Ключ, що стереже пошту"),
      mode: "app",
      seed: MESS,
      solution: `PATCH contacts(${KOWAL}) {"emailaddress1":null,"statecode":1}
key add contact emailaddress1`,
      checks: [
        after("guard", L("A new contact with `olena@contoso.example` is refused with 412", "Новий контакт із `olena@contoso.example` відхилено з 412"), ['POST contacts {"lastname":"Third","emailaddress1":"olena@contoso.example"}'], { status: 412 }),
        after("fine", L("A new email is fine", "Нова пошта проходить"), ['POST contacts {"lastname":"New","emailaddress1":"new@contoso.example"}'], { status: 204 }, { code: "key add" }),
        check("kept", L("Olena Kowal still exists, inactive", "Olena Kowal досі існує, неактивна"), { record: "contact", where: { fullname: "Olena Kowal", statecode: "Inactive" }, count: 1 }),
      ],
    }),
    crmPractice({
      slug: "dq-prevent",
      title: L("Data quality 6: Stop new duplicates", "Якість даних 6: Зупиніть нові дублікати"),
      mode: "plugin",
      register: ["step add NoTwins Create of account prevalidation"],
      demo: ['POST accounts {"name":"  contoso "}'],
      starter: `plugin("NoTwins", (context, service, trace) => {

});
`,
      solution: `plugin("NoTwins", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  const raw = target.GetAttributeValue("name");
  if (!raw) return;
  const name = raw.trim().replace(/\\s+/g, " ");
  target["name"] = name;

  const query = new QueryExpression("account");
  query.ColumnSet = new ColumnSet("name");
  query.TopCount = 1;
  query.Criteria.AddCondition("name", ConditionOperator.Equal, name);
  const twin = service.RetrieveMultiple(query).Entities[0];
  if (twin) throw new InvalidPluginExecutionException("This company exists already: " + twin["name"]);
});
`,
      checks: [
        after("case", L("`contoso` is refused, and the message names Contoso", "`contoso` відхилено, і повідомлення називає Contoso"), ['POST accounts {"name":"contoso"}'], { status: 400 }, { output: "Contoso" }),
        after("spaces", L("So is `  Fabrikam  `", "Як і `  Fabrikam  `"), ['POST accounts {"name":"  Fabrikam  "}'], { status: 400 }, { output: "Fabrikam" }),
        after("inactive", L("…and Northwind Traders, though it's inactive", "…і Northwind Traders, хоч вона неактивна"), ['POST accounts {"name":"northwind traders"}'], { status: 400 }),
        after("new", L("A new company is saved with the extra spaces removed", "Нова компанія зберігається без зайвих пробілів"), ['POST accounts {"name":"  Coho   Winery "}'], { status: 204 }, { record: "account", where: { name: "Coho Winery" }, count: 1 }),
      ],
    }),
    quiz("dq-quiz", L("Data quality check", "Перевірка: якість даних"), [
      q("prevent-best", L("Which is the cheapest place to stop a duplicate?", "Де найдешевше зупинити дублікат?"), [
        L("When it's created", "Під час створення"),
        L("In a yearly clean-up", "Під час щорічного прибирання"),
        L("In the report", "У звіті"),
      ], "a", L("When it's created: a key, a duplicate detection rule or a plug-in", "Під час створення: ключ, правило виявлення дублікатів або плагін")),
      q("key-fails", L("Creating an alternate key on an email fails. What is the most likely reason?", "Створення альтернативного ключа на пошті падає. Яка найімовірніша причина?"), [
        L("Emails can't be keys", "Пошта не може бути ключем"),
        L("The data has duplicates already", "У даних уже є дублікати"),
        L("There are too many contacts", "Забагато контактів"),
      ], "b", L("The data has duplicates already: clean them first", "У даних уже є дублікати: спершу їх приберіть")),
      q("inactive-dup", L("Is deactivating a duplicate enough for the key to be created?", "Чи досить деактивувати дублікат, щоб ключ створився?"), [
        L("Yes, keys skip inactive records", "Так, ключі пропускають неактивні записи"),
        L("No, the key covers every record", "Ні, ключ охоплює всі записи"),
      ], "b", L("No, the key covers every record: the value has to go", "Ні, ключ охоплює всі записи: значення має зникнути")),
      q("merge-what", L("What must happen before a duplicate contact is deactivated?", "Що має статися до деактивації контакту-дубліката?"), [
        L("Its records are moved", "Його записи перенесено"),
        L("Nothing", "Нічого"),
        L("Its owner is told", "Його власника повідомлено"),
      ], "a", L("Its tasks, deals and cases point at the one that stays", "Його завдання, угоди та звернення переходять до того, що лишається")),
      q("ddr", L("What does the platform offer for duplicates without code?", "Що пропонує платформа для дублікатів без коду?"), [
        L("Duplicate detection rules and jobs", "Правила та завдання виявлення дублікатів"),
        L("The Merge command for accounts, contacts, leads and cases", "Команду Merge для акаунтів, контактів, лідів і звернень"),
        L("An automatic delete of the older record", "Автоматичне видалення старішого запису"),
      ], ["a", "b"]),
      q("normalize-where", L("Where do you trim spaces and fix the case of names, so that every source is covered?", "Де обрізати пробіли й виправляти регістр імен, щоб охопити всі джерела?"), [
        L("A synchronous plug-in", "Синхронний плагін"),
        L("A form script", "Скрипт форми"),
        L("A monthly report", "Щомісячний звіт"),
      ], "a", L("A synchronous plug-in in PreValidation or PreOperation", "Синхронний плагін у PreValidation або PreOperation")),
    ]),
  ],
};
