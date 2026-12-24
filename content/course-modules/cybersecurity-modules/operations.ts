import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const AUDIT_CASES = `
const e = (time, user, action, extra = {}) => ({ time: "2026-03-02T" + time + ":00Z", user, action, ...extra });
const SPRAY = "203.0.113.50";

const events = [
  e("01:10", "anna@contoso.com", "SignInFailed", { ip: "198.51.100.7" }),
  e("01:12", "anna@contoso.com", "SignInFailed", { ip: SPRAY }),
  e("01:13", "bohdan@contoso.com", "SignInFailed", { ip: SPRAY }),
  e("01:15", "chen@contoso.com", "SignInFailed", { ip: SPRAY }),
  e("01:16", "anna@contoso.com", "SignInFailed", { ip: SPRAY }),
  e("01:18", "dana@contoso.com", "SignInFailed", { ip: SPRAY }),
  e("01:19", "eva@contoso.com", "SignInFailed", { ip: SPRAY }),
  e("02:10", "eva@contoso.com", "ExportToExcel", { details: "account" }),
  e("02:12", "eva@contoso.com", "ExportToExcel", { details: "contact" }),
  e("02:14", "eva@contoso.com", "ExportToExcel", { details: "opportunity" }),
  e("02:16", "eva@contoso.com", "ExportToExcel", { details: "incident" }),
  e("02:19", "eva@contoso.com", "ExportToExcel", { details: "lead" }),
  e("08:55", "anna@contoso.com", "ExportToExcel", { details: "account" }),
  e("09:30", "ivan@contoso.com", "AssignRole", { details: "Salesperson to anna@contoso.com" }),
  e("22:40", "ivan@contoso.com", "AssignRole", { details: "System Administrator to dana@contoso.com" }),
  e("22:47", "dana@contoso.com", "AuditSettingsChanged", { details: "auditing turned off for contact" }),
  e("22:52", "dana@contoso.com", "AuditLogDeleted", { details: "audit logs before 2026-03-01 deleted" }),
];

const alerts = detect(events);
for (const alert of alerts) console.log(alert);
console.log(alerts.length + " alert(s)");
`;

export const operationsModule: ModuleDef = {
  slug: "sec-operations",
  title: L("Auditing, monitoring and incident response", "Аудит, моніторинг і реагування на інциденти"),
  slides: [
    lecture("auditing-monitoring", L("Auditing and monitoring Dynamics 365", "Аудит і моніторинг Dynamics 365")),
    lecture("incident-response", L("Incident response and vulnerability management", "Реагування на інциденти та керування вразливостями")),
    lecture("security-regulations", L("Deadlines set by law: GDPR, NIS2, CRA and the AI Act", "Строки, встановлені законом: GDPR, NIS2, CRA та AI Act")),
    jsPractice({
      slug: "audit-alerts",
      title: L("Practice: Alerts from the activity log", "Практика: Сповіщення з журналу активності"),
      starter: `function detect(events) {
  return events.filter((e) => e.action === "AuditLogDeleted").map((e) => e.time + " audit tampering");
}
` + AUDIT_CASES,
      solution: `const MINUTE = 60_000;

function detect(events) {
  const alerts = [];
  const failures = new Map();
  const exports = new Map();
  const alerted = new Set();
  const recent = (map, key, time, windowMinutes) => {
    const list = (map.get(key) ?? []).filter((x) => x.time >= time - windowMinutes * MINUTE);
    map.set(key, list);
    return list;
  };

  for (const event of events) {
    const time = Date.parse(event.time);
    const hhmm = event.time.slice(11, 16);
    if (event.action === "SignInFailed") {
      const list = recent(failures, event.ip, time, 15);
      list.push({ time, user: event.user });
      if (list.length >= 5 && !alerted.has("ip:" + event.ip)) {
        alerted.add("ip:" + event.ip);
        const accounts = new Set(list.map((x) => x.user)).size;
        alerts.push(hhmm + " password spray or brute force from " + event.ip + ": " + list.length + " failures on " + accounts + " accounts");
      }
    } else if (event.action === "ExportToExcel") {
      const list = recent(exports, event.user, time, 10);
      list.push({ time });
      if (list.length >= 4 && !alerted.has("export:" + event.user)) {
        alerted.add("export:" + event.user);
        alerts.push(hhmm + " bulk export by " + event.user + ": " + list.length + " exports in 10 minutes");
      }
    } else if (event.action === "AssignRole" && event.details.startsWith("System Administrator")) {
      alerts.push(hhmm + " privilege change: " + event.details + " by " + event.user);
    } else if (event.action === "AuditSettingsChanged" || event.action === "AuditLogDeleted") {
      alerts.push(hhmm + " audit tampering by " + event.user + ": " + event.details);
    }
  }
  return alerts;
}
` + AUDIT_CASES,
      expectedOutput: "01:18 password spray or brute force from 203.0.113.50: 5 failures on 4 accounts\n02:16 bulk export by eva@contoso.com: 4 exports in 10 minutes\n22:40 privilege change: System Administrator to dana@contoso.com by ivan@contoso.com\n22:47 audit tampering by dana@contoso.com: auditing turned off for contact\n22:52 audit tampering by dana@contoso.com: audit logs before 2026-03-01 deleted\n5 alert(s)\n",
    }),
    quiz("operations-quiz", L("Quiz: Auditing, monitoring and incident response", "Квіз: Аудит, моніторинг і реагування на інциденти"), [
      q(
        "audit-levels",
        L(
          "Changes to the `creditlimit` column of accounts aren't in the audit history. Where can auditing be switched off? (choose all)",
          "Змін стовпця `creditlimit` акаунтів немає в історії аудиту. Де аудит може бути вимкнено? (оберіть усі)",
        ),
        [
          L("At the environment (organization) level", "На рівні середовища (організації)"),
          L("On the account table", "На таблиці account"),
          L("On the creditlimit column", "На стовпці creditlimit"),
          L("In the user's personal options", "В особистих налаштуваннях користувача"),
        ],
        ["a", "b", "c"],
      ),
      q(
        "read-access",
        L(
          "Dataverse auditing records changes to data. How do you find out who **viewed** records, for example exported them to Excel?",
          "Аудит Dataverse записує зміни даних. Як дізнатися, хто **переглядав** записи, наприклад, експортував їх в Excel?",
        ),
        [
          L("It's impossible", "Це неможливо"),
          L("From Microsoft Purview audit", "З аудиту Microsoft Purview"),
          L("From the plug-in trace log", "З журналу трасування плагінів"),
          L("From the browser history of each user", "З історії браузера кожного користувача"),
        ],
        "b",
        L("Turn on activity logging and read it in Microsoft Purview audit", "Увімкнути журналювання активності й читати його в аудиті Microsoft Purview"),
      ),
      q(
        "first-step",
        L(
          "An application user's client secret was found in a public repository. What do you do first?",
          "Секрет клієнта користувача застосунку знайшли в публічному репозиторії. Що ви робите насамперед?",
        ),
        [
          L("Write the post-incident report", "Пишете звіт після інциденту"),
          L("Contain it: revoke the secret", "Локалізуєте: відкликаєте секрет"),
          L("Wait to see whether it's used", "Чекаєте, чи його використають"),
          L("Delete the audit log to reduce storage", "Видаляєте журнал аудиту, щоб зменшити обсяг"),
        ],
        "b",
        L("Contain it: revoke the secret (or disable the application user), then investigate the logs", "Локалізуєте: відкликаєте секрет (чи вимикаєте користувача застосунку), потім розслідуєте журнали"),
      ),
      q(
        "pentest",
        L(
          "You want to penetration-test your Power Pages site. What applies?",
          "Ви хочете провести тестування на проникнення свого сайту Power Pages. Що діє?",
        ),
        [
          L("It's forbidden for cloud services", "Для хмарних сервісів це заборонено"),
          L("Allowed for your own site, without DoS", "Дозволено для свого сайту, без DoS"),
          L("Allowed only against other customers' sites", "Дозволено лише щодо сайтів інших клієнтів"),
          L("Allowed only with a DDoS test", "Дозволено лише з DDoS-тестом"),
        ],
        "b",
        L("Allowed against your own tenant and resources under Microsoft's rules of engagement; no denial-of-service testing and no attacks on other customers", "Дозволено щодо власного тенанта й ресурсів за правилами Microsoft (rules of engagement); без тестування на відмову в обслуговуванні й атак на інших клієнтів"),
      ),
      q(
        "logs-content",
        L("Which of these should never be written to logs? (choose all)", "Що з цього ніколи не можна писати в журнали? (оберіть усі)"),
        [
          L("Access tokens and client secrets", "Токени доступу й секрети клієнтів"),
          L("Full payment card numbers and passwords", "Повні номери платіжних карток і паролі"),
          L("The correlation id of a request", "Correlation id запиту"),
          L("The name of the plug-in step that failed", "Назву кроку плагіна, що впав"),
        ],
        ["a", "b"],
      ),
      q(
        "nis2-clock",
        L(
          "A customer covered by NIS2 discovers a significant incident. How soon is the early warning due?",
          "Замовник, на якого поширюється NIS2, виявляє значний інцидент. За який час потрібне раннє попередження?",
        ),
        [
          L("Within one month", "Протягом одного місяця"),
          L("After the analysis is finished", "Після завершення аналізу"),
          L("Within 72 hours", "Протягом 72 годин"),
          L("Within 24 hours", "Протягом 24 годин"),
        ],
        "d",
        L("24 hours for the early warning, 72 hours for the notification, one month for the final report. The clock starts when you become aware.", "24 години на раннє попередження, 72 години на повідомлення, місяць на остаточний звіт. Відлік починається, коли вам стало відомо."),
      ),
      q(
        "patch-order",
        L(
          "Four vulnerabilities are waiting for a fix. Which one goes first?",
          "На виправлення чекають чотири вразливості. Яка перша?",
        ),
        [
          L("CVSS 9.8 in a tool that runs only on an isolated test machine", "CVSS 9.8 в інструменті, що працює лише на ізольованій тестовій машині"),
          L("CVSS 7.5 in the public portal, listed in KEV", "CVSS 7.5 у публічному порталі, є в KEV"),
          L("CVSS 9.1 in a library that isn't in the release build", "CVSS 9.1 у бібліотеці, якої немає в релізній збірці"),
          L("CVSS 5.0 in an internal report", "CVSS 5.0 у внутрішньому звіті"),
        ],
        "b",
        L("It's already being exploited, and anyone on the internet can reach it", "Її вже експлуатують, і досягти її може будь-хто з інтернету"),
      ),
    ]),
  ],
};
