import type { ModuleDef } from "../types";
import { check, crmPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);
const FABRIKAM = recordId("account", 2);
const LITWARE = recordId("account", 5);
const TARAS = recordId("contact", 2);

/** CRM emulator lab: the Web API. */
export const emulatorWebApiModule: ModuleDef = {
  slug: "crm-emulator-web-api",
  title: L("CRM emulator: Web API requests", "Емулятор CRM: запити Web API"),
  slides: [
    lecture("lab-http-read", L("Reading with the Web API in the emulator", "Читання через Web API в емуляторі")),
    crmPractice({
      slug: "lab-get-query",
      title: L("Practice: A query with every option", "Практика: Запит з усіма параметрами"),
      mode: "webapi",
      solution: "GET accounts?$select=name,revenue&$filter=address1_city eq 'Kyiv' and statecode eq 0&$orderby=name desc\n",
      checks: [
        check("ok", L("The request works", "Запит працює"), { status: 200 }),
        check("rows", L("It returns the name and the revenue of active accounts in Kyiv, Z to A", "Він повертає назву й дохід активних акаунтів у Києві, від Z до A"), { rows: [["Litware", "", LITWARE], ["Contoso", "12000000", CONTOSO]], ordered: true }),
        check("select", L("It asks for `name` and `revenue`, in this order, and nothing else", "Він просить `name` і `revenue` у цьому порядку й більше нічого"), { code: "\\$select=name,revenue(&|\\s|$)" }),
      ],
    }),
    crmPractice({
      slug: "lab-get-expand",
      title: L("Practice: A record with its children", "Практика: Запис із дочірніми записами"),
      mode: "webapi",
      solution: `GET accounts(${CONTOSO})?$select=name&$expand=primarycontactid($select=fullname),opportunity_parent_account($select=name;$filter=statecode eq 0)\n`,
      checks: [
        check("one", L("One request reads Contoso by its id", "Один запит читає Contoso за id"), { status: 200 }, { output: '"name": "Contoso"' }, { code: "GET[\\s\\S]*GET", not: true }, { code: `accounts\\(${CONTOSO}\\)` }),
        check("contact", L("It brings the full name of the primary contact", "Він приносить повне ім'я основного контакту"), { output: '"fullname": "Olena Koval"' }, { code: "\\$expand=" }),
        check("deals", L("…and the open opportunities, but not the won one", "…і відкриті угоди, але не виграну"), { output: "Contoso: 200 licences" }, { output: "^(?!.*Contoso: training)" }),
        check("slim", L("Every level says which columns it needs", "Кожен рівень каже, які стовпці йому потрібні"), { code: "\\?.*\\$select.*\\(.*\\$select.*\\(.*\\$select" }, { output: "^(?!.*jobtitle)" }),
      ],
    }),
    crmPractice({
      slug: "lab-get-apply",
      title: L("Practice: Totals in one request", "Практика: Підсумки одним запитом"),
      mode: "webapi",
      solution: "GET opportunities?$apply=groupby((statecode),aggregate(estimatedvalue with sum as total,$count as deals))\n",
      checks: [
        check("ok", L("The request works", "Запит працює"), { status: 200 }),
        check("rows", L("For every status of opportunities: the status, the total estimated value, the number of deals", "Для кожного стану угод: стан, загальна очікувана сума, кількість угод"), { rows: [["0", "240000", "4"], ["1", "8000", "1"], ["2", "30000", "1"]] }),
      ],
    }),
    lecture("lab-http-write", L("Changing data with the Web API in the emulator", "Зміна даних через Web API в емуляторі")),
    crmPractice({
      slug: "lab-post-contact",
      title: L("Practice: Create with a lookup", "Практика: Створення з lookup"),
      mode: "webapi",
      starter: `POST contacts
{
  "firstname": "Liliia",
  "lastname": "Hrom",
  "parentcustomerid": "${FABRIKAM}"
}
`,
      solution: `POST contacts
{
  "firstname": "Liliia",
  "lastname": "Hrom",
  "parentcustomerid_account@odata.bind": "/accounts(${FABRIKAM})"
}
`,
      checks: [
        check("ok", L("The last request succeeds", "Останній запит успішний"), { status: 204 }),
        check("contact", L("There is one contact Liliia Hrom, and her company is Fabrikam", "Є один контакт Liliia Hrom, і її компанія — Fabrikam"), { record: "contact", where: { fullname: "Liliia Hrom" }, count: 1 }, { record: "contact", where: { fullname: "Liliia Hrom", parentcustomerid: "Fabrikam" } }),
      ],
    }),
    crmPractice({
      slug: "lab-deep-insert",
      title: L("Practice: A family in one request", "Практика: Родина одним запитом"),
      mode: "webapi",
      solution: `POST accounts
{
  "name": "Coho Winery",
  "contact_customer_accounts": [
    { "firstname": "Maria", "lastname": "Bilyk" },
    { "firstname": "Stepan", "lastname": "Zaiets" }
  ]
}
`,
      checks: [
        check("account", L("There is an account Coho Winery", "Є акаунт Coho Winery"), { record: "account", where: { name: "Coho Winery" }, count: 1 }),
        check("contacts", L("It has the contacts Maria Bilyk and Stepan Zaiets", "У нього є контакти Maria Bilyk і Stepan Zaiets"), { record: "contact", where: { fullname: "Maria Bilyk", parentcustomerid: "Coho Winery" } }, { record: "contact", where: { fullname: "Stepan Zaiets", parentcustomerid: "Coho Winery" } }),
        check("once", L("A single POST did it all", "Усе зробив один POST"), { code: "POST[\\s\\S]*(POST|PATCH)", not: true }, { status: 204 }, { code: "^\\s*POST" }),
      ],
    }),
    crmPractice({
      slug: "lab-patch",
      title: L("Practice: Change, link, unlink", "Практика: Змінити, зв'язати, розв'язати"),
      mode: "webapi",
      solution: `PATCH accounts(${CONTOSO})
{
  "revenue": 15000000,
  "primarycontactid@odata.bind": "/contacts(${TARAS})"
}

DELETE accounts(${FABRIKAM})/primarycontactid/$ref
`,
      checks: [
        check("revenue", L("Contoso's revenue is 15 000 000", "Дохід Contoso — 15 000 000"), { record: "account", where: { name: "Contoso", revenue: 15_000_000 } }),
        check("contact", L("Its primary contact is Taras Melnyk", "Її основний контакт — Taras Melnyk"), { record: "account", where: { name: "Contoso", primarycontactid: "Taras Melnyk" } }),
        check("unlink", L("Fabrikam has no primary contact", "У Fabrikam немає основного контакту"), { record: "account", where: { name: "Fabrikam", primarycontactid: null } }),
        check("alive", L("Maksym Kravets still exists and works at Fabrikam", "Maksym Kravets досі існує й працює у Fabrikam"), { record: "contact", where: { fullname: "Maksym Kravets", parentcustomerid: "Fabrikam" } }, { code: "DELETE|null" }),
      ],
    }),
    crmPractice({
      slug: "lab-etag",
      title: L("Practice: Don't overwrite a colleague", "Практика: Не затріть роботу колеги"),
      mode: "webapi",
      starter: `# Read the account and look at its @odata.etag:
GET accounts(${CONTOSO})?$select=name,revenue

# Add an If-Match header to both requests:
PATCH accounts(${CONTOSO})
{ "revenue": 1 }

PATCH accounts(${CONTOSO})
{ "revenue": 2 }
`,
      solution: `GET accounts(${CONTOSO})?$select=name,revenue

PATCH accounts(${CONTOSO})
If-Match: W/"100001"
{ "revenue": 1 }

PATCH accounts(${CONTOSO})
If-Match: W/"100001"
{ "revenue": 2 }
`,
      checks: [
        check("first", L("The first change went through: the revenue is 1", "Перша зміна пройшла: дохід дорівнює 1"), { record: "account", where: { name: "Contoso", revenue: 1 } }),
        check("second", L("The second one, with the same old ETag, got 412 Precondition Failed", "Друга, з тим самим старим ETag, отримала 412 Precondition Failed"), { status: 412 }),
        check("both", L("Both requests send `If-Match`", "Обидва запити надсилають `If-Match`"), { code: "If-Match:[\\s\\S]*If-Match:" }),
      ],
    }),
    crmPractice({
      slug: "lab-upsert",
      title: L("Practice: A nightly sync", "Практика: Нічна синхронізація"),
      mode: "webapi",
      seed: "key add account accountnumber",
      solution: `PATCH accounts(accountnumber='ACC-001')
{ "telephone1": "+380 44 999 9999" }

PATCH accounts(accountnumber='ACC-777')
{ "name": "Margie's Travel", "telephone1": "+380 44 777 0000" }

PATCH accounts(accountnumber='ACC-888')
If-Match: *
{ "telephone1": "+380 44 888 0000" }
`,
      checks: [
        check("update", L("ACC-001 (Contoso) has the phone `+380 44 999 9999`", "ACC-001 (Contoso) має телефон `+380 44 999 9999`"), { record: "account", where: { name: "Contoso", telephone1: "+380 44 999 9999" }, count: 1 }),
        check("create", L("ACC-777 was new: now it's `Margie's Travel`", "ACC-777 був новим: тепер це `Margie's Travel`"), { record: "account", where: { accountnumber: "ACC-777", name: "Margie's Travel" }, count: 1 }),
        check("guard", L("For ACC-888 you sent a change that must not create anything: it got 404", "Для ACC-888 ви надіслали зміну, що не має нічого створювати: вона отримала 404"), { status: 404 }, { code: "ACC-888" }, { record: "account", where: { accountnumber: "ACC-888" }, count: 0 }),
        check("patch", L("Everything is PATCH by the key: no ids, no POST", "Усе — PATCH за ключем: без id і без POST"), { code: "POST|acc00000", not: true }, { code: "If-Match:\\s*\\*" }),
      ],
    }),
    crmPractice({
      slug: "lab-actions",
      title: L("Practice: Actions that close things", "Практика: Дії, що закривають"),
      mode: "webapi",
      solution: `POST WinOpportunity
{
  "Status": 3,
  "OpportunityClose": {
    "subject": "Signed",
    "actualrevenue": 110000,
    "opportunityid@odata.bind": "/opportunities(${recordId("opportunity", 1)})"
  }
}

POST CloseIncident
{
  "Status": 5,
  "IncidentResolution": {
    "subject": "Password was reset",
    "incidentid@odata.bind": "/incidents(${recordId("incident", 1)})"
  }
}
`,
      checks: [
        check("won", L("`Contoso: 200 licences` is won with an actual revenue of 110 000", "`Contoso: 200 licences` виграна з фактичним доходом 110 000"), { record: "opportunity", where: { name: "Contoso: 200 licences", statecode: "Won", actualvalue: 110_000 } }),
        check("solved", L("`Cannot sign in` is resolved: `Password was reset`", "`Cannot sign in` вирішено: `Password was reset`"), { record: "incident", where: { title: "Cannot sign in", statecode: "Resolved", resolution: "Password was reset" } }),
      ],
    }),
    crmPractice({
      slug: "lab-errors",
      title: L("Practice: Five broken requests", "Практика: П'ять зламаних запитів"),
      mode: "webapi",
      starter: `# Every request has one mistake. Send them, read the error, fix it.
GET account?$select=name

GET contacts?$select=fullname,parentcustomerid

GET opportunities?$filter=statecode eq 'Open'

POST contacts
{ "lastname": "Fix", "jobtitle": 5 }

PATCH accounts
{ "name": "Contoso" }
`,
      solution: `GET accounts?$select=name

GET contacts?$select=fullname,_parentcustomerid_value

GET opportunities?$filter=statecode eq 0

POST contacts
{ "lastname": "Fix", "jobtitle": "Fixer" }

PATCH accounts(${CONTOSO})
{ "name": "Contoso" }
`,
      checks: [
        check("set", L("1: the entity set name", "1: назва набору сутностей"), { code: "GET accounts\\?\\$select=name" }),
        check("lookup", L("2: the lookup property", "2: властивість lookup-поля"), { code: "\\$select=fullname,_parentcustomerid_value" }),
        check("choice", L("3: the choice value", "3: значення вибору"), { code: "statecode eq 0" }),
        check("type", L("4: the contact `Fix` is created with the job title `Fixer`", "4: контакт `Fix` створено з посадою `Fixer`"), { record: "contact", where: { lastname: "Fix", jobtitle: "Fixer" }, count: 1 }),
        check("id", L("5: the last request changes Contoso and gets 204", "5: останній запит змінює Contoso й отримує 204"), { status: 204 }, { code: `PATCH accounts\\(${CONTOSO}\\)` }),
      ],
    }),
    quiz("emulator-web-api-quiz", L("Web API in action check", "Перевірка: Web API у дії"), [
      q("set-name", L("`GET opportunity` answers 404. What is the fix?", "`GET opportunity` відповідає 404. Як виправити?"), [
        L("`GET opportunities`", "`GET opportunities`"),
        L("`GET Opportunity`", "`GET Opportunity`"),
        L("`GET opportunity()`", "`GET opportunity()`"),
      ], "a", L("`GET opportunities`: the URL has the entity set name", "`GET opportunities`: в URL стоїть назва набору сутностей")),
      q("filter-lookup", L("Which filter finds the contacts of one account?", "Який фільтр знайде контакти одного акаунта?"), [
        L("`parentcustomerid eq 'Contoso'`", "`parentcustomerid eq 'Contoso'`"),
        L("`parentcustomerid_account@odata.bind eq '/accounts(<id>)'`", "`parentcustomerid_account@odata.bind eq '/accounts(<id>)'`"),
        L("`_parentcustomerid_value eq <id>`", "`_parentcustomerid_value eq <id>`"),
      ], "c"),
      q("expand-separator", L("Inside `$expand=primarycontactid(…)`, what separates `$select` from `$filter`?", "Чим у `$expand=primarycontactid(…)` відділяють `$select` від `$filter`?"), [
        L("`&`", "`&`"),
        L("`;`", "`;`"),
        L("`,`", "`,`"),
      ], "b"),
      q("post-204", L("A POST answers 204 No Content. Where is the id of the new record?", "POST відповідає 204 No Content. Де id нового запису?"), [
        L("In the OData-EntityId header", "У заголовку OData-EntityId"),
        L("Nowhere: query for it", "Ніде: треба шукати запитом"),
        L("In the body", "У тілі"),
      ], "a"),
      q("if-match-star", L("What does `PATCH` with `If-Match: *` do when the record doesn't exist?", "Що робить `PATCH` з `If-Match: *`, коли запису немає?"), [
        L("Creates it", "Створює його"),
        L("Answers 404", "Відповідає 404"),
        L("Answers 412", "Відповідає 412"),
      ], "b", L("Answers 404 and creates nothing", "Відповідає 404 і нічого не створює")),
      q("codes", L("Which answers mean *somebody else has changed this record since you read it*?", "Яка відповідь означає *хтось змінив цей запис, відколи ви його прочитали*?"), [
        L("403 Forbidden", "403 Forbidden"),
        L("409 Conflict", "409 Conflict"),
        L("412 Precondition Failed", "412 Precondition Failed"),
      ], "c"),
      q("formatted", L("How do you get the label `Technology` together with `industrycode: 35`?", "Як отримати підпис `Technology` разом із `industrycode: 35`?"), [
        L("Send `Prefer: odata.include-annotations=\"*\"`", "Надіслати `Prefer: odata.include-annotations=\"*\"`"),
        L("Add `$select=industrycode.label`", "Додати `$select=industrycode.label`"),
        L("It's impossible", "Це неможливо"),
      ], "a"),
      q("delete-ref", L("What does `DELETE accounts(<id>)/primarycontactid/$ref` delete?", "Що видаляє `DELETE accounts(<id>)/primarycontactid/$ref`?"), [
        L("The contact", "Контакт"),
        L("The account", "Акаунт"),
        L("Only the link", "Лише зв'язок"),
      ], "c", L("Only the link: both records stay", "Лише зв'язок: обидва записи лишаються")),
    ]),
  ],
};
