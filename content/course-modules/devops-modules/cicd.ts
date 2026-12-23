import type { ModuleDef } from "../types";
import { ghaReusable, hotfixRelease } from "./extra-practices";
import { configPractice, L, lecture, q, quiz, sqlPractice } from "./shared";

export const cicdModule: ModuleDef = {
  slug: "ci-cd",
  title: L("CI/CD: principles", "CI/CD: принципи"),
  slides: [
    lecture("ci-cd-concepts", L("CI, delivery and deployment", "CI, доставка та розгортання")),
    lecture("pipeline-design", L("Designing a good pipeline", "Як спроєктувати добрий конвеєр")),
    lecture("deployment-strategies", L("Deployment strategies", "Стратегії розгортання")),
    lecture("database-migrations", L("Database changes without downtime", "Зміни бази без простою")),
    sqlPractice({
      slug: "expand-contract-sql",
      title: L("Practice: A zero-downtime migration", "Практика: міграція без простою"),
      setup: `CREATE TABLE customers (
  id int PRIMARY KEY,
  name text
);
INSERT INTO customers VALUES (1, 'Olena Koval'), (2, 'Ivan Bondar');
`,
      starter: `-- 1. expand


-- 2. backfill


-- 3. the trigger


-- The old code writes only "name", the new code only "full_name". Keep these lines.
UPDATE customers SET name = 'Ivan Bondarenko' WHERE id = 2;
INSERT INTO customers (id, full_name) VALUES (3, 'Maria Shevchenko');
UPDATE customers SET full_name = 'Olena Melnyk' WHERE id = 1;
SELECT id, name, full_name FROM customers ORDER BY id;
`,
      solution: `ALTER TABLE customers ADD COLUMN full_name text;

UPDATE customers SET full_name = name;

CREATE FUNCTION sync_customer_name() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.full_name := coalesce(NEW.full_name, NEW.name);
    NEW.name := coalesce(NEW.name, NEW.full_name);
  ELSIF NEW.full_name IS DISTINCT FROM OLD.full_name THEN
    NEW.name := NEW.full_name;
  ELSIF NEW.name IS DISTINCT FROM OLD.name THEN
    NEW.full_name := NEW.name;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER sync_customer_name BEFORE INSERT OR UPDATE ON customers
FOR EACH ROW EXECUTE FUNCTION sync_customer_name();

UPDATE customers SET name = 'Ivan Bondarenko' WHERE id = 2;
INSERT INTO customers (id, full_name) VALUES (3, 'Maria Shevchenko');
UPDATE customers SET full_name = 'Olena Melnyk' WHERE id = 1;
SELECT id, name, full_name FROM customers ORDER BY id;
`,
      expectedOutput: " id |       name       |    full_name\n----+------------------+------------------\n  1 | Olena Melnyk     | Olena Melnyk\n  2 | Ivan Bondarenko  | Ivan Bondarenko\n  3 | Maria Shevchenko | Maria Shevchenko\n(3 rows)\n",
    }),
    hotfixRelease,
    quiz("ci-cd-quiz", L("Quiz: CI/CD principles", "Тест: принципи CI/CD"), [
      q(
        "delivery-deployment",
        L("What separates continuous delivery from continuous deployment?", "Що відрізняє continuous delivery від continuous deployment?"),
        [
          L("Delivery has no automatic tests", "У delivery немає автотестів"),
          L("Delivery is for mobile apps only", "Delivery лише для мобільних застосунків"),
          L("In delivery a person decides when to release", "У delivery людина вирішує, коли випускати"),
          L("They are the same thing", "Це те саме"),
        ],
        "c",
        L("In delivery a person decides when to release; in deployment it is automatic", "У delivery людина вирішує, коли випускати; у deployment це відбувається автоматично"),
      ),
      q(
        "true-ci",
        L("A team has a build server, but each feature branch lives for a month. Is it continuous integration?", "Команда має сервер збірок, але кожна гілка живе місяць. Чи це безперервна інтеграція?"),
        [
          L("No", "Ні"),
          L("Yes, because builds are automatic", "Так, бо збірки автоматичні"),
          L("Yes, if tests pass", "Так, якщо тести проходять"),
          L("No, because it isn't in the cloud", "Ні, бо це не у хмарі"),
        ],
        "a",
        L("No: CI means integrating small changes into the main branch often", "Ні: CI означає часто інтегрувати малі зміни в головну гілку"),
      ),
      q(
        "cache-artifact",
        L("What is the difference between a cache and an artifact?", "Яка різниця між кешем та артефактом?"),
        [
          L("A cache is kept longer", "Кеш зберігається довше"),
          L("An artifact is a result the next jobs need", "Артефакт потрібен наступним завданням"),
          L("A cache is for images, an artifact for code", "Кеш для образів, артефакт для коду"),
          L("None", "Жодної"),
        ],
        "b",
        L("An artifact is a result the next jobs need; a cache only speeds things up and may be lost", "Артефакт — результат, потрібний наступним завданням; кеш лише прискорює і може зникнути"),
      ),
      q(
        "canary",
        L("Release the new version to 5 % of users, compare errors, then increase the share. What is this strategy?", "Випустити нову версію для 5 % користувачів, порівняти помилки й збільшувати частку. Що це за стратегія?"),
        [
          L("Blue/green", "Blue/green"),
          L("Recreate", "Recreate"),
          L("Shadow traffic", "Тіньовий трафік"),
          L("Canary", "Canary"),
        ],
        "d",
      ),
      q(
        "blue-green",
        L("Which statements about blue/green deployment are true?", "Які твердження про blue/green правильні?"),
        [
          L("Rollback means switching traffic back", "Відкат — це перемкнути трафік назад"),
          L("It temporarily needs about twice the resources", "Тимчасово потрібно приблизно вдвічі більше ресурсів"),
          L("It makes database changes trivial", "Воно робить зміни бази тривіальними"),
          L("It always causes downtime", "Воно завжди спричиняє простій"),
        ],
        ["a", "b"],
      ),
      q(
        "flags",
        L("What do feature flags separate?", "Що розділяють прапорці функціональності (feature flags)?"),
        [
          L("Frontend from backend", "Frontend і backend"),
          L("Development from testing", "Розробку й тестування"),
          L("Deployment from release", "Розгортання і випуск"),
          L("Cache from artifacts", "Кеш і артефакти"),
        ],
        "c",
        L("Deploying code from releasing a feature to users", "Розгортання коду й випуск функціональності для користувачів"),
      ),
      q(
        "rename",
        L("During a rolling update a migration renames a column. What goes wrong?", "Під час поступового оновлення міграція перейменовує стовпець. Що піде не так?"),
        [
          L("Nothing, if tests are green", "Нічого, якщо тести зелені"),
          L("The old version still needs the old name", "Стара версія ще шукає стару назву"),
          L("The database loses the data", "База втратить дані"),
          L("The new version starts too slowly", "Нова версія стартує надто повільно"),
        ],
        "b",
        L("The old version, still running, looks for the old name and fails", "Стара версія, що ще працює, шукає старе ім'я й падає"),
      ),
      q(
        "flaky",
        L("A test fails at random once in ten runs. The best reaction?", "Тест випадково падає раз на десять запусків. Найкраща реакція?"),
        [
          L("Press “retry” until it's green", "Тиснути «повторити», доки не стане зеленим"),
          L("Quarantine it and fix it soon", "Ізолювати й невдовзі виправити"),
          L("Turn off all the tests", "Вимкнути всі тести"),
          L("Ignore it", "Не зважати"),
        ],
        "b",
        L("Quarantine it, open a task, and fix or delete it soon", "Перенести в карантин, створити завдання й невдовзі виправити або видалити"),
      ),
    ]),
  ],
};

export const githubActionsModule: ModuleDef = {
  slug: "github-actions",
  title: L("CI/CD with GitHub Actions", "CI/CD із GitHub Actions"),
  slides: [
    lecture("github-actions", L("GitHub Actions: the basics", "GitHub Actions: основи")),
    configPractice({
      slug: "gha-first-ci",
      title: L("Practice: Your first CI workflow", "Практика: перший CI-workflow"),
      file: ".github/workflows/ci.yml",
      format: "yaml",
      starter: `name: CI

on:

jobs:
`,
      solution: `name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [20, 22, 24]
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: \${{ matrix.node }}
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
`,
      checks: [
        ["triggers", "Runs on pushes to `main` and on pull requests", "Запускається на push у `main` і на pull request", { path: "on.push.branches.@names", eq: "main" }, { path: "on.@names", eq: "pull_request" }],
        ["permissions", "The token can only read the code", "Токен може лише читати код", { path: "permissions.contents", eq: "read" }],
        ["concurrency", "Outdated runs of the same branch are cancelled", "Застарілі запуски тієї самої гілки скасовуються", { path: "concurrency.group", re: "github\\.(head_)?ref" }, { path: "concurrency.cancel-in-progress", eq: true }],
        ["matrix", "Job `test` on `ubuntu-latest` with Node.js 20, 22 and 24", "Завдання `test` на `ubuntu-latest` з Node.js 20, 22 і 24", { path: "jobs.test.runs-on", eq: "ubuntu-latest" }, { path: "jobs.test.strategy.matrix.*.*", eq: 20 }, { path: "jobs.test.strategy.matrix.*.*", eq: 22 }, { path: "jobs.test.strategy.matrix.*.*", eq: 24 }],
        ["checkout", "The code is checked out", "Код отримано (checkout)", { path: "jobs.test.steps.uses", re: "^actions/checkout@v\\d|^actions/checkout@[0-9a-f]{40}" }],
        ["node", "`setup-node` uses the version from the matrix and the npm cache", "`setup-node` бере версію з матриці та кеш npm", { path: "jobs.test.steps.uses", re: "^actions/setup-node@" }, { path: "jobs.test.steps.with.node-version", re: "\\$\\{\\{ *matrix\\." }, { path: "jobs.test.steps.with.cache", eq: "npm" }],
        ["commands", "`npm ci`, then `npm run lint`, then `npm test`", "`npm ci`, далі `npm run lint`, далі `npm test`", { order: ["npm ci", "npm run lint", "npm (test|t$|run test)"] }],
      ],
    }),
    lecture("github-actions-advanced", L("GitHub Actions: from image to production", "GitHub Actions: від образу до продакшну")),
    configPractice({
      slug: "gha-docker-deploy",
      title: L("Practice: A complete release pipeline", "Практика: повний конвеєр релізу"),
      file: ".github/workflows/release.yml",
      format: "yaml",
      starter: `name: Release

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - run: npm test
`,
      solution: `name: Release

on:
  push:
    branches: [main]

permissions:
  contents: read

env:
  IMAGE: ghcr.io/acme/shop-api

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - run: npm test

  image:
    needs: test
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v5
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/acme/shop-api:\${{ github.sha }}

  deploy:
    needs: image
    runs-on: ubuntu-latest
    environment: production
    concurrency:
      group: production
      cancel-in-progress: false
    steps:
      - run: kubectl set image deployment/shop-api api=ghcr.io/acme/shop-api:\${{ github.sha }}
      - run: kubectl rollout status deployment/shop-api --timeout=5m
`,
      maxScore: 8,
      checks: [
        ["test", "Job `test` runs `npm ci` and `npm test` on a push to `main`", "Завдання `test` виконує `npm ci` і `npm test` на push у `main`", { path: "on.push.branches.@names", eq: "main" }, { path: "jobs.test.steps.run", re: "npm ci" }, { path: "jobs.test.steps.run", re: "npm (run )?test" }],
        ["needs", "The order is `test` → `image` → `deploy`", "Порядок: `test` → `image` → `deploy`", { path: "jobs.image.needs.@names", eq: "test" }, { path: "jobs.deploy.needs.@names", eq: "image" }],
        ["permissions", "`image` may read the code and write packages", "`image` може читати код і писати пакети", { path: "jobs.image.permissions.packages", eq: "write" }, { path: "jobs.image.permissions.contents", eq: "read" }],
        ["login", "Logs in to `ghcr.io` with the automatic token", "Вхід у `ghcr.io` з автоматичним токеном", { path: "jobs.image.steps.uses", re: "^docker/login-action@" }, { path: "jobs.image.steps.with.registry", eq: "ghcr.io" }, { path: "jobs.image.steps.with.password", re: "secrets\\.GITHUB_TOKEN|github\\.token" }],
        ["push", "Builds and pushes an image tagged with `github.sha`, no `latest`", "Збирає й завантажує образ із тегом `github.sha`, без `latest`", { path: "jobs.image.steps.uses", re: "^docker/build-push-action@" }, { path: "jobs.image.steps.with.push", eq: true }, { path: "jobs.image.steps.with.tags", re: ":(sha-)?\\$\\{\\{ *github\\.sha *\\}\\}" }, { path: "jobs.image.steps.with.tags", not: ":latest" }],
        ["environment", "`deploy` belongs to the environment `production`", "`deploy` належить середовищу `production`", { path: "jobs.deploy.environment", re: "^production$|\"name\":\"production\"" }],
        ["concurrency", "One deployment at a time, the running one isn't cancelled", "Одне розгортання за раз, поточне не скасовується", { path: "jobs.deploy.concurrency", re: "^production$|\"group\":\"production\"" }, { path: "jobs.deploy.concurrency.cancel-in-progress", not: "true" }],
        ["rollout", "Deploys the same SHA and waits for the rollout", "Розгортає той самий SHA й чекає завершення", { path: "jobs.deploy.steps.run", re: "kubectl set image deploy(ment)?/shop-api api=\\S+:(sha-)?\\$\\{\\{ *github\\.sha *\\}\\}" }, { path: "jobs.deploy.steps.run", re: "kubectl rollout status" }],
      ],
    }),
    configPractice({
      slug: "gha-security-fix",
      title: L("Practice: Fix an insecure workflow", "Практика: виправити небезпечний workflow"),
      file: ".github/workflows/pr.yml",
      format: "yaml",
      starter: `name: Pull request

on: pull_request_target

permissions: write-all

jobs:
  check:
    runs-on: ubuntu-latest
    env:
      AWS_SECRET_ACCESS_KEY: not-a-real-key-123
    steps:
      - uses: actions/checkout@v5
      - run: echo "Checking \${{ github.event.pull_request.title }}"
      - run: npm ci && npm test
      - uses: acme/notify@main
`,
      solution: `name: Pull request

on: pull_request

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    env:
      AWS_SECRET_ACCESS_KEY: \${{ secrets.AWS_KEY }}
    steps:
      - uses: actions/checkout@v5
      - run: echo "Checking $TITLE"
        env:
          TITLE: \${{ github.event.pull_request.title }}
      - run: npm ci && npm test
      - uses: acme/notify@8f4b7f84864484a7bf31766abe9204da3cbe65b3
`,
      checks: [
        ["trigger", "Uses `pull_request`, not `pull_request_target`", "Використовує `pull_request`, а не `pull_request_target`", { path: "on.@names", eq: "pull_request" }, { path: "on.@names", not: "pull_request_target" }],
        ["permissions", "The token has only `contents: read`", "Токен має лише `contents: read`", { path: "permissions.contents", eq: "read" }, { path: "permissions.*", every: "^(read|none)$" }, { path: "jobs.*.permissions", exists: false }],
        ["injection", "The title reaches the shell only through `TITLE`", "Заголовок потрапляє в оболонку лише через `TITLE`", { path: "jobs.check.steps.run", not: "github\\.event" }, { path: "jobs.check.steps.env.TITLE", re: "\\$\\{\\{ *github\\.event\\.pull_request\\.title" }, { path: "jobs.check.steps.run", re: "\"[^\"]*\\$\\{?TITLE" }],
        ["secret", "The key comes from `secrets.AWS_KEY`", "Ключ береться із `secrets.AWS_KEY`", { has: "AWS_SECRET_ACCESS_KEY\"?: ?[\"']?\\$\\{\\{ ?secrets\\.AWS_KEY ?\\}\\}" }, { not: "not-a-real-key" }],
        ["pinned", "`acme/notify` is pinned to the full commit SHA", "`acme/notify` зафіксовано на повному SHA коміту", { path: "jobs.check.steps.uses", eq: "acme/notify@8f4b7f84864484a7bf31766abe9204da3cbe65b3" }],
      ],
    }),
    ghaReusable,
    quiz("github-actions-quiz", L("Quiz: GitHub Actions", "Тест: GitHub Actions"), [
      q(
        "parallel",
        L("A workflow has two jobs without `needs`. How do they run?", "У workflow два завдання без `needs`. Як вони виконуються?"),
        [
          L("One after another, in file order", "Одне за одним, у порядку файлу"),
          L("In parallel, each on its own machine", "Паралельно, кожне на своїй машині"),
          L("In parallel on one machine", "Паралельно на одній машині"),
          L("Only the first one runs", "Виконується лише перше"),
        ],
        "b",
      ),
      q(
        "files",
        L("The job `build` creates `dist/`, but the job `deploy` can't find it. Why?", "Завдання `build` створює `dist/`, але `deploy` його не знаходить. Чому?"),
        [
          L("Each job gets a clean machine", "Кожне завдання отримує чисту машину"),
          L("`dist/` is in `.gitignore`", "`dist/` у `.gitignore`"),
          L("The jobs need `sudo`", "Завданням потрібен `sudo`"),
          L("Files live for one minute", "Файли живуть одну хвилину"),
        ],
        "a",
        L("Each job gets a clean machine; pass files as an artifact", "Кожне завдання отримує чисту машину; передавайте файли артефактом"),
      ),
      q(
        "oidc",
        L("Why is OIDC better than storing a cloud key in secrets?", "Чому OIDC краще за збережений у секретах ключ хмари?"),
        [
          L("It is faster", "Швидше"),
          L("It works without the internet", "Працює без інтернету"),
          L("There is no permanent key", "Немає постійного ключа"),
          L("It gives administrator rights", "Дає права адміністратора"),
        ],
        "c",
        L("The token is short-lived, there is no permanent key to leak", "Токен короткоживучий, немає постійного ключа, який може витекти"),
      ),
      q(
        "environment",
        L("What does `environment: production` on a job allow?", "Що дає `environment: production` у завданні?"),
        [
          L("Manual approval before the job starts", "Ручне схвалення перед стартом завдання"),
          L("Secrets available only to this environment", "Секрети, доступні лише цьому середовищу"),
          L("A faster machine", "Швидшу машину"),
          L("A rule that only `main` may deploy", "Правило, що розгортати можна лише з `main`"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "injection",
        L("What is wrong with `run: echo \"${{ github.event.issue.title }}\"`?", "Що не так із `run: echo \"${{ github.event.issue.title }}\"`?"),
        [
          L("`echo` doesn't print Unicode", "`echo` не виводить Unicode"),
          L("The title may be empty", "Заголовок може бути порожнім"),
          L("The event isn't available in steps", "Подія недоступна в кроках"),
          L("A stranger's text runs in the shell", "Чужий текст виконується в shell"),
        ],
        "d",
        L("The text of a stranger becomes part of the shell command", "Чужий текст стає частиною команди оболонки"),
      ),
      q(
        "sha-pin",
        L("Why pin third-party actions to a commit SHA?", "Навіщо фіксувати сторонні actions на SHA коміту?"),
        [
          L("It downloads faster", "Швидше завантажується"),
          L("A tag can be moved", "Тег можна перемістити"),
          L("Tags are not supported", "Теги не підтримуються"),
          L("It makes updates automatic", "Так оновлення автоматичні"),
        ],
        "b",
        L("A tag can be moved to malicious code, a SHA can't", "Тег можна перемістити на шкідливий код, а SHA — ні"),
      ),
      q(
        "matrix",
        L("A matrix has `node: [20, 22]` and `os: [ubuntu-latest, windows-latest, macos-latest]`. How many jobs start?", "Матриця має `node: [20, 22]` і `os: [ubuntu-latest, windows-latest, macos-latest]`. Скільки завдань стартує?"),
        [L("2", "2"), L("3", "3"), L("5", "5"), L("6", "6")],
        "d",
      ),
    ]),
  ],
};
