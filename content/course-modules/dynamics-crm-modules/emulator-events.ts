import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

/** Ids of records in custom tables: every custom table counts from 1. */
const custom = (n: number) => `cc000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const SUMMIT = custom(1);
const MEETUP = custom(2);

/** The data model of the project, without data. */
const MODEL = `table add new_event "Event" "Events"
column add new_event new_date datetime "Date"
column add new_event new_city text "City"
column add new_event new_capacity int "Capacity"
table add new_registration "Registration" "Registrations"
column add new_registration new_eventid lookup "Event" new_event
column add new_registration new_contactid lookup "Contact" contact
column add new_registration new_status choice "Status" "Registered, Attended, Cancelled"`;

const register = (contact: number, event = SUMMIT, extra = "") =>
  `POST new_registrations {"new_name":"R${contact}","new_eventid@odata.bind":"/new_events(${event})","new_contactid@odata.bind":"/contacts(${recordId("contact", contact)})"${extra}}`;

/** Two events, and two people registered for the CRM Summit (Maksym Kravets, Sofia Tkachenko). */
const EVENTS = `${MODEL}
POST new_events {"new_name":"CRM Summit","new_date":"2026-04-10","new_city":"Kyiv","new_capacity":3}
POST new_events {"new_name":"Lviv Meetup","new_date":"2026-03-20","new_city":"Lviv","new_capacity":50}
${register(4, SUMMIT, ',"new_status":100000000')}
${register(5, SUMMIT, ',"new_status":100000000')}`;

/** CRM emulator project: an event management app on custom tables. */
export const emulatorEventsProjectModule: ModuleDef = {
  slug: "crm-emulator-events-project",
  title: L("CRM emulator project: an events app", "Проєкт в емуляторі CRM: застосунок для подій"),
  slides: [
    lecture("events-brief", L("The brief: events and registrations", "Завдання: події та реєстрації")),
    crmPractice({
      slug: "events-model",
      title: L("Events 1: The data model", "Події 1: Модель даних"),
      mode: "app",
      solution: MODEL,
      checks: [
        check("event", L("`new_event` has a date `new_date`, a text `new_city` and a whole number `new_capacity`", "`new_event` має дату `new_date`, текст `new_city` і ціле число `new_capacity`"), { column: "new_event.new_date", type: "datetime" }, { column: "new_event.new_city", type: "text" }, { column: "new_event.new_capacity", type: "int" }),
        check("links", L("`new_registration` points at an event (`new_eventid`) and a contact (`new_contactid`)", "`new_registration` посилається на подію (`new_eventid`) і контакт (`new_contactid`)"), { column: "new_registration.new_eventid", type: "lookup", target: "new_event" }, { column: "new_registration.new_contactid", type: "lookup", target: "contact" }),
        check("status", L("`new_status` is a choice: Registered, Attended, Cancelled", "`new_status` — вибір: Registered, Attended, Cancelled"), { column: "new_registration.new_status", type: "choice", options: ["Registered", "Attended", "Cancelled"] }),
      ],
    }),
    crmPractice({
      slug: "events-register",
      title: L("Events 2: Register two guests", "Події 2: Зареєструйте двох гостей"),
      mode: "webapi",
      seed: EVENTS,
      solution: `POST new_registrations
{
  "new_name": "Olena at the Summit",
  "new_status": 100000000,
  "new_eventid@odata.bind": "/new_events(${SUMMIT})",
  "new_contactid@odata.bind": "/contacts(${recordId("contact", 1)})"
}

POST new_registrations
{
  "new_name": "Taras at the Meetup",
  "new_status": 100000000,
  "new_eventid@odata.bind": "/new_events(${MEETUP})",
  "new_contactid@odata.bind": "/contacts(${recordId("contact", 2)})"
}
`,
      checks: [
        check("olena", L("Olena Koval is registered for the CRM Summit", "Olena Koval зареєстрована на CRM Summit"), { record: "new_registration", where: { new_contactid: "Olena Koval", new_eventid: "CRM Summit", new_status: "Registered" }, count: 1 }),
        check("taras", L("Taras Melnyk is registered for the Lviv Meetup", "Taras Melnyk зареєстрований на Lviv Meetup"), { record: "new_registration", where: { new_contactid: "Taras Melnyk", new_eventid: "Lviv Meetup", new_status: "Registered" }, count: 1 }),
        check("bind", L("Both use `@odata.bind`", "Обидва використовують `@odata.bind`"), { code: "new_eventid@odata\\.bind[\\s\\S]*new_eventid@odata\\.bind" }, { status: 204 }),
      ],
    }),
    crmPractice({
      slug: "events-capacity",
      title: L("Events 3: Sold out", "Події 3: Місць немає"),
      mode: "plugin",
      seed: EVENTS,
      register: ["step add CheckSeats Create of new_registration preoperation"],
      demo: [register(1), register(2)],
      starter: `// new_status: 100000000 Registered, 100000001 Attended, 100000002 Cancelled
plugin("CheckSeats", (context, service, trace) => {

});
`,
      solution: `plugin("CheckSeats", (context, service, trace) => {
  const registration = context.InputParameters["Target"];
  const eventRef = registration.GetAttributeValue("new_eventid");
  if (!eventRef) return;

  const event = service.Retrieve("new_event", eventRef.Id, new ColumnSet("new_name", "new_capacity"));
  const capacity = event.GetAttributeValue("new_capacity");
  if (capacity === null) return;

  const query = new QueryExpression("new_registration");
  query.ColumnSet = new ColumnSet("new_registrationid");
  query.Criteria.AddCondition("new_eventid", ConditionOperator.Equal, eventRef.Id);
  query.Criteria.AddCondition("new_status", ConditionOperator.NotEqual, 100000002);
  const taken = service.RetrieveMultiple(query).Entities.length;
  trace.Trace("{0} of {1} seats taken", taken, capacity);
  if (taken >= capacity) throw new InvalidPluginExecutionException(event["new_name"] + " is sold out.");
});
`,
      checks: [
        after("last", L("The third seat of the CRM Summit can be taken", "Третє місце на CRM Summit можна зайняти"), [register(1)], { status: 204 }, { code: "throw" }),
        after("full", L("A fourth registration is refused: `CRM Summit is sold out.`", "Четверту реєстрацію відхилено: `CRM Summit is sold out.`"), [register(1), register(2)], { status: 400 }, { output: "CRM Summit is sold out" }),
        after("cancelled", L("A cancelled registration frees its seat", "Скасована реєстрація звільняє місце"), [register(1, SUMMIT, ',"new_status":100000002'), register(2)], { status: 204 }, { code: "new_status" }),
        after("other", L("The Lviv Meetup has plenty of room", "На Lviv Meetup місця досить"), [register(1), register(2, MEETUP)], { status: 204 }, { code: "new_capacity" }),
      ],
    }),
    crmPractice({
      slug: "events-name",
      title: L("Events 4: A name nobody has to type", "Події 4: Назва, яку не треба вводити"),
      mode: "plugin",
      seed: EVENTS,
      register: ["step add NameIt Create of new_registration preoperation"],
      demo: [`POST new_registrations {"new_eventid@odata.bind":"/new_events(${MEETUP})","new_contactid@odata.bind":"/contacts(${recordId("contact", 1)})"}`, "view new_registration"],
      starter: `// The name of a registration: "<contact's full name> @ <event's name>".
plugin("NameIt", (context, service, trace) => {

});
`,
      solution: `plugin("NameIt", (context, service, trace) => {
  const registration = context.InputParameters["Target"];
  const contact = registration.GetAttributeValue("new_contactid");
  const event = registration.GetAttributeValue("new_eventid");
  if (!contact || !event) return;

  const person = service.Retrieve("contact", contact.Id, new ColumnSet("fullname"));
  const occasion = service.Retrieve("new_event", event.Id, new ColumnSet("new_name"));
  registration["new_name"] = person["fullname"] + " @ " + occasion["new_name"];
});
`,
      checks: [
        after("name", L("Olena's registration for the Lviv Meetup is called `Olena Koval @ Lviv Meetup`", "Реєстрація Olena на Lviv Meetup зветься `Olena Koval @ Lviv Meetup`"), [`POST new_registrations {"new_eventid@odata.bind":"/new_events(${MEETUP})","new_contactid@odata.bind":"/contacts(${recordId("contact", 1)})"}`], { status: 204 }, { record: "new_registration", where: { new_name: "Olena Koval @ Lviv Meetup" }, count: 1 }),
        after("over", L("A typed name is replaced too, so all names look the same", "Введену назву теж замінено, тож усі назви однакові на вигляд"), [`POST new_registrations {"new_name":"whatever","new_eventid@odata.bind":"/new_events(${SUMMIT})","new_contactid@odata.bind":"/contacts(${recordId("contact", 2)})"}`], { record: "new_registration", where: { new_name: "Taras Melnyk @ CRM Summit" }, count: 1 }),
        after("half", L("A registration without a contact is saved as it is", "Реєстрація без контакту зберігається як є"), [`POST new_registrations {"new_name":"Walk-in","new_eventid@odata.bind":"/new_events(${SUMMIT})"}`], { status: 204 }, { record: "new_registration", where: { new_name: "Walk-in" }, count: 1 }, { code: "new_name" }),
      ],
    }),
    crmPractice({
      slug: "events-form",
      title: L("Events 5: A helpful registration form", "Події 5: Корисна форма реєстрації"),
      mode: "form",
      seed: `${EVENTS}
handler add new_registration onload Contoso.Registration.onLoad
handler add new_registration onchange new_eventid Contoso.Registration.onEvent`,
      demo: ["new new_registration", 'set new_eventid "CRM Summit"'],
      starter: `var Contoso = window.Contoso || {};
Contoso.Registration = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    // a new registration starts as Registered (100000000)
  },

  onEvent: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    // INFO: "<event> takes place in <city>"
  }
};
`,
      solution: `var Contoso = window.Contoso || {};
Contoso.Registration = {
  onLoad: function (executionContext) {
    const formContext = executionContext.getFormContext();
    if (formContext.ui.getFormType() === 1) formContext.getAttribute("new_status").setValue(100000000);
  },

  onEvent: async function (executionContext) {
    const formContext = executionContext.getFormContext();
    formContext.ui.clearFormNotification("where");
    const event = formContext.getAttribute("new_eventid").getValue();
    if (!event) return;
    const row = await Xrm.WebApi.retrieveRecord("new_event", event[0].id, "?$select=new_city");
    formContext.ui.setFormNotification(event[0].name + " takes place in " + row.new_city, "INFO", "where");
  }
};
`,
      checks: [
        after("status", L("A new registration starts as Registered", "Нова реєстрація починається зі статусу Registered"), ["new new_registration"], { field: "new_status", value: "Registered" }, { dialog: null }),
        after("where", L("Choosing the CRM Summit says `CRM Summit takes place in Kyiv`", "Вибір CRM Summit каже `CRM Summit takes place in Kyiv`"), ["new new_registration", 'set new_eventid "CRM Summit"'], { notification: "^CRM Summit takes place in Kyiv$", level: "INFO" }),
        after("switch", L("Switching to the Lviv Meetup updates it", "Перехід на Lviv Meetup його оновлює"), ["new new_registration", 'set new_eventid "CRM Summit"', 'set new_eventid "Lviv Meetup"'], { notification: "^Lviv Meetup takes place in Lviv$" }),
        after("clear", L("Clearing the event removes it", "Очищення події його прибирає"), ["new new_registration", 'set new_eventid "CRM Summit"', "clear new_eventid"], { notification: null }, { dialog: null }, { code: "retrieveRecord" }),
      ],
    }),
    crmPractice({
      slug: "events-report",
      title: L("Events 6: Who is coming?", "Події 6: Хто прийде?"),
      mode: "fetch",
      seed: `${EVENTS}
${register(1, MEETUP, ',"new_status":100000000')}
${register(2, MEETUP, ',"new_status":100000002')}
${register(6, MEETUP, ',"new_status":100000001')}`,
      solution: `<fetch aggregate="true">
  <entity name="new_registration">
    <attribute name="new_registrationid" aggregate="count" alias="guests" />
    <filter>
      <condition attribute="new_status" operator="ne" value="100000002" />
    </filter>
    <link-entity name="new_event" from="new_eventid" to="new_eventid" alias="e">
      <attribute name="new_name" groupby="true" alias="event" />
    </link-entity>
    <order alias="event" />
  </entity>
</fetch>
`,
      checks: [check("rows", L("For each event: the number of registrations that aren't cancelled, then the event's name, by event", "Для кожної події: кількість нескасованих реєстрацій, потім назва події, за подією"), { rows: [["2", "CRM Summit"], ["2", "Lviv Meetup"]], ordered: true })],
    }),
    crmPractice({
      slug: "events-security",
      title: L("Events 7: Who may do what", "Події 7: Хто що може"),
      mode: "app",
      seed: MODEL,
      solution: `role add "Event Coordinator"
role set "Event Coordinator" new_event * org
role set "Event Coordinator" new_registration * org
role assign "Event Coordinator" "Yulia Danylenko"
role set Salesperson new_event read,appendto org
role set Salesperson new_registration create,read,write,append user`,
      checks: [
        after("yulia", L("Yulia Danylenko can create an event", "Yulia Danylenko може створити подію"), ['runas "Yulia Danylenko"', 'POST new_events {"new_name":"Odesa Day"}'], { status: 204 }),
        after("roman", L("Roman Petrenko can register his contact Olena Koval for it", "Roman Petrenko може зареєструвати на неї свою контактну особу Olena Koval"), ['runas "Yulia Danylenko"', 'POST new_events {"new_name":"Odesa Day"}', 'runas "Roman Petrenko"', `POST new_registrations {"new_name":"Olena","new_eventid@odata.bind":"/new_events(${SUMMIT})","new_contactid@odata.bind":"/contacts(${recordId("contact", 1)})"}`], { status: 204 }),
        after("noevent", L("Roman can't create events", "Roman не може створювати події"), ['runas "Roman Petrenko"', 'POST new_events {"new_name":"Mine"}'], { status: 403 }, { code: "role" }),
        after("others", L("Roman doesn't see Yulia's registrations", "Roman не бачить реєстрацій Yulia"), ['runas "Yulia Danylenko"', 'POST new_events {"new_name":"Odesa Day"}', `POST new_registrations {"new_name":"Hers","new_eventid@odata.bind":"/new_events(${SUMMIT})"}`, 'runas "Roman Petrenko"', "GET new_registrations?$select=new_name"], { status: 200 }, { output: "^(?!.*Hers)" }, { code: "role" }),
      ],
    }),
    crmPractice({
      slug: "events-checkin",
      title: L("Events 8: The day of the event", "Події 8: День події"),
      mode: "webapi",
      seed: EVENTS,
      solution: `GET new_registrations?$select=new_name,_new_contactid_value&$filter=_new_eventid_value eq ${SUMMIT}

PATCH new_registrations(${custom(1)})
{ "new_status": 100000001 }

PATCH new_registrations(${custom(2)})
{ "new_status": 100000002 }

PATCH new_events(${SUMMIT})
{ "statecode": 1 }
`,
      checks: [
        check("find", L("A query finds the registrations of the CRM Summit", "Запит знаходить реєстрації на CRM Summit"), { code: `_new_eventid_value eq ${SUMMIT}` }),
        check("came", L("Maksym Kravets attended", "Maksym Kravets прийшов"), { record: "new_registration", where: { new_contactid: "Maksym Kravets", new_status: "Attended" } }),
        check("missed", L("Sofia Tkachenko's registration is cancelled", "Реєстрацію Sofia Tkachenko скасовано"), { record: "new_registration", where: { new_contactid: "Sofia Tkachenko", new_status: "Cancelled" } }),
        check("over", L("The CRM Summit is inactive; the Lviv Meetup isn't", "CRM Summit неактивна; Lviv Meetup — ні"), { record: "new_event", where: { new_name: "CRM Summit", statecode: "Inactive" } }, { record: "new_event", where: { new_name: "Lviv Meetup", statecode: "Active" } }),
      ],
    }),
    quiz("events-quiz", L("Custom tables check", "Перевірка: власні таблиці"), [
      q("why-table", L("Why is a registration its own table and not a lookup to the event on the contact?", "Чому реєстрація — окрема таблиця, а не lookup на подію в контакті?"), [
        L("A registration has data of its own", "Реєстрація має власні дані"),
        L("Lookups can't point at custom tables", "Lookup не може посилатися на власні таблиці"),
        L("It's faster", "Так швидше"),
      ], "a", L("A contact may attend many events, and a registration has data of its own (status)", "Контакт може відвідати багато подій, а реєстрація має власні дані (статус)")),
      q("nn", L("What is this pattern called: two 1:N relationships through a table of its own?", "Як називається цей патерн: два зв'язки 1:N через окрему таблицю?"), [
        L("A manual N:N", "Ручний N:N"),
        L("A self-join", "Self-join"),
        L("A rollup", "Rollup"),
      ], "a", L("A manual (custom) N:N relationship, with an intersect table you control", "Ручний (власний) зв'язок N:N із проміжною таблицею, якою ви керуєте")),
      q("nn-native", L("When is the platform's native N:N relationship enough?", "Коли досить вбудованого зв'язку N:N платформи?"), [
        L("When the link has no data of its own", "Коли зв'язок не має власних даних"),
        L("Never", "Ніколи"),
        L("When there are fewer than 100 records", "Коли записів менше 100"),
      ], "a", L("When the link carries no data of its own, such as contacts interested in products", "Коли зв'язок не має власних даних, як-от «контакти, зацікавлені в продуктах»")),
      q("capacity", L("Two people take the last seat at the same moment. What can happen with the plug-in from this project?", "Двоє займають останнє місце одночасно. Що може статися з плагіном із цього проєкту?"), [
        L("Nothing: plug-ins never run at the same time", "Нічого: плагіни ніколи не виконуються одночасно"),
        L("Both may count the same number and both get in", "Обидва можуть порахувати те саме число й обидва пройдуть"),
        L("Both are refused", "Обох відхилять"),
      ], "b"),
      q("new-table-roles", L("You created two tables. Why can't salespeople see them?", "Ви створили дві таблиці. Чому продавці їх не бачать?"), [
        L("New tables need a few minutes", "Новим таблицям потрібно кілька хвилин"),
        L("No role grants privileges on them until you add them", "Жодна роль не дає на них привілеїв, доки ви їх не додасте"),
        L("Custom tables are for administrators only", "Власні таблиці лише для адміністраторів"),
      ], "b"),
      q("appendto", L("Roman can create registrations, yet linking one to an event fails. What is missing?", "Roman може створювати реєстрації, але прив'язка до події падає. Чого бракує?"), [
        L("Write on the event", "Write на подію"),
        L("Append To on the event", "Append To на подію"),
        L("Delete on the registration", "Delete на реєстрацію"),
      ], "b"),
    ]),
  ],
};
