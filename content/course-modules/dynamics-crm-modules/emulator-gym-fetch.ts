import type { ModuleDef } from "../types";
import { check, fetchPractice, L, lecture, q, quiz } from "./emulator-shared";

/** CRM emulator gym: FetchXML patterns from real reports. */
export const emulatorGymFetchModule: ModuleDef = {
  slug: "crm-emulator-gym-fetch",
  title: L("CRM emulator gym: FetchXML reports", "Тренажер CRM: звіти на FetchXML"),
  slides: [
    lecture("gym-fetch-patterns", L("Eight query patterns", "Вісім патернів запитів")),
    fetchPractice({
      slug: "gym-fetch-between",
      title: L("Practice: Mid-sized companies", "Практика: Середні компанії"),
      rows: L("The name and the number of employees of active accounts with 40 to 150 employees, the largest first", "Назва та кількість працівників активних акаунтів із 40–150 працівниками, найбільший перший"),
      ordered: true,
      solution: `<fetch>
  <entity name="account">
    <attribute name="name" />
    <attribute name="numberofemployees" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition attribute="numberofemployees" operator="between">
        <value>40</value>
        <value>150</value>
      </condition>
    </filter>
    <order attribute="numberofemployees" descending="true" />
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "gym-fetch-page",
      title: L("Practice: The second page", "Практика: Друга сторінка"),
      rows: L("The full names on the second page of contacts: three per page, by full name", "Повні імена з другої сторінки контактів: по три на сторінку, за іменем"),
      ordered: true,
      solution: `<fetch count="3" page="2">
  <entity name="contact">
    <attribute name="fullname" />
    <order attribute="fullname" />
  </entity>
</fetch>
`,
      checks: [check("paged", L("The query uses `count` and `page`", "Запит використовує `count` і `page`"), { code: "count\\s*=\\s*[\"']3[\"']" }, { code: "page\\s*=\\s*[\"']2[\"']" })],
    }),
    fetchPractice({
      slug: "gym-fetch-distinct",
      title: L("Practice: Who has complained?", "Практика: Хто скаржився?"),
      rows: L("The names of accounts that have at least one case, each only once, by name", "Назви акаунтів, що мають хоча б одне звернення, кожна лише раз, за назвою"),
      ordered: true,
      starter: `<fetch>
  <entity name="account">
    <attribute name="name" />
    <link-entity name="incident" from="customerid" to="accountid" />
    <order attribute="name" />
  </entity>
</fetch>
`,
      solution: `<fetch distinct="true">
  <entity name="account">
    <attribute name="name" />
    <link-entity name="incident" from="customerid" to="accountid" />
    <order attribute="name" />
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "gym-fetch-two-joins",
      title: L("Practice: Three tables in a row", "Практика: Три таблиці поспіль"),
      rows: L("For open opportunities: the opportunity's name, the account's name, the full name of the account's primary contact", "Для відкритих угод: назва угоди, назва акаунта, повне ім'я основного контакту акаунта"),
      solution: `<fetch>
  <entity name="opportunity">
    <attribute name="name" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <link-entity name="account" from="accountid" to="parentaccountid" alias="a">
      <attribute name="name" />
      <link-entity name="contact" from="contactid" to="primarycontactid" alias="c">
        <attribute name="fullname" />
      </link-entity>
    </link-entity>
  </entity>
</fetch>
`,
      checks: [check("nested", L("One `link-entity` stands inside the other", "Один `link-entity` стоїть усередині іншого"), { code: "<link-entity(?:(?!</link-entity>).)*<link-entity" })],
    }),
    fetchPractice({
      slug: "gym-fetch-unit",
      title: L("Practice: Deals of one business unit", "Практика: Угоди одного підрозділу"),
      rows: L("The opportunity's name and the owner's full name for open deals whose owner works in the unit Sales Lviv", "Назва угоди та повне ім'я власника для відкритих угод, чий власник працює в підрозділі Sales Lviv"),
      solution: `<fetch>
  <entity name="opportunity">
    <attribute name="name" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <link-entity name="systemuser" from="systemuserid" to="ownerid" alias="u">
      <attribute name="fullname" />
      <link-entity name="businessunit" from="businessunitid" to="businessunitid" alias="b">
        <filter>
          <condition attribute="name" operator="eq" value="Sales Lviv" />
        </filter>
      </link-entity>
    </link-entity>
  </entity>
</fetch>
`,
      checks: [check("unit", L("The query looks for the unit by its name", "Запит шукає підрозділ за назвою"), { code: "Sales Lviv" })],
    }),
    fetchPractice({
      slug: "gym-fetch-colleagues",
      title: L("Practice: Colleagues of Olena Koval", "Практика: Колеги Olena Koval"),
      rows: L("The full names of the other contacts of the company where Olena Koval works", "Повні імена інших контактів компанії, де працює Olena Koval"),
      solution: `<fetch>
  <entity name="contact">
    <attribute name="fullname" />
    <filter>
      <condition attribute="fullname" operator="ne" value="Olena Koval" />
    </filter>
    <link-entity name="contact" from="parentcustomerid" to="parentcustomerid" alias="olena">
      <filter>
        <condition attribute="fullname" operator="eq" value="Olena Koval" />
      </filter>
    </link-entity>
  </entity>
</fetch>
`,
      checks: [check("self", L("The name Contoso isn't in the query: it finds the company itself", "Назви Contoso в запиті немає: він сам знаходить компанію"), { code: "Contoso", not: true }, { code: "<link-entity" })],
    }),
    fetchPractice({
      slug: "gym-fetch-no-open-deal",
      title: L("Practice: No open deal", "Практика: Без відкритої угоди"),
      rows: L("The names of active accounts that have no open opportunity", "Назви активних акаунтів, що не мають відкритої угоди"),
      starter: `<fetch>
  <entity name="account">
    <attribute name="name" />
    <link-entity name="opportunity" from="parentaccountid" to="accountid" link-type="outer" alias="o" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition entityname="o" attribute="statecode" operator="ne" value="0" />
    </filter>
  </entity>
</fetch>
`,
      solution: `<fetch>
  <entity name="account">
    <attribute name="name" />
    <link-entity name="opportunity" from="parentaccountid" to="accountid" link-type="outer" alias="o">
      <filter>
        <condition attribute="statecode" operator="eq" value="0" />
      </filter>
    </link-entity>
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition entityname="o" attribute="opportunityid" operator="null" />
    </filter>
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "gym-fetch-cities",
      title: L("Practice: A summary by city", "Практика: Підсумок за містами"),
      rows: L("For each city of active accounts: the city, the number of accounts, the highest revenue; by city", "Для кожного міста активних акаунтів: місто, кількість акаунтів, найбільший дохід; за містом"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="account">
    <attribute name="address1_city" groupby="true" alias="city" />
    <attribute name="accountid" aggregate="count" alias="accounts" />
    <attribute name="revenue" aggregate="max" alias="top" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order alias="city" />
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "gym-fetch-months",
      title: L("Practice: The forecast by month", "Практика: Прогноз за місяцями"),
      rows: L("For open opportunities: the month of the estimated close date and the sum of the estimated value, by month", "Для відкритих угод: місяць очікуваної дати закриття та сума очікуваної вартості, за місяцем"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="opportunity">
    <attribute name="estimatedclosedate" groupby="true" dategrouping="month" alias="month" />
    <attribute name="estimatedvalue" aggregate="sum" alias="total" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order alias="month" />
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "gym-fetch-two-groups",
      title: L("Practice: Grouped twice", "Практика: Подвійне групування"),
      rows: L("For each account and status of its opportunities: the account, the status, the total estimated value; by account, then by status", "Для кожного акаунта й стану його угод: акаунт, стан, загальна очікувана сума; за акаунтом, потім за станом"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="opportunity">
    <attribute name="parentaccountid" groupby="true" alias="account" />
    <attribute name="statecode" groupby="true" alias="status" />
    <attribute name="estimatedvalue" aggregate="sum" alias="total" />
    <order alias="account" />
    <order alias="status" />
  </entity>
</fetch>
`,
    }),
    quiz("gym-fetch-quiz", L("Query patterns check", "Перевірка: патерни запитів"), [
      q("distinct-why", L("Contoso has two cases. A join of account with incident shows Contoso twice. What shows it once?", "У Contoso два звернення. З'єднання account з incident показує Contoso двічі. Що покаже її один раз?"), [
        L("`link-type=\"outer\"`", "`link-type=\"outer\"`"),
        L("`top=\"1\"` on `<fetch>`", "`top=\"1\"` у `<fetch>`"),
        L("`distinct=\"true\"` on `<fetch>`", "`distinct=\"true\"` у `<fetch>`"),
      ], "c"),
      q("ne-anti", L("*Accounts without an open deal.* A colleague writes: join opportunities and keep rows whose status `ne` Open. What is wrong?", "*Акаунти без відкритої угоди.* Колега пише: приєднати угоди й лишити рядки, де стан `ne` Open. Що не так?"), [
        L("Nothing, that's right", "Нічого, все правильно"),
        L("Any won deal lets an account in", "Акаунт пройде через виграну угоду"),
        L("`ne` doesn't work with choices", "`ne` не працює з виборами"),
      ], "b", L("An account with one open and one won deal gets in because of the won one", "Акаунт з однією відкритою та однією виграною угодою потрапить через виграну")),
      q("month-year", L("You group by `dategrouping=\"month\"` over three years of data. What do you get?", "Ви групуєте за `dategrouping=\"month\"` дані за три роки. Що вийде?"), [
        L("Up to 12 rows", "До 12 рядків"),
        L("Up to 36 rows", "До 36 рядків"),
        L("An error", "Помилка"),
      ], "a", L("Up to 12 rows: the same months of different years are added together", "До 12 рядків: однакові місяці різних років складаються разом")),
      q("page-order", L("Why does paging need an `<order>`?", "Навіщо посторінковому запиту `<order>`?"), [
        L("Without it records may repeat", "Без нього записи можуть повторитися"),
        L("`page` isn't allowed without it", "Без нього `page` заборонено"),
        L("It makes the query faster", "З ним запит швидший"),
      ], "a", L("Without it the same record may turn up on two pages, and another on none", "Без нього один запис може опинитися на двох сторінках, а інший — на жодній")),
      q("top-page", L("Can `top` and `page` be used in one query?", "Чи можна використати `top` і `page` в одному запиті?"), [
        L("Yes, `top` is the size of a page", "Так, `top` — це розмір сторінки"),
        L("No, they exclude each other", "Ні, вони взаємовиключні"),
      ], "b", L("No, they exclude each other: use `count` with `page`", "Ні, вони взаємовиключні: з `page` використовують `count`")),
      q("self-join", L("What is a self-join?", "Що таке self-join?"), [
        L("A query without `link-entity`", "Запит без `link-entity`"),
        L("A table linked to itself", "Таблиця, з'єднана сама з собою"),
        L("A join made by the platform", "З'єднання, яке робить платформа"),
      ], "b", L("A table linked to itself, such as contacts with other contacts of the same company", "Таблиця, приєднана сама до себе, як контакти з іншими контактами тієї ж компанії")),
      q("max-text", L("Which aggregate functions make sense for a date column?", "Які агрегатні функції мають сенс для стовпця-дати?"), [
        L("`min`", "`min`"),
        L("`max`", "`max`"),
        L("`sum`", "`sum`"),
        L("`countcolumn`", "`countcolumn`"),
      ], ["a", "b", "d"]),
    ]),
  ],
};
