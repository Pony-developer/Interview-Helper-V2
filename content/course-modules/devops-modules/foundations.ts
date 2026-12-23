import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, sqlPractice } from "./shared";

export const foundationsModule: ModuleDef = {
  slug: "foundations",
  title: L("DevOps foundations", "Основи DevOps"),
  slides: [
    lecture("devops-culture", L("What DevOps is", "Що таке DevOps")),
    lecture("delivery-lifecycle", L("From commit to production", "Від коміту до продакшну")),
    lecture("dora-metrics", L("Measuring delivery: DORA metrics", "Як виміряти доставку: метрики DORA")),
    sqlPractice({
      slug: "dora-sql",
      title: L("Practice: A DORA dashboard in SQL", "Практика: дашборд DORA на SQL"),
      setup: `CREATE TABLE deployments (
  id int PRIMARY KEY,
  service text NOT NULL,
  committed_at timestamp NOT NULL,
  deployed_at timestamp NOT NULL
);
CREATE TABLE incidents (
  deployment_id int PRIMARY KEY REFERENCES deployments,
  resolved_at timestamp NOT NULL
);
INSERT INTO deployments VALUES
  (1, 'shop',    '2026-03-02 09:00', '2026-03-02 11:00'),
  (2, 'shop',    '2026-03-02 13:00', '2026-03-02 16:30'),
  (3, 'shop',    '2026-03-03 09:00', '2026-03-03 10:00'),
  (4, 'shop',    '2026-03-03 10:00', '2026-03-05 10:00'),
  (5, 'shop',    '2026-03-06 09:00', '2026-03-06 12:00'),
  (6, 'billing', '2026-03-01 09:00', '2026-03-04 09:00'),
  (7, 'billing', '2026-03-05 09:00', '2026-03-09 21:00'),
  (8, 'billing', '2026-03-10 09:00', '2026-03-12 09:00');
INSERT INTO incidents VALUES
  (2, '2026-03-02 16:50'),
  (6, '2026-03-04 11:00'),
  (7, '2026-03-10 00:00');
`,
      starter: `SELECT service, count(*) AS deployments
FROM deployments
GROUP BY service
ORDER BY service;
`,
      solution: `SELECT d.service,
       count(*) AS deployments,
       round((percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM d.deployed_at - d.committed_at)) / 3600)::numeric, 1) AS lead_time_hours,
       round(100.0 * count(i.deployment_id) / count(*), 1) AS failure_rate,
       round(avg(extract(epoch FROM i.resolved_at - d.deployed_at)) / 60) AS mttr_minutes
FROM deployments d
LEFT JOIN incidents i ON i.deployment_id = d.id
GROUP BY d.service
ORDER BY d.service;
`,
      expectedOutput: " service | deployments | lead_time_hours | failure_rate | mttr_minutes\n---------+-------------+-----------------+--------------+--------------\n billing |           3 |            72.0 |         66.7 |          150\n shop    |           5 |             3.0 |         20.0 |           20\n(2 rows)\n",
    }),
    quiz("foundations-quiz", L("Quiz: DevOps foundations", "Тест: основи DevOps"), [
      q(
        "definition",
        L("Which description of DevOps is the most accurate?", "Який опис DevOps найточніший?"),
        [
          L("A team that owns Jenkins and the servers", "Команда, що відповідає за Jenkins і сервери"),
          L("Shared responsibility plus automation", "Спільна відповідальність і автоматизація"),
          L("Letting developers work without testers", "Розробка без тестувальників"),
          L("Another name for agile development", "Інша назва гнучкої розробки"),
        ],
        "b",
        L("A culture of shared responsibility for building and running software, supported by automation", "Культура спільної відповідальності за створення й експлуатацію програм, підкріплена автоматизацією"),
      ),
      q(
        "build-once",
        L("Why should the pipeline build an artifact once and promote it through environments?", "Чому конвеєр має зібрати артефакт один раз і просувати його середовищами?"),
        [
          L("Because builds are billed per minute", "Бо збірки оплачуються похвилинно"),
          L("Because containers can't be rebuilt", "Бо контейнери не можна перезібрати"),
          L("So that production runs exactly what was tested", "Щоб у продакшні працювало саме те, що тестували"),
          L("So that every environment has the same configuration", "Щоб усі середовища мали однакову конфігурацію"),
        ],
        "c",
      ),
      q(
        "dora",
        L("Which of these are DORA metrics?", "Що з цього є метриками DORA?"),
        [
          L("Deployment frequency", "Частота розгортань"),
          L("Number of commits per developer", "Кількість комітів на розробника"),
          L("Change failure rate", "Частка невдалих змін"),
          L("Test coverage", "Покриття тестами"),
          L("Time to restore service", "Час відновлення сервісу"),
        ],
        ["a", "c", "e"],
      ),
      q(
        "trade-off",
        L("What does DORA research say about releasing more often?", "Що дослідження DORA кажуть про частіші релізи?"),
        [
          L("It always lowers stability", "Це завжди знижує стабільність"),
          L("It pays off only for startups", "Це вигідно лише стартапам"),
          L("It requires a bigger operations team", "Для цього потрібна більша команда експлуатації"),
          L("Strong teams are both faster and more stable", "Сильні команди водночас швидші й стабільніші"),
        ],
        "d",
      ),
      q(
        "config",
        L("According to the twelve-factor app, where does the production database URL belong?", "Де, за принципами дванадцяти факторів, має бути URL продакшн-бази?"),
        [
          L("In the environment", "У середовищі"),
          L("In a constant in the source code", "У константі в коді"),
          L("Inside the container image", "Усередині образу контейнера"),
          L("In the README", "У README"),
        ],
        "a",
        L("In the environment, outside the code and the image", "У середовищі, поза кодом і образом"),
      ),
      q(
        "stateless",
        L("Users get logged out at random after you scale a web app from one copy to three. The likely cause?", "Після масштабування вебзастосунку з однієї копії до трьох користувачів випадково розлогінює. Ймовірна причина?"),
        [
          L("The load balancer uses HTTPS", "Балансувальник використовує HTTPS"),
          L("Sessions live in one process", "Сесії живуть в одному процесі"),
          L("The database has too many indexes", "У базі забагато індексів"),
          L("Logs go to stdout", "Логи йдуть у stdout"),
        ],
        "b",
        L("Sessions are kept in the memory of one process", "Сесії зберігаються в пам'яті одного процесу"),
      ),
      q(
        "goodhart",
        L("Management sets a target of “ten deployments a day per developer”. What is the main risk?", "Керівництво ставить ціль «десять розгортань на день на розробника». Який головний ризик?"),
        [
          L("The registry runs out of space", "У реєстрі закінчиться місце"),
          L("Git can't handle that many merges", "Git не впорається з такою кількістю злиттів"),
          L("People will chase the number", "Люди гнатимуться за числом"),
          L("None, more deployments are always better", "Жодного, більше розгортань — завжди краще"),
        ],
        "c",
        L("People will optimize the number instead of the outcome", "Люди оптимізуватимуть число, а не результат"),
      ),
    ]),
  ],
};
