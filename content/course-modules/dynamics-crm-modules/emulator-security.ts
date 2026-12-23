import type { ModuleDef } from "../types";
import { after, check, crmPractice, L, lecture, q, quiz, recordId } from "./emulator-shared";

const CONTOSO = recordId("account", 1);
const FABRIKAM = recordId("account", 2);
const ROMAN = 'runas "Roman Petrenko"';
const KATERYNA = 'runas "Kateryna Moroz"';

/** CRM emulator lab: security roles, sharing and teams. */
export const emulatorSecurityModule: ModuleDef = {
  slug: "crm-emulator-security",
  title: L("CRM emulator: security you can try", "Емулятор CRM: безпека на практиці"),
  slides: [
    lecture("lab-security-tour", L("Users, units and roles in the emulator", "Користувачі, підрозділи та ролі в емуляторі")),
    crmPractice({
      slug: "lab-role-depth",
      title: L("Practice: Let salespeople see every account", "Практика: Хай продавці бачать усі акаунти"),
      mode: "app",
      solution: "role set Salesperson account read org",
      checks: [
        after("see", L("Roman Petrenko can open Fabrikam, which belongs to Lviv", "Roman Petrenko може відкрити Fabrikam, що належить Львову"), [ROMAN, 'open account "Fabrikam"'], { ok: true }),
        after("edit", L("…but still can't change it", "…але досі не може його змінити"), [ROMAN, 'open account "Fabrikam"', "GET WhoAmI", `PATCH accounts(${FABRIKAM}) {"telephone1":"1"}`], { status: 403 }),
        after("others", L("Contacts haven't opened up: Maksym Kravets stays invisible to him", "Контакти не відкрилися: Maksym Kravets йому не видно"), [ROMAN, 'open account "Fabrikam"', 'open contact "Maksym Kravets"'], { error: "ReadAccess" }),
      ],
    }),
    crmPractice({
      slug: "lab-share",
      title: L("Practice: One record for one colleague", "Практика: Один запис для однієї колеги"),
      mode: "app",
      solution: `open account "Contoso"
share "Kateryna Moroz" read,write`,
      checks: [
        after("read", L("Kateryna Moroz can open Contoso", "Kateryna Moroz може відкрити Contoso"), [KATERYNA, 'open account "Contoso"'], { ok: true }),
        after("write", L("…and change it", "…і змінити"), [KATERYNA, 'open account "Contoso"', "set address1_city Lviv", "save"], { ok: true }),
        after("only", L("Litware, of the same owner, is still closed to her", "Litware того самого власника для неї закритий"), [KATERYNA, 'open account "Contoso"', 'open account "Litware"'], { error: "ReadAccess" }),
        after("roles", L("No roles were changed", "Ролей не змінено"), [KATERYNA, 'open account "Contoso"'], { ok: true }, { code: "\\brole\\b", not: true }),
      ],
    }),
    crmPractice({
      slug: "lab-own-role",
      title: L("Practice: An extra role for one person", "Практика: Додаткова роль для однієї людини"),
      mode: "app",
      solution: `role add "Contact Cleaner"
role set "Contact Cleaner" contact delete user
role assign "Contact Cleaner" "Roman Petrenko"`,
      checks: [
        after("own", L("Roman can delete his own contact Taras Melnyk", "Roman може видалити власний контакт Taras Melnyk"), [ROMAN, 'open contact "Taras Melnyk"', "delete"], { ok: true }),
        after("kateryna", L("Kateryna, also a salesperson, still can't delete her contact", "Kateryna, теж продавчиня, досі не може видалити свій контакт"), [KATERYNA, 'open contact "Sofia Tkachenko"', "delete"], { error: "prvDelete" }),
        after("limit", L("The new role goes no further than his own records", "Нова роль не сягає далі його власних записів"), [ROMAN, `DELETE contacts(${recordId("contact", 8)})`], { status: 403 }, { output: "DeleteAccess" }),
      ],
    }),
    crmPractice({
      slug: "lab-column-security",
      title: L("Practice: Hide the credit limit", "Практика: Сховайте кредитний ліміт"),
      mode: "app",
      solution: `secure account.creditlimit
allow "Viktor Hrytsenko" account.creditlimit read`,
      checks: [
        after("hidden", L("Roman reads Contoso's credit limit as empty", "Roman бачить кредитний ліміт Contoso порожнім"), [ROMAN, `GET accounts(${CONTOSO})?$select=name,creditlimit`], { status: 200 }, { output: '"creditlimit": null' }),
        after("visible", L("The manager Viktor Hrytsenko sees 50 000", "Менеджер Viktor Hrytsenko бачить 50 000"), ['runas "Viktor Hrytsenko"', `GET accounts(${CONTOSO})?$select=name,creditlimit`], { output: '"creditlimit": 50000' }, { code: "secure" }),
        after("locked", L("…but can't change it", "…але не може змінити"), ['runas "Viktor Hrytsenko"', `PATCH accounts(${CONTOSO}) {"creditlimit":1}`], { status: 403 }),
        after("rest", L("Roman can still change the phone", "Roman і далі може змінити телефон"), [ROMAN, `PATCH accounts(${CONTOSO}) {"telephone1":"1"}`], { status: 204 }, { code: "secure" }),
      ],
    }),
    lecture("lab-security-recipes", L("Which security tool to use", "Який інструмент безпеки обрати")),
    crmPractice({
      slug: "lab-team-access",
      title: L("Practice: Access through a team", "Практика: Доступ через команду"),
      mode: "app",
      solution: `role add "Account Reader"
role set "Account Reader" account read bu
team add "Lviv Helpers" "Sales Lviv"
team member "Lviv Helpers" "Roman Petrenko"
role assign "Account Reader" "Lviv Helpers"`,
      checks: [
        after("lviv", L("Roman can open Adventure Works of the Lviv unit", "Roman може відкрити Adventure Works львівського підрозділу"), [ROMAN, 'open account "Adventure Works"'], { ok: true }),
        after("top", L("…but not Alpine Ski House, which belongs to the unit above", "…але не Alpine Ski House, що належить підрозділу вище"), [ROMAN, 'open account "Adventure Works"', 'open account "Alpine Ski House"'], { error: "ReadAccess" }),
        check("team", L("It's the team that has the role: Roman's own roles and Salesperson haven't changed", "Роль має команда: власні ролі Roman і Salesperson не змінилися"), { record: "team", count: 3 }, { code: 'role set "?Salesperson|role assign "[^"]*" "Roman', not: true }),
      ],
    }),
    crmPractice({
      slug: "lab-append",
      title: L("Practice: Why can't he create a case?", "Практика: Чому він не може створити звернення?"),
      mode: "app",
      solution: "role set Salesperson incident create,append user",
      checks: [
        after("create", L("Roman can create a case for Contoso", "Roman може створити звернення для Contoso"), [ROMAN, `POST incidents {"title":"New one","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`], { status: 204 }, { record: "incident", where: { title: "New one", customerid: "Contoso" } }),
        after("fabrikam", L("…but not for Fabrikam, which he can't see", "…але не для Fabrikam, якого він не бачить"), [ROMAN, `POST incidents {"title":"New one","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`, `POST incidents {"title":"Sneaky","customerid_account@odata.bind":"/accounts(${FABRIKAM})"}`], { status: 403 }),
        after("write", L("He got no more than needed: cases of others stay read-only or invisible", "Він не отримав зайвого: чужі звернення лишаються недоступними для змін"), [ROMAN, `POST incidents {"title":"New one","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`, `PATCH incidents(${recordId("incident", 1)}) {"title":"Hacked"}`], { status: 403 }),
      ],
    }),
    crmPractice({
      slug: "lab-handover",
      title: L("Practice: A colleague leaves", "Практика: Колега звільняється"),
      mode: "app",
      solution: `open opportunity "Fabrikam: warehouse rollout"
assign "Roman Petrenko"
open opportunity "Adventure Works: POS upgrade"
assign "Roman Petrenko"
open lead "Halyna Rudenko"
assign "Roman Petrenko"`,
      checks: [
        check("deals", L("Kateryna owns no open opportunities; Roman owns four", "Kateryna не має відкритих угод; у Roman їх чотири"), { record: "opportunity", where: { ownerid: "Kateryna Moroz", statecode: "Open" }, count: 0 }, { record: "opportunity", where: { ownerid: "Roman Petrenko", statecode: "Open" }, count: 4 }),
        check("lead", L("Her open lead is Roman's too; the closed one stays as it was", "Її відкритий лід теж тепер у Roman; закритий лишився, як був"), { record: "lead", where: { fullname: "Halyna Rudenko", ownerid: "Roman Petrenko" } }, { record: "lead", where: { fullname: "Ivan Kozak", ownerid: "Kateryna Moroz" } }),
        check("unit", L("The deals moved to Roman's business unit", "Угоди перейшли до бізнес-підрозділу Roman"), { record: "opportunity", where: { name: "Adventure Works: POS upgrade", owningbusinessunit: "Sales Kyiv" } }),
      ],
    }),
    quiz("emulator-security-quiz", L("Security in action check", "Перевірка: безпека в дії"), [
      q("deep", L("Viktor manages the unit Sales, above Sales Kyiv and Sales Lviv. His role reads accounts at the depth *Parent: Child Business Units* (`deep`). Which accounts does he see?", "Viktor керує підрозділом Sales, над Sales Kyiv і Sales Lviv. Його роль читає акаунти на глибині *Parent: Child Business Units* (`deep`). Які акаунти він бачить?"), [
        L("Only those of Sales", "Лише підрозділу Sales"),
        L("Those of all three", "Усіх трьох"),
        L("Everyone's", "Усі"),
      ], "b", L("Those of Sales, Sales Kyiv and Sales Lviv", "Підрозділів Sales, Sales Kyiv і Sales Lviv")),
      q("two-roles", L("One role gives a user Read at User depth, another at Organization depth. What can they read?", "Одна роль дає користувачу Read на рівні User, інша — Organization. Що він може читати?"), [
        L("Everything: privileges add up, the widest wins", "Усе: привілеї додаються, перемагає найширший"),
        L("Only their own records: the strictest wins", "Лише власні записи: перемагає найсуворіший"),
        L("Nothing: the roles conflict", "Нічого: ролі конфліктують"),
      ], "a"),
      q("share-needs", L("Contoso was shared with Yulia for writing, but none of her roles has Write on account. Can she change it?", "Contoso поділилися з Yulia на запис, але жодна її роль не має Write на account. Чи може вона його змінити?"), [
        L("Yes, sharing is stronger than roles", "Так, спільний доступ сильніший за ролі"),
        L("No", "Ні"),
        L("Yes, but only on the form", "Так, але лише на формі"),
      ], "b", L("No: sharing only widens a privilege the user already has at some depth", "Ні: спільний доступ лише розширює привілей, який користувач уже має")),
      q("append", L("Roman sets the lookup Customer of a case to an account. Which privileges does that take?", "Roman встановлює у зверненні lookup Customer на акаунт. Які привілеї для цього потрібні?"), [
        L("Append on case and Append To on account", "Append на case і Append To на account"),
        L("Append To on case and Append on account", "Append To на case і Append на account"),
        L("Write on account", "Write на account"),
      ], "a"),
      q("column-null", L("A user without a column security profile reads a secured column through the Web API. What comes back?", "Користувач без профілю безпеки читає захищений стовпець через Web API. Що повернеться?"), [
        L("403 Forbidden", "403 Forbidden"),
        L("The real value: column security works only on forms", "Справжнє значення: безпека стовпців діє лише на формах"),
        L("null", "null"),
      ], "c"),
      q("assign-unit", L("An opportunity is assigned from Kateryna (Sales Lviv) to Roman (Sales Kyiv). What else changes?", "Угоду призначено від Kateryna (Sales Lviv) до Roman (Sales Kyiv). Що ще зміниться?"), [
        L("Its owning business unit", "Її бізнес-підрозділ-власник"),
        L("Nothing but the owner", "Нічого, крім власника"),
        L("Kateryna keeps full access forever", "Kateryna назавжди зберігає повний доступ"),
      ], "a", L("Its owning business unit, so other people in Kyiv may now see it", "Її бізнес-підрозділ-власник, тож її можуть побачити інші в Києві")),
      q("new-table", L("You created the table `new_project`. A salesperson can't see it at all. Why?", "Ви створили таблицю `new_project`. Продавець її взагалі не бачить. Чому?"), [
        L("New tables are visible only to their author", "Нові таблиці бачить лише автор"),
        L("No role grants privileges on it yet", "Жодна роль ще не дає на неї привілеїв"),
        L("The table must have records first", "У таблиці спершу мають бути записи"),
      ], "b"),
    ]),
  ],
};
