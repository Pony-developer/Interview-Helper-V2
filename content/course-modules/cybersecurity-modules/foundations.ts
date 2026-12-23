import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const RISK_DATA = `
const threats = [
  { id: "T1", title: "Client secret of the integration committed to Git", likelihood: 4, impact: 5, mitigated: false },
  { id: "T2", title: "Portal contact reads other customers' cases", likelihood: 3, impact: 5, mitigated: true },
  { id: "T3", title: "Stored XSS in an HTML web resource", likelihood: 3, impact: 4, mitigated: false },
  { id: "T4", title: "Plug-in trace log keeps passport numbers", likelihood: 4, impact: 3, mitigated: false },
  { id: "T5", title: "Brute force against portal local login", likelihood: 2, impact: 3, mitigated: true },
  { id: "T6", title: "Admin deletes the audit log to hide changes", likelihood: 1, impact: 4, mitigated: false },
];

for (const line of assess(threats)) console.log(line);
`;

export const foundationsModule: ModuleDef = {
  slug: "sec-foundations",
  title: L("Security foundations", "Основи безпеки"),
  slides: [
    lecture("cia-and-principles", L("CIA, attack surface and the principles behind every control", "CIA, поверхня атаки та принципи, на яких тримається кожен захист")),
    lecture("threat-modeling", L("Threat modelling a Dynamics 365 solution with STRIDE", "Моделювання загроз рішення Dynamics 365 за STRIDE")),
    jsPractice({
      slug: "risk-register",
      title: L("Practice: A risk register", "Практика: Реєстр ризиків"),
      starter: `function assess(threats) {
  return threats.map((t) => t.id + " " + t.title);
}
` + RISK_DATA,
      solution: `function rating(score) {
  if (score >= 15) return "critical";
  if (score >= 10) return "high";
  if (score >= 5) return "medium";
  return "low";
}

function assess(threats) {
  const rows = threats.map((t) => {
    const inherent = t.likelihood * t.impact;
    const score = t.mitigated ? Math.ceil(inherent / 2) : inherent;
    return { ...t, score, rating: rating(score) };
  });
  rows.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const lines = rows.map((r) => r.id + " [" + r.rating + "] " + r.score + " " + r.title + (r.mitigated ? " (mitigated)" : ""));
  const urgent = rows.filter((r) => !r.mitigated && (r.rating === "critical" || r.rating === "high")).map((r) => r.id);
  lines.push("Fix first: " + (urgent.length ? urgent.join(", ") : "nothing"));
  return lines;
}
` + RISK_DATA,
      expectedOutput: "T1 [critical] 20 Client secret of the integration committed to Git\nT3 [high] 12 Stored XSS in an HTML web resource\nT4 [high] 12 Plug-in trace log keeps passport numbers\nT2 [medium] 8 Portal contact reads other customers' cases (mitigated)\nT6 [low] 4 Admin deletes the audit log to hide changes\nT5 [low] 3 Brute force against portal local login (mitigated)\nFix first: T1, T3, T4\n",
    }),
    quiz("foundations-quiz", L("Quiz: Security foundations", "Квіз: Основи безпеки"), [
      q(
        "cia",
        L(
          "A ransomware attack encrypts the file server of a company. Which property of the CIA triad is hit first?",
          "Атака програми-вимагача шифрує файловий сервер компанії. Яку властивість тріади CIA зачеплено насамперед?",
        ),
        [L("Confidentiality", "Конфіденційність"), L("Integrity", "Цілісність"), L("Availability", "Доступність"), L("Non-repudiation", "Неспростовність")],
        "c",
      ),
      q(
        "least-privilege",
        L(
          "An integration only creates leads in Dataverse. Which security role should its application user get?",
          "Інтеграція лише створює ліди в Dataverse. Яку роль безпеки має отримати її користувач застосунку?",
        ),
        [
          L("System Administrator, so it never fails", "System Administrator, щоб вона ніколи не падала"),
          L("A custom role with Create on lead only", "Власну роль із Create лише на lead"),
          L("System Customizer", "System Customizer"),
          L("No role: application users bypass security", "Жодної: користувачі застосунків обходять безпеку"),
        ],
        "b",
        L("A custom role with Create (and what Create needs) on lead only", "Власну роль із Create (і тим, що потрібне для Create) лише на lead"),
      ),
      q(
        "stride",
        L(
          "A portal user changes the contact id in a request and edits someone else's profile. Which STRIDE category is it?",
          "Користувач порталу змінює id контакту в запиті й редагує чужий профіль. Яка це категорія STRIDE?",
        ),
        [L("Spoofing", "Spoofing (підміна особи)"), L("Repudiation", "Repudiation (заперечення)"), L("Elevation of privilege", "Elevation of privilege (підвищення привілеїв)"), L("Denial of service", "Denial of service (відмова в обслуговуванні)")],
        "c",
      ),
      q(
        "shared-responsibility",
        L(
          "In Dynamics 365 online, which of these is the customer's responsibility?",
          "Що з цього в Dynamics 365 online — відповідальність клієнта?",
        ),
        [
          L("Patching the SQL servers behind Dataverse", "Оновлення SQL-серверів, на яких працює Dataverse"),
          L("Physical security of the datacentre", "Фізична безпека дата-центру"),
          L("Security roles and custom code", "Ролі безпеки та власний код"),
          L("Encryption of the disks at rest", "Шифрування дисків у стані спокою"),
        ],
        "c",
        L("Security roles, user access and the code of plug-ins and web resources", "Ролі безпеки, доступ користувачів і код плагінів та веб-ресурсів"),
      ),
      q(
        "defense-in-depth",
        L(
          "Which statements describe defence in depth? (choose all)",
          "Які твердження описують ешелонований захист (defence in depth)? (оберіть усі)",
        ),
        [
          L("Several independent controls, so one failure doesn't expose the data", "Кілька незалежних механізмів захисту, тож одна помилка не відкриває дані"),
          L("Hiding a field on the form is enough if the role is also correct", "Досить сховати поле на формі, якщо роль теж правильна"),
          L("A role, column security and auditing all protect the same salary column", "Роль, безпека стовпців і аудит разом захищають той самий стовпець зарплати"),
          L("One very strong firewall replaces the other controls", "Один дуже сильний брандмауер замінює решту механізмів"),
        ],
        ["a", "c"],
      ),
    ]),
  ],
};
