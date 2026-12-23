import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz, sqlPractice } from "./shared";

/** Rows of the load test: for each step, [users, status, durations in ms]. */
const SAMPLES: [users: number, status: number, ms: number[]][] = [
  [50, 200, [90, 95, 100, 100, 105, 110, 110, 115, 120, 120, 125, 130, 135, 140, 150, 160, 170, 180, 200, 240]],
  [100, 200, [120, 130, 135, 140, 150, 150, 160, 165, 170, 180, 190, 200, 210, 230, 260, 300, 420, 780, 950, 1400]],
  [200, 200, [150, 160, 180, 190, 200, 210, 220, 240, 250, 280, 300, 340, 400, 480, 600, 900, 1500, 2600]],
  [200, 503, [30, 35]],
];

export const testingModule: ModuleDef = {
  slug: "testing-performance",
  title: L("Testing and performance", "Тестування та швидкодія"),
  slides: [
    lecture("test-automation", L("Tests in the pipeline", "Тести в конвеєрі")),
    configPractice({
      slug: "gha-integration-e2e",
      title: L("Practice: Real tests in CI", "Практика: справжні тести в CI"),
      file: ".github/workflows/tests.yml",
      format: "yaml",
      starter: `name: Tests

on:
  pull_request:

jobs:
  integration:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - run: npm run test:integration
`,
      solution: `name: Tests

on:
  pull_request:

jobs:
  integration:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_PASSWORD: test
        ports:
          - "5432:5432"
        options: >-
          --health-cmd pg_isready
          --health-interval 5s
          --health-retries 10
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - run: npm run test:integration
        env:
          DATABASE_URL: postgres://postgres:test@localhost:5432/postgres

  e2e:
    needs: integration
    runs-on: ubuntu-latest
    timeout-minutes: 20
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3]
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test --shard=\${{ matrix.shard }}/3
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report-\${{ matrix.shard }}
          path: playwright-report/
`,
      checks: [
        ["postgres", "A service `postgres:17` with a password, a port and a health check", "Сервіс `postgres:17` із паролем, портом і перевіркою здоров'я", { path: "jobs.integration.services.*.image", re: "^postgres:17" }, { path: "jobs.integration.services.*.env.POSTGRES_PASSWORD", eq: "test" }, { path: "jobs.integration.services.*.ports.*", re: "5432" }, { path: "jobs.integration.services.*.options", re: "--health-cmd.*pg_isready" }],
        ["database-url", "The integration tests use this database", "Інтеграційні тести використовують цю базу", { path: "jobs.integration.steps.run", re: "npm run test:integration" }, { path: "jobs.integration", re: "\"DATABASE_URL\":\"postgres(ql)?://[^\"]*@(localhost|127\\.0\\.0\\.1):5432" }],
        ["needs", "`e2e` waits for `integration`", "`e2e` чекає на `integration`", { path: "jobs.e2e.needs.@names", eq: "integration" }],
        ["playwright", "Browsers are installed, then the tests run", "Встановлюються браузери, потім ідуть тести", { order: ["playwright install.*--with-deps", "playwright test"] }],
        ["shards", "Three independent parallel parts", "Три незалежні паралельні частини", { path: "jobs.e2e.strategy.matrix.shard.*", eq: 3 }, { path: "jobs.e2e.strategy.fail-fast", eq: false }, { path: "jobs.e2e.steps.run", re: "--shard[= ]\\$\\{\\{ *matrix\\.shard *\\}\\}/3" }],
        ["report", "On failure the report is uploaded", "Після невдачі завантажується звіт", { path: "jobs.e2e.steps", re: "\"uses\":\"actions/upload-artifact@[^}]*\"if\":\"(\\$\\{\\{ *)?failure\\(\\)|\"if\":\"(\\$\\{\\{ *)?failure\\(\\)[^}]*\"uses\":\"actions/upload-artifact@" }, { path: "jobs.e2e.steps.with.path", re: "^(\\./)?playwright-report/?$" }, { path: "jobs.e2e.steps.with.name", re: "\\$\\{\\{ *matrix\\.shard" }],
        ["timeout", "Both jobs have a time limit", "Обидва завдання мають обмеження часу", { path: "jobs.integration.timeout-minutes", min: 1 }, { path: "jobs.e2e.timeout-minutes", min: 1 }],
      ],
    }),
    lecture("load-testing", L("Load testing and capacity", "Навантажувальні тести та потужність")),
    sqlPractice({
      slug: "load-results-sql",
      title: L("Practice: Read a load test", "Практика: прочитати навантажувальний тест"),
      setup: `CREATE TABLE samples (
  users int NOT NULL,
  status int NOT NULL,
  ms int NOT NULL
);
${SAMPLES.map(([users, status, ms]) => `INSERT INTO samples SELECT ${users}, ${status}, unnest(ARRAY[${ms.join(", ")}]);`).join("\n")}
`,
      starter: `SELECT users, count(*) AS requests, round(avg(ms)) AS avg_ms
FROM samples
GROUP BY users
ORDER BY users;
`,
      solution: `WITH stats AS (
  SELECT users,
         count(*) AS requests,
         round(avg(ms)) AS avg_ms,
         percentile_cont(0.95) WITHIN GROUP (ORDER BY ms) AS p95,
         100.0 * count(*) FILTER (WHERE status >= 500) / count(*) AS errors
  FROM samples
  GROUP BY users
)
SELECT users, requests, avg_ms,
       round(p95::numeric) AS p95_ms,
       round(errors, 1) AS error_pct,
       CASE WHEN p95 < 500 AND errors < 1 THEN 'pass' ELSE 'fail' END AS verdict
FROM stats
ORDER BY users;
`,
      expectedOutput: " users | requests | avg_ms | p95_ms | error_pct | verdict\n-------+----------+--------+--------+-----------+---------\n    50 |       20 |    135 |    202 |       0.0 | pass\n   100 |       20 |    322 |    973 |       0.0 | fail\n   200 |       20 |    463 |   1555 |      10.0 | fail\n(3 rows)\n",
    }),
    quiz("testing-quiz", L("Quiz: Testing and performance", "Тест: тестування та швидкодія"), [
      q(
        "failure-upload",
        L("The step that uploads the test report doesn't run when tests fail. Why?", "Крок, що завантажує звіт, не виконується, коли тести падають. Чому?"),
        [
          L("Artifacts are limited to 1 MB", "Артефакти обмежені 1 МБ"),
          L("A failure skips later steps", "Після збою решту пропускають"),
          L("The report isn't created", "Звіт не створюється"),
          L("It needs another job", "Потрібне окреме завдання"),
        ],
        "b",
        L("After a failed step the rest are skipped, unless `if: failure()` or `if: always()` is set", "Після невдалого кроку решта пропускається, якщо немає `if: failure()` чи `if: always()`"),
      ),
      q(
        "contract",
        L("What problem do contract tests solve?", "Яку проблему розв'язують контрактні тести?"),
        [
          L("They catch breaking API changes", "Помічають несумісні зміни API"),
          L("They measure load", "Вимірюють навантаження"),
          L("They check licences", "Перевіряють ліцензії"),
          L("They replace unit tests", "Замінюють модульні тести"),
        ],
        "a",
        L("They notice a breaking API change without starting all services together", "Помічають ламальну зміну API, не запускаючи всі сервіси разом"),
      ),
      q(
        "little",
        L("A service handles 300 requests per second, each takes 0.2 s. How many are processed at once?", "Сервіс обробляє 300 запитів на секунду, кожен триває 0,2 с. Скільки обробляється одночасно?"),
        [L("6", "6"), L("30", "30"), L("60", "60"), L("1,500", "1 500")],
        "c",
      ),
      q(
        "soak",
        L("Which test finds a slow memory leak?", "Який тест знайде повільний витік пам'яті?"),
        [L("Smoke", "Smoke"), L("Spike", "Spike"), L("Unit", "Модульний"), L("Soak", "Soak")],
        "d",
      ),
      q(
        "coverage",
        L("What does 95 % test coverage guarantee?", "Що гарантує покриття тестами 95 %?"),
        [
          L("There are no bugs", "Багів немає"),
          L("Only that those lines ran", "Лише те, що ці рядки виконалися"),
          L("95 % of users are satisfied", "95 % користувачів задоволені"),
          L("The tests check the right things", "Тести перевіряють правильне"),
        ],
        "b",
        L("95 % of the lines ran during tests, nothing more", "95 % рядків виконувалися під час тестів — і нічого більше"),
      ),
      q(
        "429",
        L("During a load test Dataverse starts answering `429`. What's the right reaction of the client?", "Під час навантаження Dataverse відповідає `429`. Яка реакція клієнта правильна?"),
        [
          L("Retry immediately", "Повторити негайно"),
          L("Open more connections", "Відкрити більше з'єднань"),
          L("Wait for `Retry-After`", "Чекати на `Retry-After`"),
          L("Ignore the error", "Ігнорувати помилку"),
        ],
        "c",
        L("Wait as long as `Retry-After` says, and send fewer, larger batches", "Чекати стільки, скільки каже `Retry-After`, і надсилати рідше, більшими пакетами"),
      ),
      q(
        "e2e-rules",
        L("Which habits make end-to-end tests reliable?", "Які звички роблять end-to-end тести надійними?"),
        [
          L("Waiting for a condition rather than a fixed time", "Чекати умови, а не фіксований час"),
          L("Each test prepares its own data", "Кожен тест готує власні дані"),
          L("Covering every little thing with them", "Покривати ними кожну дрібницю"),
          L("Keeping a trace or screenshot on failure", "Зберігати трейс чи скриншот після невдачі"),
        ],
        ["a", "b", "d"],
      ),
    ]),
  ],
};

export const systemDesignModule: ModuleDef = {
  slug: "devops-system-design",
  title: L("System design for DevOps", "Проєктування систем для DevOps"),
  slides: [
    lecture("design-method", L("How to answer a design question", "Як відповідати на проєктне питання")),
    lecture("design-shop", L("Worked example: an online shop", "Розібраний приклад: інтернет-магазин")),
    lecture("design-crm-integration", L("Worked example: integrating CRM with an ERP", "Розібраний приклад: інтеграція CRM з ERP")),
    quiz("system-design-quiz", L("Quiz: System design", "Тест: проєктування систем"), [
      q(
        "first-step",
        L("An interviewer says: “Design the infrastructure for a video service”. What do you do first?", "На співбесіді кажуть: «Спроєктуйте інфраструктуру відеосервісу». Що робите спершу?"),
        [
          L("Draw a Kubernetes cluster", "Малюю кластер Kubernetes"),
          L("Choose a cloud", "Обираю хмару"),
          L("Ask about load and budget", "Питаю про навантаження й бюджет"),
          L("Name the tools I know", "Називаю інструменти, які знаю"),
        ],
        "c",
        L("Ask about the load, reliability, budget and team", "Питаю про навантаження, надійність, бюджет і команду"),
      ),
      q(
        "estimate",
        L("500,000 users a day make 20 requests each. Roughly how many requests per second on average?", "500 000 користувачів на день роблять по 20 запитів. Скільки це приблизно запитів на секунду в середньому?"),
        [L("About 12", "Близько 12"), L("About 115", "Близько 115"), L("About 1,150", "Близько 1 150"), L("About 10,000", "Близько 10 000")],
        "b",
      ),
      q(
        "spof",
        L("What is a single point of failure?", "Що таке єдина точка відмови?"),
        [
          L("A part whose death stops it all", "Частина, без якої все зупиняється"),
          L("The first error in a log", "Перша помилка в логу"),
          L("A service with one endpoint", "Сервіс з одним endpoint"),
          L("The person who deploys", "Людина, яка розгортає"),
        ],
        "a",
        L("A component whose death stops the whole system", "Компонент, чия смерть зупиняє всю систему"),
      ),
      q(
        "outbox",
        L("An order is saved, but the message to the queue is lost because of a crash in between. Which pattern prevents it?", "Замовлення збережено, але повідомлення в чергу загубилося через збій посередині. Який патерн цьому запобігає?"),
        [
          L("Circuit breaker", "Circuit breaker"),
          L("Blue/green", "Blue/green"),
          L("Cache-aside", "Cache-aside"),
          L("Transactional outbox", "Transactional outbox"),
        ],
        "d",
      ),
      q(
        "deploy-order",
        L("The format of a queue message changes. What is the safe order of deployment?", "Змінюється формат повідомлення в черзі. Який порядок розгортання безпечний?"),
        [
          L("First the sender, then the receiver", "Спершу відправник, потім отримувач"),
          L("First the receiver, then the sender", "Спершу отримувач, потім відправник"),
          L("Both at exactly the same second", "Обидва в одну секунду"),
          L("The order doesn't matter", "Порядок неважливий"),
        ],
        "b",
        L("First a receiver that understands both formats, then the sender", "Спершу отримувач, що розуміє обидва формати, потім відправник"),
      ),
      q(
        "small-team",
        L("Three people, one web application, 10 requests per second. What would a reasonable engineer suggest?", "Троє людей, один вебзастосунок, 10 запитів на секунду. Що запропонує розумний інженер?"),
        [
          L("Kubernetes with Istio in three regions", "Kubernetes з Istio у трьох регіонах"),
          L("Twenty microservices and Kafka", "Двадцять мікросервісів і Kafka"),
          L("A managed app service and database", "Керований сервіс застосунків і база"),
          L("Their own data centre", "Власний дата-центр"),
        ],
        "c",
        L("A managed container or web app service with a managed database", "Керований сервіс контейнерів чи вебзастосунків із керованою базою"),
      ),
      q(
        "business-alert",
        L("Why is “no order for 5 minutes” a good alert for a shop?", "Чому «5 хвилин немає жодного замовлення» — добре сповіщення для магазину?"),
        [
          L("It notices any cause that stops business, even an unforeseen one", "Помічає будь-яку причину, що зупинила бізнес, навіть непередбачену"),
          L("It replaces all other monitoring", "Замінює весь інший моніторинг"),
          L("It reflects what matters to users, not technical details", "Відображає важливе для користувачів, а не технічні дрібниці"),
          L("It never gives false alarms", "Ніколи не спрацьовує хибно"),
        ],
        ["a", "c"],
      ),
      q(
        "sync-erp",
        L("Why not call the ERP from a synchronous Dataverse plug-in?", "Чому не варто викликати ERP із синхронного плагіна Dataverse?"),
        [
          L("Plug-ins can't use HTTP", "Плагіни не можуть використовувати HTTP"),
          L("A slow ERP would block saving", "Повільна ERP заблокує збереження"),
          L("It requires a Premium licence", "Потрібна ліцензія Premium"),
          L("Data isn't encrypted", "Дані не шифруються"),
        ],
        "b",
        L("If the ERP is slow or down, users can't save records", "Якщо ERP гальмує чи лежить, користувачі не можуть зберегти записи"),
      ),
    ]),
  ],
};
