import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const SLO_DATA = `
const requests = [
  [120, 200], [95, 200], [310, 200], [88, 200], [140, 200], [2050, 503], [105, 200], [99, 200], [180, 200], [450, 200],
  [130, 200], [77, 200], [92, 200], [260, 200], [115, 500], [101, 200], [3000, 504], [89, 200], [160, 200], [210, 200],
].map(([ms, status]) => ({ ms, status }));

const slo = { availability: 0.99, latencyMs: 300, latencyTarget: 0.9 };
for (const line of report(requests, slo)) console.log(line);
`;

export const operationsModule: ModuleDef = {
  slug: "sd-operations",
  title: L("Observability, security and delivery", "Спостережуваність, безпека та доставка"),
  slides: [
    lecture("observability", L("Observability: metrics, logs and traces", "Спостережуваність: метрики, логи та трасування")),
    lecture("slos-alerting", L("SLOs, error budgets and alerting", "SLO, бюджети помилок і алерти")),
    jsPractice({
      slug: "slo-report",
      title: L("Practice: Percentiles and an SLO report", "Практика: Перцентилі та звіт про SLO"),
      starter: `function report(requests, slo) {
  const avg = requests.reduce((s, r) => s + r.ms, 0) / requests.length;
  return ["requests: " + requests.length, "average latency: " + Math.round(avg) + " ms"];
}
` + SLO_DATA,
      solution: `function percentile(sorted, p) {
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.max(0, rank - 1)];
}

function pct(x) {
  return (x * 100).toFixed(2) + "%";
}

function report(requests, slo) {
  const n = requests.length;
  const sorted = requests.map((r) => r.ms).sort((a, b) => a - b);
  const good = requests.filter((r) => r.status < 500).length / n;
  const fast = requests.filter((r) => r.ms < slo.latencyMs).length / n;
  const budgetUsed = (1 - good) / (1 - slo.availability);
  return [
    "requests: " + n,
    "p50=" + percentile(sorted, 50) + " p90=" + percentile(sorted, 90) + " p99=" + percentile(sorted, 99) + " max=" + sorted[n - 1],
    "availability: " + pct(good) + " (SLO " + pct(slo.availability) + ") " + (good >= slo.availability ? "OK" : "BREACH"),
    "under " + slo.latencyMs + " ms: " + pct(fast) + " (SLO " + pct(slo.latencyTarget) + ") " + (fast >= slo.latencyTarget ? "OK" : "BREACH"),
    "error budget used: " + Math.round(budgetUsed * 100) + "%",
  ];
}
` + SLO_DATA,
      expectedOutput: "requests: 20\np50=120 p90=450 p99=3000 max=3000\navailability: 85.00% (SLO 99.00%) BREACH\nunder 300 ms: 80.00% (SLO 90.00%) BREACH\nerror budget used: 1500%\n",
    }),
    lecture("security-design", L("Security in system design", "Безпека в проєктуванні систем")),
    lecture("deployments", L("Deployments, feature flags and schema migrations", "Розгортання, feature flags і міграції схеми")),
    quiz("operations-quiz", L("Quiz: Operations", "Квіз: Експлуатація"), [
      q(
        "percentiles",
        L(
          "Why do teams track p99 latency rather than just the average?",
          "Чому команди стежать за затримкою p99, а не лише за середньою?",
        ),
        [
          L("The average hides the slow tail", "Середнє ховає повільний хвіст"),
          L("p99 is cheaper to compute", "p99 дешевше обчислювати"),
          L("The average is always higher", "Середнє завжди вище"),
          L("p99 measures availability", "p99 вимірює доступність"),
        ],
        "a",
        L("The average hides the slow tail that many users actually experience", "Середнє приховує повільний «хвіст», з яким насправді стикаються багато користувачів"),
      ),
      q(
        "three-pillars",
        L(
          "A request is slow, and you need to see which of the 12 services it passed through took the time. What do you use?",
          "Запит повільний, і треба побачити, який із 12 сервісів, через які він пройшов, забрав час. Що використати?",
        ),
        [L("Metrics dashboards", "Дашборди метрик"), L("Distributed tracing", "Розподілене трасування"), L("Uptime checks", "Перевірки доступності"), L("A load test", "Навантажувальний тест")],
        "b",
      ),
      q(
        "golden",
        L("Which are the four golden signals? (choose all)", "Які чотири «золоті сигнали»? (оберіть усі)"),
        [L("Latency", "Затримка"), L("Traffic", "Трафік"), L("Errors", "Помилки"), L("Saturation", "Насичення"), L("Lines of code", "Кількість рядків коду")],
        ["a", "b", "c", "d"],
      ),
      q(
        "alerting",
        L("What should page an engineer at 3 a.m.?", "Що має будити інженера о 3-й ночі?"),
        [
          L("CPU above 80% on one server", "CPU понад 80% на одному сервері"),
          L("A fast error budget burn", "Швидке згоряння бюджету помилок"),
          L("Every single 500 error", "Кожна окрема помилка 500"),
          L("A disk 50% full", "Диск, заповнений на 50%"),
        ],
        "b",
        L("A fast burn of the error budget that threatens the SLO (users are affected)", "Швидке спалювання бюджету помилок, що загрожує SLO (користувачі страждають)"),
      ),
      q(
        "canary",
        L("What is a canary deployment?", "Що таке канаркове розгортання?"),
        [
          L("Deploy to all servers at once at night", "Розгорнути на всі сервери одразу вночі"),
          L("Try it on a small share of traffic", "Перевірити на малій частці трафіку"),
          L("Run two databases", "Запустити дві бази"),
          L("Deploy only to the staging environment", "Розгорнути лише в тестове середовище"),
        ],
        "b",
        L("Send a small share of traffic to the new version, compare its metrics, then increase gradually or roll back", "Надіслати невелику частку трафіку на нову версію, порівняти її метрики, а потім поступово збільшувати чи відкотити"),
      ),
      q(
        "expand-contract",
        L(
          "You rename a column used by a service running many instances. What is the safe approach?",
          "Ви перейменовуєте стовпець, який використовує сервіс із багатьма екземплярами. Який безпечний підхід?",
        ),
        [
          L("Rename it and deploy the new code at the same moment", "Перейменувати й розгорнути новий код у ту саму мить"),
          L("Expand/contract over several releases", "Розширити/звузити за кілька релізів"),
          L("Stop the service for the migration", "Зупинити сервіс на час міграції"),
          L("Never rename columns", "Ніколи не перейменовувати стовпці"),
        ],
        "b",
        L("Expand/contract: add the new column, write both, backfill, switch reads, then drop the old one in a later release", "Розширити/звузити: додати новий стовпець, писати в обидва, заповнити історичні дані, перемкнути читання, а старий видалити в наступному релізі"),
      ),
      q(
        "secrets",
        L("Where should a service get its database password from?", "Звідки сервіс має брати пароль до бази?"),
        [
          L("Hard-coded in the source", "Із коду, де він зашитий"),
          L("A secrets manager", "Зі сховища секретів"),
          L("The container image", "З образу контейнера"),
          L("A public config repository", "З публічного репозиторію конфігурації"),
        ],
        "b",
        L("A secrets manager (Key Vault, Secrets Manager, Vault), ideally replaced by a managed identity with no password at all", "Зі сховища секретів (Key Vault, Secrets Manager, Vault), а в ідеалі — керована ідентичність зовсім без пароля"),
      ),
      q(
        "authz",
        L(
          "The API checks the JWT is valid, then returns /orders/{id} for any id. What is missing?",
          "API перевіряє, що JWT дійсний, а потім повертає /orders/{id} для будь-якого id. Чого бракує?",
        ),
        [
          L("TLS", "TLS"),
          L("An ownership check", "Перевірки власника"),
          L("Rate limiting", "Обмеження частоти"),
          L("Caching", "Кешування"),
        ],
        "b",
        L("Object-level authorisation: checking that this user may access this order", "Авторизації на рівні об'єкта: перевірки, що цей користувач має доступ до цього замовлення"),
      ),
    ]),
  ],
};
