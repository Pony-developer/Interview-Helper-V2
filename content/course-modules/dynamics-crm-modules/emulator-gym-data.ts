import type { ModuleDef } from "../types";
import { check, crmPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);
const LITWARE = recordId("account", 5);

/** CRM emulator gym: the Web API and loading data. */
export const emulatorGymDataModule: ModuleDef = {
  slug: "crm-emulator-gym-data",
  title: L("CRM emulator gym: Web API and data loading", "Тренажер CRM: Web API та завантаження даних"),
  slides: [
    lecture("gym-api-cookbook", L("A Web API cookbook", "Кулінарна книга Web API")),
    crmPractice({
      slug: "gym-api-count",
      title: L("Practice: Count without downloading", "Практика: Порахуйте, не завантажуючи"),
      mode: "webapi",
      solution: "GET contacts?$select=fullname&$filter=statecode eq 0&$count=true&$top=1\n",
      checks: [
        check("count", L("The answer says there are 7 active contacts (`@odata.count`)", "Відповідь каже, що активних контактів 7 (`@odata.count`)"), { status: 200 }, { output: '"@odata\\.count": 7' }),
        check("one", L("…but brings only one of them", "…але приносить лише один"), { output: '^(?!(?:.*"fullname"){2})' }, { output: '"fullname"' }),
      ],
    }),
    crmPractice({
      slug: "gym-api-labels",
      title: L("Practice: Labels, not numbers", "Практика: Підписи, а не числа"),
      mode: "webapi",
      starter: `GET accounts(${CONTOSO})?$select=name,industrycode,_primarycontactid_value
`,
      solution: `GET accounts(${CONTOSO})?$select=name,industrycode,_primarycontactid_value
Prefer: odata.include-annotations="*"
`,
      checks: [
        check("industry", L("The answer contains the label `Technology`", "Відповідь містить підпис `Technology`"), { output: 'FormattedValue": "Technology"' }),
        check("contact", L("…and the name of the primary contact", "…та ім'я основного контакту"), { output: "Olena Koval" }),
        check("one", L("It's still one request, without `$expand`", "Це все ще один запит, без `$expand`"), { code: "\\$expand|GET[\\s\\S]*GET", not: true }, { status: 200 }, { code: "Prefer" }),
      ],
    }),
    crmPractice({
      slug: "gym-api-any",
      title: L("Practice: Accounts nobody works at", "Практика: Акаунти, де ніхто не працює"),
      mode: "webapi",
      solution: "GET accounts?$select=name&$filter=statecode eq 0 and not contact_customer_accounts/any()&$orderby=name\n",
      checks: [
        check("rows", L("The names of active accounts without any contact, by name", "Назви активних акаунтів без жодного контакту, за назвою"), { rows: [["Adventure Works", recordId("account", 4)], ["Alpine Ski House", recordId("account", 6)]], ordered: true }),
        check("any", L("The filter uses `any`", "Фільтр використовує `any`"), { code: "/any\\(" }, { status: 200 }),
      ],
    }),
    crmPractice({
      slug: "gym-api-dates",
      title: L("Practice: A query function", "Практика: Функція запиту"),
      mode: "webapi",
      solution: "GET opportunities?$select=name&$filter=statecode eq 0 and Microsoft.Dynamics.CRM.NextXMonths(PropertyName='estimatedclosedate',PropertyValue=2)&$orderby=estimatedclosedate\n",
      checks: [
        check("rows", L("The names of open deals that close in the next two months, the earliest first", "Назви відкритих угод, що закриються протягом двох місяців, найраніша перша"), { rows: [["Litware: pilot", recordId("opportunity", 3)], ["Contoso: 200 licences", recordId("opportunity", 1)]], ordered: true }),
        check("function", L("The request uses a query function and no date", "Запит використовує функцію й не містить дат"), { code: "Microsoft\\.Dynamics\\.CRM\\.NextX" }, { code: "20\\d\\d-", not: true }),
      ],
    }),
    crmPractice({
      slug: "gym-api-metadata",
      title: L("Practice: An unknown table", "Практика: Невідома таблиця"),
      mode: "webapi",
      seed: `table add new_branch "Branch" "Branches"
column add new_branch new_accountid lookup "Account" account
column add new_branch new_size choice "Size" "Small, Medium, Large"`,
      starter: `# How is the table "new_branch" called in a URL? Which columns does it have?
GET EntityDefinitions(LogicalName='new_branch')

GET EntityDefinitions(LogicalName='new_branch')/Attributes
`,
      solution: `POST new_branches
{
  "new_name": "Odesa office",
  "new_size": 100000002,
  "new_accountid@odata.bind": "/accounts(${CONTOSO})"
}
`,
      checks: [
        check("created", L("There is one branch `Odesa office`", "Є одна філія `Odesa office`"), { record: "new_branch", where: { new_name: "Odesa office" }, count: 1 }),
        check("account", L("It belongs to Contoso", "Вона належить Contoso"), { record: "new_branch", where: { new_name: "Odesa office", new_accountid: "Contoso" } }),
        check("size", L("Its size is Large", "Її розмір — Large"), { record: "new_branch", where: { new_name: "Odesa office", new_size: "Large" } }),
      ],
    }),
    crmPractice({
      slug: "gym-api-one-value",
      title: L("Practice: One value, one link", "Практика: Одне значення, один зв'язок"),
      mode: "webapi",
      solution: `PUT accounts(${CONTOSO})/telephone1
{ "value": "+380 44 000 1111" }

DELETE accounts(${CONTOSO})/emailaddress1

POST accounts(${LITWARE})/contact_customer_accounts/$ref
{ "@odata.id": "/contacts(${recordId("contact", 8)})" }
`,
      checks: [
        check("put", L("`PUT` sets Contoso's phone to `+380 44 000 1111`", "`PUT` встановлює телефон Contoso `+380 44 000 1111`"), { record: "account", where: { name: "Contoso", telephone1: "+380 44 000 1111" } }, { code: "PUT\\s+accounts" }),
        check("delete", L("`DELETE` empties its email, and Contoso is still there", "`DELETE` очищає її пошту, а сама Contoso лишається"), { record: "account", where: { name: "Contoso", emailaddress1: null } }, { code: "DELETE\\s+accounts" }),
        check("ref", L("`POST …/$ref` makes Petro Hnatiuk a contact of Litware", "`POST …/$ref` робить Petro Hnatiuk контактом Litware"), { record: "contact", where: { fullname: "Petro Hnatiuk", parentcustomerid: "Litware" } }, { code: "\\$ref" }),
        check("nopatch", L("Without `PATCH` this time", "Цього разу без `PATCH`"), { code: "PATCH", not: true }, { code: "PUT" }),
      ],
    }),
    crmPractice({
      slug: "gym-api-qualify",
      title: L("Practice: From a web form to a deal", "Практика: Від вебформи до угоди"),
      mode: "webapi",
      solution: `POST leads
{
  "subject": "Interested in training",
  "firstname": "Yaroslav",
  "lastname": "Stus",
  "companyname": "Lucerne Publishing",
  "leadsourcecode": 8,
  "estimatedamount": 25000
}

POST leads(${recordId("lead", 5)})/Microsoft.Dynamics.CRM.QualifyLead
{ "CreateAccount": true, "CreateContact": true, "CreateOpportunity": true, "Status": 3 }
`,
      checks: [
        check("lead", L("The lead Yaroslav Stus of Lucerne Publishing came from the Web", "Лід Yaroslav Stus з Lucerne Publishing прийшов із Web"), { record: "lead", where: { fullname: "Yaroslav Stus", companyname: "Lucerne Publishing", leadsourcecode: "Web" }, count: 1 }),
        check("qualified", L("It's qualified", "Його кваліфіковано"), { record: "lead", where: { fullname: "Yaroslav Stus", statecode: "Qualified" } }),
        check("deal", L("The deal `Interested in training` is worth 25 000", "Угода `Interested in training` коштує 25 000"), { record: "opportunity", where: { name: "Interested in training", estimatedvalue: 25_000, parentaccountid: "Lucerne Publishing" } }),
      ],
    }),
    lecture("gym-data-loading", L("Loading data that can be loaded twice", "Дані, які можна завантажити двічі")),
    crmPractice({
      slug: "gym-data-create-only",
      title: L("Practice: Create, but never overwrite", "Практика: Створити, але не перезаписати"),
      mode: "webapi",
      seed: "key add account accountnumber",
      starter: `# Both requests may only create an account.
PATCH accounts(accountnumber='ACC-500')
{ "name": "Fourth Coffee" }

PATCH accounts(accountnumber='ACC-001')
{ "name": "Oops" }
`,
      solution: `PATCH accounts(accountnumber='ACC-500')
If-None-Match: *
{ "name": "Fourth Coffee" }

PATCH accounts(accountnumber='ACC-001')
If-None-Match: *
{ "name": "Oops" }
`,
      checks: [
        check("new", L("ACC-500 is now Fourth Coffee", "ACC-500 тепер Fourth Coffee"), { record: "account", where: { accountnumber: "ACC-500", name: "Fourth Coffee" }, count: 1 }),
        check("safe", L("ACC-001 is still Contoso: the request got 412", "ACC-001 досі Contoso: запит отримав 412"), { record: "account", where: { accountnumber: "ACC-001", name: "Contoso" } }, { status: 412 }),
        check("both", L("Both requests carry `If-None-Match: *`", "Обидва запити мають `If-None-Match: *`"), { code: "If-None-Match:\\s*\\*[\\s\\S]*If-None-Match:\\s*\\*" }),
      ],
    }),
    crmPractice({
      slug: "gym-data-load",
      title: L("Practice: Load a spreadsheet", "Практика: Завантажте таблицю"),
      mode: "webapi",
      maxScore: 8,
      seed: `key add account accountnumber
key add contact emailaddress1`,
      solution: `PATCH accounts(accountnumber='ACC-200')
{ "name": "Relecloud", "address1_city": "Dnipro" }

PATCH accounts(accountnumber='ACC-201')
{ "name": "Relecloud West", "address1_city": "Lviv", "parentaccountid@odata.bind": "/accounts(accountnumber='ACC-200')" }

PATCH contacts(emailaddress1='iryna@relecloud.example')
{ "firstname": "Iryna", "lastname": "Savka", "parentcustomerid_account@odata.bind": "/accounts(accountnumber='ACC-201')" }

PATCH contacts(emailaddress1='olena@contoso.example')
{ "jobtitle": "Commercial Director" }

PATCH accounts(accountnumber='ACC-201')
{ "primarycontactid@odata.bind": "/contacts(emailaddress1='iryna@relecloud.example')" }
`,
      checks: [
        check("parent", L("Relecloud (ACC-200) is in Dnipro", "Relecloud (ACC-200) у Dnipro"), { record: "account", where: { accountnumber: "ACC-200", name: "Relecloud", address1_city: "Dnipro" }, count: 1 }),
        check("child", L("Relecloud West (ACC-201) is in Lviv and has Relecloud as its Parent Account", "Relecloud West (ACC-201) у Lviv, і її Parent Account — Relecloud"), { record: "account", where: { accountnumber: "ACC-201", name: "Relecloud West", address1_city: "Lviv", parentaccountid: "Relecloud" }, count: 1 }),
        check("contact", L("Iryna Savka works at Relecloud West…", "Iryna Savka працює у Relecloud West…"), { record: "contact", where: { fullname: "Iryna Savka", emailaddress1: "iryna@relecloud.example", parentcustomerid: "Relecloud West" }, count: 1 }),
        check("primary", L("…and is its primary contact", "…і є її основним контактом"), { record: "account", where: { accountnumber: "ACC-201", primarycontactid: "Iryna Savka" } }),
        check("update", L("Olena Koval, who was there already, is now `Commercial Director`", "Olena Koval, яка вже була, тепер `Commercial Director`"), { record: "contact", where: { fullname: "Olena Koval", jobtitle: "Commercial Director" }, count: 1 }),
        check("twice", L("The script can run twice: only `PATCH` by keys, no `POST` and no ids", "Скрипт можна виконати двічі: лише `PATCH` за ключами, без `POST` та id"), { code: "POST|acc00000|c0a00000", not: true }, { code: "PATCH" }),
      ],
    }),
    crmPractice({
      slug: "gym-data-cleanup",
      title: L("Practice: Merge two companies", "Практика: Об'єднайте дві компанії"),
      mode: "webapi",
      seed: `POST accounts {"name":"Contoso Ltd","accountnumber":"OLD-1","websiteurl":"https://contoso.example"}
POST contacts {"firstname":"Nazar","lastname":"Petryk","parentcustomerid_account@odata.bind":"/accounts(${recordId("account", 7)})"}
POST opportunities {"name":"Old quote","estimatedvalue":900,"parentaccountid@odata.bind":"/accounts(${recordId("account", 7)})"}`,
      solution: `PATCH accounts(${CONTOSO})
{ "websiteurl": "https://contoso.example" }

PATCH contacts(${recordId("contact", 9)})
{ "parentcustomerid_account@odata.bind": "/accounts(${CONTOSO})" }

PATCH opportunities(${recordId("opportunity", 7)})
{ "parentaccountid@odata.bind": "/accounts(${CONTOSO})" }

PATCH accounts(${recordId("account", 7)})
{ "statecode": 1 }
`,
      checks: [
        check("contact", L("Nazar Petryk works at Contoso", "Nazar Petryk працює у Contoso"), { record: "contact", where: { fullname: "Nazar Petryk", parentcustomerid: "Contoso" } }),
        check("deal", L("`Old quote` belongs to Contoso", "`Old quote` належить Contoso"), { record: "opportunity", where: { name: "Old quote", parentaccountid: "Contoso" } }),
        check("website", L("Contoso has taken over the website", "Contoso перейняла сайт"), { record: "account", where: { name: "Contoso", websiteurl: "https://contoso.example" } }),
        check("inactive", L("Contoso Ltd is inactive, but not deleted", "Contoso Ltd неактивна, але не видалена"), { record: "account", where: { name: "Contoso Ltd", statecode: "Inactive" }, count: 1 }),
      ],
    }),
    quiz("gym-data-quiz", L("Web API and data loading check", "Перевірка: Web API та завантаження даних"), [
      q("idempotent", L("What does it mean that a load is *idempotent*?", "Що означає, що завантаження *ідемпотентне*?"), [
        L("It runs in one transaction", "Воно виконується в одній транзакції"),
        L("Running it twice changes nothing", "Другий запуск нічого не змінює"),
        L("It never fails", "Воно ніколи не падає"),
      ], "b", L("Running it twice gives the same result as running it once", "Подвійний запуск дає той самий результат, що й один")),
      q("order", L("Accounts, contacts of accounts, opportunities of accounts. In which order do you load them?", "Акаунти, контакти акаунтів, угоди акаунтів. У якому порядку завантажувати?"), [
        L("Contacts, accounts, opportunities", "Контакти, акаунти, угоди"),
        L("Any order", "У будь-якому"),
        L("Accounts first: the others point at them", "Спершу акаунти: інші на них посилаються"),
      ], "c"),
      q("circular", L("An account points at its primary contact, the contact at its account. How do you load both?", "Акаунт посилається на основний контакт, контакт — на акаунт. Як завантажити обидва?"), [
        L("Link them in a last pass", "Зв'язати останнім проходом"),
        L("It's impossible", "Це неможливо"),
        L("Turn off the relationships", "Вимкнути зв'язки"),
      ], "a", L("Accounts without the primary contact, then contacts, then update the accounts", "Акаунти без основного контакту, потім контакти, потім оновити акаунти")),
      q("if-none-match", L("Which header makes PATCH *only create*?", "Який заголовок змушує PATCH *лише створювати*?"), [
        L("`If-Match: *`", "`If-Match: *`"),
        L("`If-None-Match: *`", "`If-None-Match: *`"),
        L("`Prefer: return=representation`", "`Prefer: return=representation`"),
      ], "b"),
      q("metadata", L("How do you find out the entity set name of a custom table?", "Як дізнатися назву набору сутностей власної таблиці?"), [
        L("Add an s and hope", "Додати s і сподіватися"),
        L("Read EntityDefinitions", "Прочитати EntityDefinitions"),
        L("It can't be found out", "Дізнатися не можна"),
      ], "b", L("`GET EntityDefinitions(LogicalName='…')` and look at EntitySetName", "`GET EntityDefinitions(LogicalName='…')` і подивитися EntitySetName")),
      q("put-property", L("What does `DELETE accounts(<id>)/emailaddress1` do?", "Що робить `DELETE accounts(<id>)/emailaddress1`?"), [
        L("Deletes the account", "Видаляє акаунт"),
        L("Deletes the column from the table", "Видаляє стовпець із таблиці"),
        L("Empties the email of that account", "Очищає пошту цього акаунта"),
      ], "c"),
      q("deactivate", L("Why deactivate a duplicate instead of deleting it?", "Чому дублікат деактивують, а не видаляють?"), [
        L("Deleting could cascade to its records", "Видалення може зачепити пов'язані записи"),
        L("Deleting isn't possible in Dataverse", "У Dataverse видаляти не можна"),
        L("Inactive records cost nothing", "Неактивні записи безкоштовні"),
      ], "a", L("Deleting could cascade to records you forgot to move, and the history would be lost", "Видалення може каскадно зачепити записи, які забули перенести, і зникне історія")),
    ]),
  ],
};
