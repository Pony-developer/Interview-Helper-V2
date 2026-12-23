import type { ModuleDef } from "../types";
import { check, fetchPractice, L, lecture, q, quiz } from "./emulator-shared";

const uses = (id: string, en: string, uk: string, pattern: string) => check(id, L(en, uk), { code: pattern });

/** CRM emulator lab: FetchXML against live sample data. */
export const emulatorFetchModule: ModuleDef = {
  slug: "crm-emulator-fetch",
  title: L("CRM emulator: FetchXML that runs", "Емулятор CRM: FetchXML наживо"),
  slides: [
    lecture("lab-fetch-console", L("Running FetchXML in the emulator", "Виконуємо FetchXML в емуляторі")),
    fetchPractice({
      slug: "lab-fetch-active",
      title: L("Practice: Accounts in two cities", "Практика: Акаунти у двох містах"),
      rows: L("The name and the city of every active account in Kyiv or Lviv, by name", "Назва та місто кожного активного акаунта в Києві чи Львові, за назвою"),
      ordered: true,
      solution: `<fetch>
  <entity name="account">
    <attribute name="name" />
    <attribute name="address1_city" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition attribute="address1_city" operator="in">
        <value>Kyiv</value>
        <value>Lviv</value>
      </condition>
    </filter>
    <order attribute="name" />
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "lab-fetch-top",
      title: L("Practice: The three biggest deals", "Практика: Три найбільші угоди"),
      rows: L("The name and the estimated value of the three biggest open opportunities, the biggest first", "Назва й очікувана сума трьох найбільших відкритих угод, найбільша перша"),
      ordered: true,
      solution: `<fetch top="3">
  <entity name="opportunity">
    <attribute name="name" />
    <attribute name="estimatedvalue" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order attribute="estimatedvalue" descending="true" />
  </entity>
</fetch>
`,
      checks: [uses("top", "The query itself asks for three rows", "Запит сам просить три рядки", "top\\s*=\\s*[\"']3[\"']|count\\s*=\\s*[\"']3[\"']")],
    }),
    fetchPractice({
      slug: "lab-fetch-like",
      title: L("Practice: Sales people with an email", "Практика: Продавці з поштою"),
      rows: L("The full name and the email of contacts whose job title contains `Sales` and who have an email, by full name", "Повне ім'я та пошта контактів, у чиїй посаді є `Sales` і в яких є пошта, за іменем"),
      ordered: true,
      solution: `<fetch>
  <entity name="contact">
    <attribute name="fullname" />
    <attribute name="emailaddress1" />
    <filter>
      <condition attribute="jobtitle" operator="like" value="%Sales%" />
      <condition attribute="emailaddress1" operator="not-null" />
    </filter>
    <order attribute="fullname" />
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "lab-fetch-or",
      title: L("Practice: Hot or big", "Практика: Гаряча або велика"),
      rows: L("The names of open opportunities that are Hot or worth more than 50 000", "Назви відкритих угод, що гарячі (Hot) або дорожчі за 50 000"),
      starter: `<fetch>
  <entity name="opportunity">
    <attribute name="name" />
    <filter type="or">
      <condition attribute="statecode" operator="eq" value="0" />
      <condition attribute="opportunityratingcode" operator="eq" value="1" />
      <condition attribute="estimatedvalue" operator="gt" value="50000" />
    </filter>
  </entity>
</fetch>
`,
      solution: `<fetch>
  <entity name="opportunity">
    <attribute name="name" />
    <filter type="and">
      <condition attribute="statecode" operator="eq" value="0" />
      <filter type="or">
        <condition attribute="opportunityratingcode" operator="eq" value="1" />
        <condition attribute="estimatedvalue" operator="gt" value="50000" />
      </filter>
    </filter>
  </entity>
</fetch>
`,
      checks: [
        uses("and", "The query still checks that the opportunity is open", "Запит і далі перевіряє, що угода відкрита", "attribute\\s*=\\s*[\"']statecode[\"']"),
        uses("rating", "…and its rating", "…і її рейтинг", "attribute\\s*=\\s*[\"']opportunityratingcode[\"']"),
      ],
    }),
    fetchPractice({
      slug: "lab-fetch-dates",
      title: L("Practice: Deals that close soon", "Практика: Угоди, що скоро закриються"),
      rows: L("The name and the estimated close date of open opportunities that should close in the next two months, the earliest first", "Назва й очікувана дата закриття відкритих угод, що мають закритися протягом двох місяців, найраніша перша"),
      ordered: true,
      solution: `<fetch>
  <entity name="opportunity">
    <attribute name="name" />
    <attribute name="estimatedclosedate" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition attribute="estimatedclosedate" operator="next-x-months" value="2" />
    </filter>
    <order attribute="estimatedclosedate" />
  </entity>
</fetch>
`,
      checks: [check("relative", L("No dates are written in the query: it must work next month too", "У запиті немає дат: він має працювати й наступного місяця"), { code: "20\\d\\d-\\d\\d", not: true }, { code: "next-x-" })],
    }),
    lecture("lab-fetch-joins", L("Joins: link-entity, inner and outer", "З'єднання: link-entity, inner та outer")),
    fetchPractice({
      slug: "lab-fetch-join",
      title: L("Practice: Contacts of the Lviv accounts", "Практика: Контакти львівських акаунтів"),
      rows: L("The contact's full name, then the account's name, for contacts of accounts in Lviv", "Повне ім'я контакту, потім назва акаунта, для контактів акаунтів у Львові"),
      solution: `<fetch>
  <entity name="contact">
    <attribute name="fullname" />
    <link-entity name="account" from="accountid" to="parentcustomerid" alias="a">
      <attribute name="name" />
      <filter>
        <condition attribute="address1_city" operator="eq" value="Lviv" />
      </filter>
    </link-entity>
  </entity>
</fetch>
`,
      checks: [uses("join", "The query joins the two tables", "Запит з'єднує дві таблиці", "<link-entity")],
    }),
    fetchPractice({
      slug: "lab-fetch-anti-join",
      title: L("Practice: Accounts without contacts", "Практика: Акаунти без контактів"),
      rows: L("The names of active accounts that have no contacts, in alphabetical order", "Назви активних акаунтів, що не мають контактів, за абеткою"),
      ordered: true,
      solution: `<fetch>
  <entity name="account">
    <attribute name="name" />
    <link-entity name="contact" from="parentcustomerid" to="accountid" link-type="outer" alias="c" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
      <condition entityname="c" attribute="contactid" operator="null" />
    </filter>
    <order attribute="name" />
  </entity>
</fetch>
`,
      checks: [uses("outer", "The query uses an outer join and looks for what it didn't find", "Запит використовує outer join і шукає те, чого він не знайшов", "link-type\\s*=\\s*[\"']outer[\"']")],
    }),
    lecture("lab-fetch-aggregates", L("Aggregates: counts and sums", "Агрегати: кількість і суми")),
    fetchPractice({
      slug: "lab-fetch-sum",
      title: L("Practice: The pipeline by owner", "Практика: Воронка за власником"),
      rows: L("For each owner of open opportunities: the owner, the total estimated value, the number of opportunities; the biggest total first", "Для кожного власника відкритих угод: власник, загальна очікувана сума, кількість угод; найбільша сума перша"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="opportunity">
    <attribute name="ownerid" groupby="true" alias="owner" />
    <attribute name="estimatedvalue" aggregate="sum" alias="total" />
    <attribute name="opportunityid" aggregate="count" alias="deals" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <order alias="total" descending="true" />
  </entity>
</fetch>
`,
    }),
    fetchPractice({
      slug: "lab-fetch-count-join",
      title: L("Practice: How many contacts has each account", "Практика: Скільки контактів у кожного акаунта"),
      rows: L("Every active account's name and its number of contacts (0 too), by name", "Назва кожного активного акаунта та кількість його контактів (і 0 теж), за назвою"),
      ordered: true,
      solution: `<fetch aggregate="true">
  <entity name="account">
    <attribute name="name" groupby="true" alias="account" />
    <filter>
      <condition attribute="statecode" operator="eq" value="0" />
    </filter>
    <link-entity name="contact" from="parentcustomerid" to="accountid" link-type="outer" alias="c">
      <attribute name="contactid" aggregate="countcolumn" alias="contacts" />
    </link-entity>
    <order alias="account" />
  </entity>
</fetch>
`,
    }),
    quiz("emulator-fetch-quiz", L("Running FetchXML check", "Перевірка: FetchXML наживо"), [
      q("inner-loses", L("The emulator has 5 active accounts, and 2 of them have no contacts. How many *different* accounts does an inner join of account with contact show?", "В емуляторі 5 активних акаунтів, і 2 з них не мають контактів. Скільки *різних* акаунтів покаже inner join account з contact?"), [L("5", "5"), L("3", "3"), L("2", "2")], "b"),
      q("outer-filter", L("An outer join to contact, plus a `<filter>` on the contact's city. Accounts without such contacts must stay in the result. Where does the filter go?", "Outer join до contact плюс `<filter>` за містом контакту. Акаунти без таких контактів мають лишитися в результаті. Де має бути фільтр?"), [
        L("Inside the `<link-entity>`", "Усередині `<link-entity>`"),
        L("In the main `<entity>`, with `entityname`", "В основному `<entity>`, з `entityname`"),
        L("It doesn't matter", "Байдуже"),
      ], "a", L("Inside the `<link-entity>`: it becomes a part of the join", "Усередині `<link-entity>`: він стає частиною з'єднання")),
      q("count-kinds", L("Accounts are joined with contacts by an outer join and grouped. For an account with no contacts, what do `count` and `countcolumn` on `contactid` give?", "Акаунти з'єднано з контактами через outer join і згруповано. Що дадуть `count` і `countcolumn` за `contactid` для акаунта без контактів?"), [
        L("Both give 0", "Обидва дають 0"),
        L("`count` gives 1", "`count` дає 1"),
        L("`count` gives 0, `countcolumn` gives 1", "`count` дає 0, `countcolumn` дає 1"),
      ], "b", L("`count` gives 1 (there is one row), `countcolumn` gives 0 (its contactid is empty)", "`count` дає 1 (рядок один), `countcolumn` дає 0 (contactid порожній)")),
      q("choice-filter", L("What is wrong with `<condition attribute=\"statecode\" operator=\"eq\" value=\"Active\" />`?", "Що не так із `<condition attribute=\"statecode\" operator=\"eq\" value=\"Active\" />`?"), [
        L("Nothing", "Нічого"),
        L("`statecode` can't be used in a filter", "`statecode` не можна використовувати у фільтрі"),
        L("A choice is compared by its number: `value=\"0\"`", "Вибір порівнюють за числом: `value=\"0\"`"),
      ], "c"),
      q("alias", L("Which of these does an aggregate query need?", "Що з цього потрібно агрегатному запиту?"), [
        L("`aggregate=\"true\"` on `<fetch>`", "`aggregate=\"true\"` у `<fetch>`"),
        L("An `alias` on every attribute", "`alias` у кожного атрибута"),
        L("`aggregate` or `groupby` on every attribute", "`aggregate` або `groupby` у кожного атрибута"),
        L("`distinct=\"true\"` on `<fetch>`", "`distinct=\"true\"` у `<fetch>`"),
      ], ["a", "b", "c"]),
      q("nested", L("How do you write *open AND (hot OR big)*?", "Як записати *відкрита І (гаряча АБО велика)*?"), [
        L("One `<filter type=\"or\">` with three conditions", "Один `<filter type=\"or\">` з трьома умовами"),
        L("An `or` filter inside an `and` filter", "Фільтр `or` усередині фільтра `and`"),
        L("Two `<entity>` elements", "Два елементи `<entity>`"),
      ], "b", L("A `<filter type=\"and\">` that contains a condition and a `<filter type=\"or\">`", "`<filter type=\"and\">`, що містить умову та `<filter type=\"or\">`")),
      q("order-aggregate", L("How does an aggregate query sort by its sum?", "Як агрегатний запит сортує за сумою?"), [
        L("`<order alias=\"total\" descending=\"true\" />`", "`<order alias=\"total\" descending=\"true\" />`"),
        L("`<order attribute=\"estimatedvalue\" descending=\"true\" />`", "`<order attribute=\"estimatedvalue\" descending=\"true\" />`"),
        L("It can't be sorted", "Його не можна сортувати"),
      ], "a"),
    ]),
  ],
};
