import type { ModuleDef } from "../types";
import { check, crmPractice, fetchPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

/** CRM emulator: one question, three query languages. */
export const emulatorTranslateModule: ModuleDef = {
  slug: "crm-emulator-translate",
  title: L("CRM emulator: FetchXML, OData and SQL side by side", "Емулятор CRM: FetchXML, OData і SQL поруч"),
  slides: [
    lecture("translate-cheatsheet", L("A phrasebook for three query languages", "Розмовник для трьох мов запитів")),
    crmPractice({
      slug: "translate-fetch-odata",
      title: L("Translate 1: FetchXML to OData", "Переклад 1: FetchXML в OData"),
      mode: "webapi",
      solution: "GET accounts?$select=name,address1_city&$filter=statecode eq 0 and (address1_city eq 'Kyiv' or address1_city eq 'Odesa')&$orderby=name\n",
      checks: [check("rows", L("The same rows as the FetchXML of the task, in the same order", "Ті самі рядки, що й FetchXML із завдання, у тому ж порядку"), { rows: [["Adventure Works", "Odesa", recordId("account", 4)], ["Contoso", "Kyiv", recordId("account", 1)], ["Litware", "Kyiv", recordId("account", 5)]], ordered: true }, { code: "\\$orderby=name" })],
    }),
    fetchPractice({
      slug: "translate-odata-fetch",
      title: L("Translate 2: OData to FetchXML", "Переклад 2: OData у FetchXML"),
      rows: L("The same rows as the OData request of the task, in the same order", "Ті самі рядки, що й запит OData із завдання, у тому ж порядку"),
      ordered: true,
      solution: `<fetch>
  <entity name="contact">
    <attribute name="fullname" />
    <attribute name="jobtitle" />
    <filter>
      <condition attribute="jobtitle" operator="like" value="%Sales%" />
    </filter>
    <order attribute="fullname" />
  </entity>
</fetch>
`,
    }),
    crmPractice({
      slug: "translate-expand",
      title: L("Translate 3: link-entity to $expand", "Переклад 3: link-entity у $expand"),
      mode: "webapi",
      solution: "GET opportunities?$select=name&$filter=statecode eq 0&$expand=parentaccountid($select=name,address1_city)\n",
      checks: [
        check("ok", L("The request works and uses `$expand`", "Запит працює й використовує `$expand`"), { status: 200 }, { code: "\\$expand=parentaccountid\\(" }),
        check("deals", L("It returns the open deals with their account's name and city", "Він повертає відкриті угоди з назвою та містом їхнього акаунта"), { output: '"name": "Contoso: 200 licences"' }, { output: '"address1_city": "Odesa"' }, { output: "^(?!.*Contoso: training)" }),
        check("slim", L("The account brings only its name and city", "Акаунт приносить лише назву й місто"), { output: "^(?!.*telephone1)" }),
      ],
    }),
    crmPractice({
      slug: "translate-apply",
      title: L("Translate 4: An aggregate to $apply", "Переклад 4: Агрегат у $apply"),
      mode: "webapi",
      solution: "GET contacts?$apply=filter(statecode eq 0)/groupby((address1_city),aggregate($count as contacts))\n",
      checks: [
        check("rows", L("The same numbers as the FetchXML of the task: contacts per city", "Ті самі числа, що й FetchXML із завдання: контакти за містами"), { rows: [["Kyiv", "4"], ["Lviv", "2"], ["Odesa", "1"]] }),
        check("apply", L("It's one request with `$apply`", "Це один запит із `$apply`"), { code: "\\$apply=" }, { status: 200 }),
      ],
    }),
    crmPractice({
      slug: "translate-anti",
      title: L("Translate 5: An anti-join to any()", "Переклад 5: Anti-join в any()"),
      mode: "webapi",
      solution: "GET accounts?$select=name&$filter=statecode eq 0 and not opportunity_parent_account/any(o:o/statecode eq 0)\n",
      checks: [check("rows", L("The same accounts as the FetchXML of the task", "Ті самі акаунти, що й FetchXML із завдання"), { rows: [["Alpine Ski House", recordId("account", 6)]] }, { code: "any\\(" })],
    }),
    fetchPractice({
      slug: "translate-sql-fetch",
      title: L("Translate 6: SQL to FetchXML", "Переклад 6: SQL у FetchXML"),
      rows: L("The same rows as the SQL of the task, in the same order", "Ті самі рядки, що й SQL із завдання, у тому ж порядку"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="account">
    <attribute name="name" groupby="true" alias="name" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <link-entity name="opportunity" from="parentaccountid" to="accountid" link-type="outer" alias="o">
      <attribute name="opportunityid" aggregate="countcolumn" alias="open_deals" />
      <filter>
        <condition attribute="statecode" operator="eq" value="0" />
      </filter>
    </link-entity>
    <order alias="name" />
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "translate-dates",
      title: L("Translate 7: A query function to FetchXML", "Переклад 7: Функція запиту у FetchXML"),
      rows: L("The same rows as the OData request of the task", "Ті самі рядки, що й запит OData із завдання"),
      solution: `<fetch>
  <entity name="opportunity">
    <attribute name="name" />
    <filter>
      <condition attribute="createdon" operator="last-x-days" value="35" />
    </filter>
  </entity>
</fetch>
`,
      checks: [check("relative", L("No dates in the query", "Без дат у запиті"), { code: "20\\d\\d-", not: true })],
    }),
    crmPractice({
      slug: "translate-in",
      title: L("Translate 8: in, three ways", "Переклад 8: in трьома способами"),
      mode: "webapi",
      solution: "GET leads?$select=fullname&$filter=Microsoft.Dynamics.CRM.In(PropertyName='leadsourcecode',PropertyValues=['3','7','9'])&$orderby=fullname\n",
      checks: [
        check("rows", L("The leads from a partner, a trade show or by word of mouth, by name", "Ліди від партнера, з виставки чи з рекомендацій, за іменем"), { rows: [["Bohdan Lytvyn", recordId("lead", 2)]], ordered: true }),
        check("in", L("The request uses the query function `In`", "Запит використовує функцію `In`"), { code: "Microsoft\\.Dynamics\\.CRM\\.In\\(" }),
      ],
    }),
    quiz("translate-quiz", L("Three languages check", "Перевірка: три мови"), [
      q("like", L("FetchXML `operator=\"like\" value=\"%ski%\"` in OData is…", "FetchXML `operator=\"like\" value=\"%ski%\"` в OData — це…"), [
        L("`contains(name,'ski')`", "`contains(name,'ski')`"),
        L("`name like '%ski%'`", "`name like '%ski%'`"),
        L("`name eq '*ski*'`", "`name eq '*ski*'`"),
      ], "a"),
      q("link", L("`<link-entity>` to a parent record (N:1) in OData is…", "`<link-entity>` до батьківського запису (N:1) в OData — це…"), [
        L("`$expand`", "`$expand`"),
        L("`$join`", "`$join`"),
        L("Impossible", "Неможливо"),
      ], "a", L("`$expand` of the lookup's navigation property", "`$expand` навігаційної властивості lookup")),
      q("children", L("Filtering parents by their children (`any`) in FetchXML is…", "Фільтр батьків за дочірніми (`any`) у FetchXML — це…"), [
        L("A `link-entity`", "`link-entity`"),
        L("An `<any>` element", "Елемент `<any>`"),
        L("Impossible", "Неможливо"),
      ], "a", L("A `link-entity` from the children, usually with `link-type=\"exists\"` or an inner join plus `distinct`", "`link-entity` до дочірніх, зазвичай із `link-type=\"exists\"` або inner join плюс `distinct`")),
      q("sql-tds", L("Where can you run real SQL against Dataverse?", "Де можна виконати справжній SQL проти Dataverse?"), [
        L("Nowhere", "Ніде"),
        L("Read-only, through the TDS endpoint", "Лише для читання, через TDS-ендпоінт"),
        L("In a plug-in, with full write access", "У плагіні, з повним доступом на запис"),
      ], "b", L("Read-only, through the TDS (SQL Server) endpoint, for example from SQL Server Management Studio", "Лише для читання, через TDS-ендпоінт (SQL Server), наприклад із SQL Server Management Studio")),
      q("having", L("*Emails that occur more than once.* What can't FetchXML do here that SQL does with `HAVING`?", "*Пошти, що трапляються більше ніж раз.* Чого тут не може FetchXML, що SQL робить через `HAVING`?"), [
        L("Group by email", "Групувати за поштою"),
        L("Filter on the count", "Фільтрувати за кількістю"),
        L("Count", "Рахувати"),
      ], "b", L("Filter on the aggregated count: you get every group and pick them yourself", "Фільтрувати за агрегованою кількістю: ви отримуєте всі групи й обираєте самі")),
      q("qe", L("Which of these speak to Dataverse in queries?", "Що з цього вміє ставити запити до Dataverse?"), [
        L("FetchXML", "FetchXML"),
        L("OData (Web API)", "OData (Web API)"),
        L("QueryExpression (SDK)", "QueryExpression (SDK)"),
        L("GraphQL", "GraphQL"),
      ], ["a", "b", "c"]),
      q("same-security", L("Does the same question return the same rows in FetchXML and in OData?", "Чи повертає те саме питання ті самі рядки у FetchXML та OData?"), [
        L("Yes, if asked as the same user", "Так, якщо питає той самий користувач"),
        L("No, OData ignores security", "Ні, OData ігнорує безпеку"),
        L("No, FetchXML sees deleted records", "Ні, FetchXML бачить видалені записи"),
      ], "a", L("Yes, if asked as the same user: both go through the same security", "Так, якщо питає той самий користувач: обидва проходять ту саму безпеку")),
    ]),
  ],
};
