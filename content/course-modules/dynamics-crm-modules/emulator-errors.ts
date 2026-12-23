import type { ModuleDef } from "../types";
import { L, lecture, q, quiz } from "./emulator-shared";

const said = (en: string, uk: string, message: string) => L(`${en}\n\n> ${message}`, `${uk}\n\n> ${message}`);

/** CRM emulator: what the platform's error messages are telling you. */
export const emulatorErrorsModule: ModuleDef = {
  slug: "crm-emulator-errors",
  title: L("CRM emulator: reading error messages", "Емулятор CRM: читаємо повідомлення про помилки"),
  slides: [
    lecture("errors-anatomy", L("The anatomy of an error message", "Анатомія повідомлення про помилку")),
    quiz("errors-saving", L("Errors on saving", "Помилки під час збереження"), [
      q("prv", said("A user saves a new account and sees this. What is missing?", "Користувач зберігає новий акаунт і бачить це. Чого бракує?", "Principal user (Roman Petrenko) is missing prvCreateAccount privilege."), [
        L("A security role", "Ролі безпеки"),
        L("A required field", "Обов'язкового поля"),
        L("A plug-in step", "Кроку плагіна"),
      ], "a", L("A security role that lets Roman create accounts at any depth", "Ролі, що дозволяє Roman створювати акаунти на будь-якій глибині")),
      q("seclib", said("Roman has Write on accounts. Why does he see this?", "Roman має Write на акаунти. Чому він бачить це?", "SecLib::AccessCheckEx failed. Roman Petrenko does not have WriteAccess to the account \"Fabrikam\"."), [
        L("He has no access to this one", "Він не має доступу до неї"),
        L("Fabrikam is inactive", "Fabrikam неактивна"),
        L("A plug-in refused it", "Плагін відмовив"),
      ], "a", L("His privilege doesn't reach this record: depth, owner or sharing", "Його привілей не сягає цього запису: глибина, власник чи спільний доступ")),
      q("key", said("What does this mean?", "Що це означає?", "The given key was not present in the dictionary."), [
        L("An alternate key is missing", "Бракує альтернативного ключа"),
        L("The Target lacks a column", "У Target немає стовпця"),
        L("The user has no licence", "У користувача немає ліцензії"),
      ], "b", L("Code read a column from the Target that the caller didn't send", "Код прочитав із Target стовпець, якого не надіслали")),
      q("type", said("Which line of a plug-in causes this?", "Який рядок плагіна спричиняє це?", "Incorrect attribute value type System.Int32"), [
        L("`target[\"industrycode\"] = 7;`", "`target[\"industrycode\"] = 7;`"),
        L("`target[\"name\"] = \"7\";`", "`target[\"name\"] = \"7\";`"),
        L("`const x = 7;`", "`const x = 7;`"),
      ], "a"),
      q("loop", said("A colleague says: *the workflow is broken*. But there is no workflow. What is it?", "Колега каже: *зламався workflow*. Але workflow немає. Що це?", "This workflow job was canceled because the workflow that started it included an infinite loop."), [
        L("An endless loop of updates", "Нескінченний цикл оновлень"),
        L("A real workflow", "Справжній workflow"),
        L("A server timeout", "Тайм-аут сервера"),
      ], "a", L("Plug-ins or flows that keep updating each other until depth 8", "Плагіни чи потоки, що оновлюють один одного до глибини 8")),
      q("state", said("An integration sends `statecode 1, statuscode 1` for an account. What is wrong?", "Інтеграція надсилає для акаунта `statecode 1, statuscode 1`. Що не так?", "1 is not a valid status code for state code Inactive on account."), [
        L("Status reason 1 belongs to Active", "Причина 1 належить Active"),
        L("Accounts can't be deactivated", "Акаунти не можна деактивувати"),
        L("The integration has no rights", "Інтеграція не має прав"),
      ], "a", L("Status reason 1 belongs to Active; Inactive needs 2", "Причина 1 належить Active; для Inactive потрібна 2")),
      q("isv", said("Where does this text come from?", "Звідки цей текст?", "The credit limit can't be above 100 000."), [
        L("The platform", "Від платформи"),
        L("A custom rule", "Власне правило"),
        L("The browser", "Від браузера"),
      ], "b", L("A custom plug-in or business rule: search the code and the rules for this sentence", "Від власного плагіна чи бізнес-правила: шукайте це речення в коді та правилах")),
      q("unexpected", said("What kind of problem is this?", "Що це за проблема?", "Unexpected exception from plug-in (Execute): CheckCredit: TypeError: Cannot read properties of null (reading 'Value')"), [
        L("A business rule the user broke", "Бізнес-правило, яке порушив користувач"),
        L("A bug in the plug-in", "Баг у плагіні"),
        L("A network problem", "Проблема з мережею"),
      ], "b", L("A bug in the plug-in: it didn't expect an empty value", "Баг у плагіні: він не очікував порожнього значення")),
    ]),
    quiz("errors-web-api", L("Errors of the Web API", "Помилки Web API"), [
      q("segment", said("What is wrong with `GET account?$select=name`?", "Що не так із `GET account?$select=name`?", "Resource not found for the segment 'account'."), [
        L("The URL needs the entity set name", "В URL потрібна назва набору сутностей"),
        L("`$select` is missing a column", "У `$select` бракує стовпця"),
        L("The account doesn't exist", "Акаунта не існує"),
      ], "a", L("The URL needs the entity set name: `accounts`", "В URL потрібна назва набору сутностей: `accounts`")),
      q("property", said("`GET contacts?$select=parentcustomerid` answers this. What do you write?", "`GET contacts?$select=parentcustomerid` відповідає так. Що написати?", "Could not find a property named 'parentcustomerid' on type 'Microsoft.Dynamics.CRM.contact'."), [
        L("`_parentcustomerid_value`", "`_parentcustomerid_value`"),
        L("`ParentCustomerId`", "`ParentCustomerId`"),
        L("`parentcustomerid_account@odata.bind`", "`parentcustomerid_account@odata.bind`"),
      ], "a"),
      q("binary", said("What is wrong with `$filter=statecode eq 'Active'`?", "Що не так із `$filter=statecode eq 'Active'`?", "A binary operator with incompatible types was detected."), [
        L("A choice is compared with its number", "Вибір порівнюють із числом"),
        L("`eq` doesn't exist", "`eq` не існує"),
        L("The quotes must be double", "Лапки мають бути подвійні"),
      ], "a", L("A choice is compared with its number: `statecode eq 0`", "Вибір порівнюють із числом: `statecode eq 0`")),
      q("bind", said("A POST body has `\"parentcustomerid\": \"<id>\"`. What does it need instead?", "Тіло POST має `\"parentcustomerid\": \"<id>\"`. Що треба натомість?", "CRM do not support direct update of Entity Reference properties, Use Navigation properties instead."), [
        L("`\"parentcustomerid_account@odata.bind\"`", "`\"parentcustomerid_account@odata.bind\"`"),
        L("`\"_parentcustomerid_value\": \"<id>\"`", "`\"_parentcustomerid_value\": \"<id>\"`"),
        L("`\"parentcustomerid\": { \"id\": \"<id>\" }`", "`\"parentcustomerid\": { \"id\": \"<id>\" }`"),
      ], "a", L("`\"parentcustomerid_account@odata.bind\": \"/accounts(<id>)\"`", "`\"parentcustomerid_account@odata.bind\": \"/accounts(<id>)\"`")),
      q("412", L("A PATCH answers **412 Precondition Failed**. What are the two usual reasons?", "PATCH відповідає **412 Precondition Failed**. Які дві звичні причини?"), [
        L("The ETag of `If-Match` is outdated: somebody changed the record", "ETag в `If-Match` застарів: хтось змінив запис"),
        L("`If-None-Match: *`, and the record exists already, or an alternate key value is taken", "`If-None-Match: *`, а запис уже є, або значення альтернативного ключа зайняте"),
        L("The token has expired", "Термін дії токена минув"),
      ], ["a", "b"]),
      q("405", L("**405 Method Not Allowed** for `PATCH accounts`. Why?", "**405 Method Not Allowed** для `PATCH accounts`. Чому?"), [
        L("PATCH needs a record", "PATCH потрібен запис"),
        L("PATCH is forbidden for accounts", "PATCH для акаунтів заборонено"),
        L("The body is too large", "Тіло завелике"),
      ], "a", L("PATCH needs a record: `accounts(<id>)` or `accounts(<key>='…')`", "PATCH потрібен запис: `accounts(<id>)` або `accounts(<ключ>='…')`")),
      q("401-403", L("What is the difference between **401** and **403**?", "Чим відрізняються **401** і **403**?"), [
        L("401: unknown caller; 403: no permission", "401: невідомо хто; 403: немає права"),
        L("There is none", "Різниці немає"),
        L("401 is for reading, 403 for writing", "401 — для читання, 403 — для запису"),
      ], "a", L("401: we don't know who you are (no valid token); 403: we know, and you may not", "401: ми не знаємо, хто ви (немає дійсного токена); 403: знаємо, і вам не можна")),
      q("429", L("**429 Too Many Requests**. What does a good integration do?", "**429 Too Many Requests**. Що робить добра інтеграція?"), [
        L("Waits, then tries again", "Чекає й повторює"),
        L("Tries again at once, with more threads", "Одразу пробує знову, більшою кількістю потоків"),
        L("Gives up", "Здається"),
      ], "a", L("Waits for the time in `Retry-After`, then tries again", "Чекає час із `Retry-After`, потім пробує знову")),
    ]),
  ],
};
