import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz } from "./emulator-shared";

/** CRM emulator lab: working in the app as a user would. */
export const emulatorAppModule: ModuleDef = {
  slug: "crm-emulator-app",
  title: L("CRM emulator: working in the app", "Емулятор CRM: робота в застосунку"),
  slides: [
    lecture("emulator-tour", L("Meet the CRM emulator", "Знайомство з емулятором CRM")),
    crmPractice({
      slug: "lab-first-record",
      title: L("Practice: Change your first record", "Практика: Змініть свій перший запис"),
      mode: "app",
      solution: `open account "Contoso"
set telephone1 "+380 44 555 5555"
set address1_city Lviv
save`,
      checks: [
        check("phone", L("Contoso's Main Phone is `+380 44 555 5555`", "Main Phone у Contoso — `+380 44 555 5555`"), { record: "account", where: { name: "Contoso", telephone1: "+380 44 555 5555" } }),
        check("city", L("Its City is `Lviv`", "Її City — `Lviv`"), { record: "account", where: { name: "Contoso", address1_city: "Lviv" } }),
      ],
    }),
    crmPractice({
      slug: "lab-new-contact",
      title: L("Practice: Create a contact", "Практика: Створіть контакт"),
      mode: "app",
      solution: `new contact
set firstname Oksana
set lastname Shvets
set jobtitle Buyer
set parentcustomerid Litware
set emailaddress1 oksana@litware.example
save`,
      checks: [
        check("contact", L("There is one contact Oksana Shvets, a `Buyer`", "Є один контакт Oksana Shvets, посада `Buyer`"), { record: "contact", where: { fullname: "Oksana Shvets", jobtitle: "Buyer" }, count: 1 }),
        check("company", L("Her company is Litware", "Її компанія — Litware"), { record: "contact", where: { fullname: "Oksana Shvets", parentcustomerid: "Litware" } }),
        check("email", L("Her email is `oksana@litware.example`", "Її пошта — `oksana@litware.example`"), { record: "contact", where: { fullname: "Oksana Shvets", emailaddress1: "oksana@litware.example" } }),
      ],
    }),
    lecture("records-lifecycle", L("Statuses, status reasons and closing records", "Стани, причини стану та закриття записів")),
    crmPractice({
      slug: "lab-qualify",
      title: L("Practice: Qualify a lead", "Практика: Кваліфікуйте ліда"),
      mode: "app",
      solution: `open lead "Bohdan Lytvyn"
qualify
set estimatedclosedate 2026-05-01
save`,
      checks: [
        check("lead", L("The lead Bohdan Lytvyn is qualified", "Лід Bohdan Lytvyn кваліфікований"), { record: "lead", where: { fullname: "Bohdan Lytvyn", statecode: "Qualified" } }),
        check("made", L("It became the account Proseware and a contact of it", "Він став акаунтом Proseware і його контактом"), { record: "account", where: { name: "Proseware" }, count: 1 }, { record: "contact", where: { fullname: "Bohdan Lytvyn", parentcustomerid: "Proseware" } }),
        check("date", L("The new opportunity should close on 1 May 2026", "Нова угода має закритися 1 травня 2026"), { record: "opportunity", where: { name: "CRM rollout", estimatedclosedate: "2026-05-01", statecode: "Open" } }),
      ],
    }),
    crmPractice({
      slug: "lab-win-lose",
      title: L("Practice: Win one, lose one", "Практика: Одну виграли, одну програли"),
      mode: "app",
      solution: `open opportunity "Contoso: 200 licences"
win
open opportunity "Litware: pilot"
lose Out-Sold`,
      checks: [
        check("won", L("`Contoso: 200 licences` is won, with its full estimated revenue", "`Contoso: 200 licences` виграна, з усією очікуваною сумою"), { record: "opportunity", where: { name: "Contoso: 200 licences", statecode: "Won", actualvalue: 120_000 } }),
        check("lost", L("`Litware: pilot` is lost because a competitor sold more", "`Litware: pilot` програна, бо конкурент продав краще"), { record: "opportunity", where: { name: "Litware: pilot", statecode: "Lost", statuscode: "Out-Sold" } }),
        check("rest", L("The other two open opportunities are still open", "Інші дві відкриті угоди досі відкриті"), { record: "opportunity", where: { statecode: "Open" }, count: 2 }, { record: "opportunity", where: { statecode: "Lost" }, count: 2 }),
      ],
    }),
    crmPractice({
      slug: "lab-support-desk",
      title: L("Practice: A morning at the support desk", "Практика: Ранок у службі підтримки"),
      mode: "app",
      solution: `open incident "Cannot sign in"
resolve "Password was reset"
open incident "Invoice is wrong"
set prioritycode High
set statuscode "On Hold"
save
new task
set subject "Ask accounting about the invoice"
set regardingobjectid "Invoice is wrong"
save`,
      checks: [
        check("resolved", L("`Cannot sign in` is resolved with the resolution `Password was reset`", "`Cannot sign in` вирішено з рішенням `Password was reset`"), { record: "incident", where: { title: "Cannot sign in", statecode: "Resolved", resolution: "Password was reset" } }),
        check("hold", L("`Invoice is wrong` has High priority and is On Hold, but still active", "`Invoice is wrong` має пріоритет High і причину On Hold, але досі активне"), { record: "incident", where: { title: "Invoice is wrong", prioritycode: "High", statuscode: "On Hold", statecode: "Active" } }),
        check("task", L("A task `Ask accounting about the invoice` regards that case", "Завдання `Ask accounting about the invoice` стосується цього звернення"), { record: "task", where: { subject: "Ask accounting about the invoice", regardingobjectid: "Invoice is wrong" } }),
      ],
    }),
    crmPractice({
      slug: "lab-wake-up-account",
      title: L("Practice: Wake up an inactive account", "Практика: Оживіть неактивний акаунт"),
      mode: "app",
      solution: `open account "Northwind Traders"
activate
set customertypecode Customer
save
assign "Kateryna Moroz"`,
      checks: [
        check("active", L("Northwind Traders is active again", "Northwind Traders знову активний"), { record: "account", where: { name: "Northwind Traders", statecode: "Active", statuscode: "Active" } }),
        check("type", L("Its Relationship Type is Customer", "Relationship Type — Customer"), { record: "account", where: { name: "Northwind Traders", customertypecode: "Customer" } }),
        check("owner", L("It belongs to Kateryna Moroz", "Власниця — Kateryna Moroz"), { record: "account", where: { name: "Northwind Traders", ownerid: "Kateryna Moroz" } }),
      ],
    }),
    quiz("emulator-app-quiz", L("Records and statuses check", "Перевірка: записи та стани"), [
      q("inactive-form", L("You open the inactive account Northwind Traders. Why can't you type into its fields?", "Ви відкриваєте неактивний акаунт Northwind Traders. Чому поля не редагуються?"), [
        L("Only its owner can change it", "Його може змінювати лише власник"),
        L("The form of an inactive record is read-only", "Форма неактивного запису лише для читання"),
        L("Accounts can never be changed after they were deactivated", "Деактивовані акаунти більше ніколи не можна змінити"),
      ], "b", L("The form of an inactive record is read-only until you activate the record", "Форма неактивного запису лише для читання, доки запис не активують")),
      q("state-reason", L("How are `statecode` and `statuscode` related?", "Як пов'язані `statecode` і `statuscode`?"), [
        L("They're two names of the same column", "Це дві назви одного стовпця"),
        L("Each `statecode` belongs to one `statuscode`", "Кожен `statecode` належить одному `statuscode`"),
        L("Each `statuscode` belongs to one `statecode`", "Кожен `statuscode` належить одному `statecode`"),
      ], "c", L("Each status reason (`statuscode`) belongs to one status (`statecode`)", "Кожна причина стану (`statuscode`) належить одному стану (`statecode`)")),
      q("qualify-makes", L("What can qualifying a lead create?", "Що може створити кваліфікація ліда?"), [
        L("An account", "Акаунт"),
        L("A contact", "Контакт"),
        L("An opportunity", "Угоду (opportunity)"),
        L("A case", "Звернення (case)"),
      ], ["a", "b", "c"]),
      q("close-opportunity", L("An integration sends a plain Update with `statecode = 1` (Won) to an opportunity. What happens?", "Інтеграція надсилає звичайний Update зі `statecode = 1` (Won) для угоди. Що станеться?"), [
        L("It fails", "Помилка"),
        L("The opportunity is won", "Угоду буде виграно"),
        L("The opportunity becomes inactive but not won", "Угода стане неактивною, але не виграною"),
      ], "a", L("It fails: an opportunity is closed with the WinOpportunity or LoseOpportunity message", "Помилка: угоду закривають повідомленням WinOpportunity або LoseOpportunity")),
      q("original-lead", L("Where does the lead go after it's qualified?", "Куди дівається лід після кваліфікації?"), [
        L("It's deleted", "Його видаляють"),
        L("It stays, with the status Qualified", "Лишається зі статусом Qualified"),
        L("It turns into the opportunity: the id stays the same", "Він перетворюється на угоду з тим самим id"),
      ], "b", L("It stays, with the status Qualified, and the opportunity points at it", "Він лишається зі станом Qualified, а угода посилається на нього")),
      q("what-real", L("Which parts of the emulator behave like the real Dataverse?", "Що в емуляторі поводиться як справжній Dataverse?"), [
        L("Logical names such as `telephone1` and `customertypecode`", "Логічні назви на кшталт `telephone1` і `customertypecode`"),
        L("Commands such as `open account \"Contoso\"`", "Команди на кшталт `open account \"Contoso\"`"),
        L("Web API requests and FetchXML", "Запити Web API та FetchXML"),
        L("Plug-ins are written in JavaScript", "Плагіни пишуть на JavaScript"),
      ], ["a", "c"]),
    ]),
  ],
};

/** CRM emulator lab: customizing the environment without code. */
export const emulatorMakerModule: ModuleDef = {
  slug: "crm-emulator-maker",
  title: L("CRM emulator: customizing without code", "Емулятор CRM: налаштування без коду"),
  slides: [
    lecture("lab-tables-columns", L("Tables and columns in the emulator", "Таблиці та стовпці в емуляторі")),
    crmPractice({
      slug: "lab-add-column",
      title: L("Practice: Add a choice column", "Практика: Додайте стовпець-вибір"),
      mode: "app",
      solution: `column add account new_tier choice "Tier" "Bronze, Silver, Gold"
open account "Contoso"
set new_tier Gold
save`,
      checks: [
        check("column", L("`account` has a choice column `new_tier` with Bronze, Silver and Gold", "У `account` є стовпець-вибір `new_tier` з Bronze, Silver і Gold"), { column: "account.new_tier", type: "choice", options: ["Bronze", "Silver", "Gold"] }),
        check("value", L("Contoso is Gold", "Contoso — Gold"), { record: "account", where: { name: "Contoso", new_tier: "Gold" } }),
      ],
    }),
    crmPractice({
      slug: "lab-custom-table",
      title: L("Practice: A Project table", "Практика: Таблиця Project"),
      mode: "app",
      solution: `table add new_project "Project" "Projects"
column add new_project new_accountid lookup "Account" account
column add new_project new_budget money "Budget"
new new_project
set new_name "New website"
set new_accountid Fabrikam
set new_budget 30000
save`,
      checks: [
        check("table", L("There is a table `new_project`", "Є таблиця `new_project`"), { column: "new_project.new_name" }),
        check("lookup", L("Its column `new_accountid` is a lookup to account", "Її стовпець `new_accountid` — lookup на account"), { column: "new_project.new_accountid", type: "lookup", target: "account" }),
        check("budget", L("Its column `new_budget` holds money", "Її стовпець `new_budget` зберігає гроші"), { column: "new_project.new_budget", type: "money" }),
        after("record", L("Fabrikam has the project `New website` with the budget 30 000", "У Fabrikam є проєкт `New website` з бюджетом 30 000"), ["GET new_projects"], { status: 200 }, { output: '"new_name": "New website"' }, { output: "acc00000-0000-4000-8000-000000000002" }, { output: '"new_budget": 30000' }),
      ],
    }),
    crmPractice({
      slug: "lab-required-vs-api",
      title: L("Practice: Required, but only on the form", "Практика: Обов'язкове, але лише на формі"),
      mode: "app",
      solution: `column require account telephone1 required
POST accounts {"name":"Phoneless"}`,
      checks: [
        check("level", L("`telephone1` of account is business required", "`telephone1` в account обов'язковий"), { column: "account.telephone1", required: "required" }),
        after("form", L("The form refuses an account without a phone", "Форма не приймає акаунт без телефону"), ["new account", 'set name "Test"', "save"], { error: "required" }),
        check("api", L("Yet an account `Phoneless` without a phone exists: the Web API let it in", "І все ж є акаунт `Phoneless` без телефону: Web API його пропустив"), { record: "account", where: { name: "Phoneless", telephone1: null }, count: 1 }),
      ],
    }),
    lecture("lab-rules-keys", L("Business rules, keys and delete behaviour", "Бізнес-правила, ключі та поведінка видалення")),
    crmPractice({
      slug: "lab-business-rule",
      title: L("Practice: A business rule", "Практика: Бізнес-правило"),
      mode: "app",
      solution: `rule add account "Explain the hold" when creditonhold eq Yes then require description, lock creditlimit`,
      checks: [
        after("require", L("With Credit Hold on, Description becomes required", "Коли Credit Hold увімкнено, Description стає обов'язковим"), ['open account "Contoso"', "set creditonhold Yes"], { field: "description", required: "required" }),
        after("lock", L("…and Credit Limit is locked", "…а Credit Limit заблоковано"), ['open account "Contoso"', "set creditonhold Yes"], { field: "creditlimit", disabled: true }),
        after("off", L("The rule is active, yet an account without the hold is untouched", "Правило діє, але акаунт без Credit Hold не зачеплено"), ['open account "Contoso"', "set creditonhold Yes", "set creditonhold No"], { field: "description", required: "none" }, { field: "creditlimit", disabled: false }, { code: "rule add account" }),
      ],
    }),
    crmPractice({
      slug: "lab-rule-scope",
      title: L("Practice: A rule the API can't bypass", "Практика: Правило, яке API не обійде"),
      mode: "app",
      solution: `rule add account "Credit ceiling" scope table when creditlimit gt 200000 then error creditlimit "Ask the finance team"`,
      checks: [
        after("form", L("The form doesn't save a credit limit of 300 000 and says `Ask the finance team`", "Форма не зберігає кредитний ліміт 300 000 і каже `Ask the finance team`"), ['open account "Contoso"', "set creditlimit 300000", "save"], { error: "Ask the finance team" }),
        after("api", L("The Web API refuses it too", "Web API теж відмовляє"), ['PATCH accounts(acc00000-0000-4000-8000-000000000001) {"creditlimit":300000}'], { status: 400 }, { output: "Ask the finance team" }),
        after("fine", L("The rule is there, and 200 000 is still fine", "Правило є, а 200 000 усе ще можна"), ['PATCH accounts(acc00000-0000-4000-8000-000000000001) {"creditlimit":200000}'], { status: 204 }, { code: "rule add account" }),
      ],
    }),
    crmPractice({
      slug: "lab-alternate-key",
      title: L("Practice: An alternate key", "Практика: Альтернативний ключ"),
      mode: "app",
      solution: `key add account accountnumber
PATCH accounts(accountnumber='ACC-100') {"name":"Tailspin Toys"}
PATCH accounts(accountnumber='ACC-002') {"name":"Fabrikam Inc."}`,
      checks: [
        after("unique", L("A second account with the number ACC-001 is refused", "Другий акаунт із номером ACC-001 не приймається"), ['POST accounts {"name":"Copy","accountnumber":"ACC-001"}'], { status: 412 }, { output: "already exists" }),
        check("created", L("An upsert by the key created Tailspin Toys with the number ACC-100", "Upsert за ключем створив Tailspin Toys з номером ACC-100"), { record: "account", where: { name: "Tailspin Toys", accountnumber: "ACC-100" }, count: 1 }),
        check("updated", L("The account ACC-002 is now called `Fabrikam Inc.`, and there is only one", "Акаунт ACC-002 тепер зветься `Fabrikam Inc.`, і він один"), { record: "account", where: { name: "Fabrikam Inc.", accountnumber: "ACC-002" }, count: 1 }, { record: "account", where: { name: "Fabrikam" }, count: 0 }),
        check("key", L("No ids in your commands: the key does the job", "Жодних id у ваших командах: вистачає ключа"), { code: "acc00000", not: true }, { code: "accountnumber='ACC-100'" }),
      ],
    }),
    crmPractice({
      slug: "lab-delete-behaviour",
      title: L("Practice: What happens to the children", "Практика: Що буде з дочірніми записами"),
      mode: "app",
      solution: `relationship set contact_customer_accounts restrict
open account "Adventure Works"
delete`,
      checks: [
        after("restrict", L("An account that has contacts can't be deleted any more", "Акаунт, що має контакти, більше не можна видалити"), ['open account "Contoso"', "delete"], { error: "cannot be deleted" }),
        check("gone", L("Adventure Works, which has no contacts, is deleted", "Adventure Works, що не має контактів, видалено"), { record: "account", where: { name: "Adventure Works" }, count: 0 }),
        check("cascade", L("Its opportunity went with it", "Разом із ним зникла його угода"), { record: "opportunity", where: { name: "Adventure Works: POS upgrade" }, count: 0 }, { record: "opportunity", count: 5 }),
      ],
    }),
    quiz("emulator-maker-quiz", L("Customization check", "Перевірка: налаштування"), [
      q("prefix", L("Why must a custom column be called `new_tier` and not `tier`?", "Чому власний стовпець має зватися `new_tier`, а не `tier`?"), [
        L("`new_` is the publisher's prefix", "`new_` — префікс видавця"),
        L("`new_` marks columns created this year", "`new_` позначає стовпці, створені цього року"),
        L("It's only a habit, any name works", "Це лише звичка, годиться будь-яка назва"),
      ], "a", L("`new_` is the prefix of the solution publisher: it keeps custom names from clashing", "`new_` — префікс видавця рішення: він не дає власним назвам конфліктувати")),
      q("required-api", L("`telephone1` is business required. Where is that enforced?", "`telephone1` обов'язковий (business required). Де це перевіряється?"), [
        L("On forms, in the Web API and in plug-ins", "На формах, у Web API та в плагінах"),
        L("On forms only: the Web API creates a record without it", "Лише на формах: Web API створить запис і без нього"),
        L("In the database: the column becomes NOT NULL", "У базі даних: стовпець стає NOT NULL"),
      ], "b"),
      q("rule-scope", L("What does the Entity scope give a business rule that a form scope doesn't?", "Що дає бізнес-правилу область Entity, чого не дає область форми?"), [
        L("It can hide fields", "Воно може приховувати поля"),
        L("It runs faster", "Воно працює швидше"),
        L("The server also runs it", "Його виконує і сервер"),
      ], "c", L("The server also runs it, so imports and the Web API can't bypass it", "Його виконує і сервер, тож імпорт і Web API його не обійдуть")),
      q("rule-hide", L("A business rule with Entity scope hides a field and shows an error. What of that happens for a Web API call?", "Бізнес-правило з областю Entity ховає поле й показує помилку. Що з цього станеться для виклику Web API?"), [
        L("Only the error", "Лише помилка"),
        L("Both", "Обидві дії"),
        L("Neither", "Жодна"),
      ], "a", L("Only the error: there is no form to hide the field on", "Лише помилка: немає форми, на якій можна сховати поле")),
      q("restrict", L("The contacts of an account are linked with the delete behaviour Restrict. What happens when you delete the account?", "Контакти акаунта пов'язані з поведінкою видалення Restrict. Що станеться при видаленні акаунта?"), [
        L("The contacts are deleted too", "Контакти теж видаляться"),
        L("The contacts stay, with an empty Company Name", "Контакти лишаться з порожнім Company Name"),
        L("The delete is refused while there are contacts", "Видалення буде відхилено, доки є контакти"),
      ], "c"),
      q("upsert-key", L("`PATCH accounts(accountnumber='ACC-900')` finds no account. What happens by default?", "`PATCH accounts(accountnumber='ACC-900')` не знаходить акаунта. Що станеться за замовчуванням?"), [
        L("404 Not Found", "404 Not Found"),
        L("The account is created with that number: an upsert", "Акаунт створюється з цим номером: upsert"),
        L("The account with the closest number is changed", "Змінюється акаунт із найближчим номером"),
      ], "b"),
      q("choice-value", L("What does the database store for the choice `Gold`?", "Що база зберігає для вибору `Gold`?"), [
        L("The text `Gold`", "Текст `Gold`"),
        L("A whole number such as 100000002", "Ціле число"),
        L("A GUID of the option", "GUID варіанта"),
      ], "b", L("A whole number such as 100000002; the label comes from the metadata", "Ціле число, наприклад 100000002; підпис береться з метаданих")),
    ]),
  ],
};
