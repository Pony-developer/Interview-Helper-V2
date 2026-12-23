import type { ModuleDef } from "../types";
import { terraformTeam } from "./extra-practices";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const otherCiModule: ModuleDef = {
  slug: "gitlab-azure-jenkins",
  title: L("GitLab CI, Azure Pipelines and Jenkins", "GitLab CI, Azure Pipelines і Jenkins"),
  slides: [
    lecture("gitlab-ci", L("GitLab CI/CD", "GitLab CI/CD")),
    configPractice({
      slug: "gitlab-pipeline",
      title: L("Practice: A GitLab pipeline", "Практика: конвеєр GitLab"),
      file: ".gitlab-ci.yml",
      format: "yaml",
      starter: `unit-tests:
  script:
    - pytest
`,
      solution: `stages: [test, build, deploy]

unit-tests:
  stage: test
  image: python:3.13-slim
  script:
    - pip install -r requirements.txt
    - pytest

build-image:
  stage: build
  image: docker:27
  services: [docker:27-dind]
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA" .
    - docker push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

deploy-prod:
  stage: deploy
  environment: production
  script:
    - ./deploy.sh
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
`,
      checks: [
        ["stages", "Stages `test`, `build`, `deploy`, in this order", "Стадії `test`, `build`, `deploy` саме в такому порядку", { path: "stages[0]", eq: "test" }, { path: "stages[1]", eq: "build" }, { path: "stages[2]", eq: "deploy" }],
        ["tests", "`unit-tests` installs requirements and runs `pytest` in `python:3.13-slim`", "`unit-tests` встановлює залежності й запускає `pytest` у `python:3.13-slim`", { path: "unit-tests.stage", eq: "test" }, { path: "unit-tests.image", eq: "python:3.13-slim" }, { path: "unit-tests.script.@names", re: "pip3? install .*-r requirements\\.txt" }, { path: "unit-tests.script.@names", re: "pytest" }],
        ["build", "`build-image` builds and pushes `$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA`", "`build-image` збирає й завантажує `$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA`", { path: "build-image.stage", eq: "build" }, { path: "build-image.script.@names", re: "docker (buildx )?build .*\\$\\{?CI_REGISTRY_IMAGE\\}?:\\$\\{?CI_COMMIT_SHORT_SHA" }, { path: "build-image.script.@names", re: "docker push .*\\$\\{?CI_COMMIT_SHORT_SHA|--push" }],
        ["deploy", "`deploy-prod` runs `./deploy.sh` in the environment `production`", "`deploy-prod` виконує `./deploy.sh` у середовищі `production`", { path: "deploy-prod.stage", eq: "deploy" }, { path: "deploy-prod.script.@names", re: "\\./deploy\\.sh" }, { path: "deploy-prod.environment", re: "^production$|\"name\":\"production\"" }],
        ["manual", "`deploy-prod` starts manually", "`deploy-prod` запускається вручну", { path: "deploy-prod.rules.when", eq: "manual" }],
        ["rules", "Both run only on the default branch, through `rules`", "Обидва працюють лише в типовій гілці, через `rules`", { path: "build-image.rules.if", re: "\\$CI_COMMIT_BRANCH == \\$CI_DEFAULT_BRANCH" }, { path: "deploy-prod.rules.if", re: "\\$CI_COMMIT_BRANCH == \\$CI_DEFAULT_BRANCH" }, { path: "*.only", exists: false }],
      ],
    }),
    lecture("azure-pipelines", L("Azure Pipelines", "Azure Pipelines")),
    configPractice({
      slug: "azure-pipeline-dotnet",
      title: L("Practice: A .NET pipeline in Azure DevOps", "Практика: конвеєр .NET в Azure DevOps"),
      file: "azure-pipelines.yml",
      format: "yaml",
      starter: `trigger: none

pool:
  vmImage: ubuntu-latest

steps:
  - script: dotnet build
`,
      solution: `trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-latest

variables:
  buildConfiguration: Release

stages:
  - stage: Build
    jobs:
      - job: BuildAndTest
        steps:
          - script: dotnet build -c $(buildConfiguration)
          - script: dotnet test -c $(buildConfiguration) --no-build
          - publish: $(Build.SourcesDirectory)/out
            artifact: drop

  - stage: Deploy
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: Production
        environment: production
        strategy:
          runOnce:
            deploy:
              steps:
                - download: current
                  artifact: drop
                - script: ./deploy.sh
`,
      checks: [
        ["trigger", "Triggered by `main`, runs on `ubuntu-latest`", "Запускається від `main`, працює на `ubuntu-latest`", { has: "^(- )?(include: ?\\[? ?)?main\\]?$|trigger: ?\\[ ?main ?\\]|^- main$" }, { path: "pool.vmImage", eq: "ubuntu-latest" }],
        ["variable", "The variable `buildConfiguration` is `Release`", "Змінна `buildConfiguration` дорівнює `Release`", { has: "buildConfiguration: ?['\"]?Release|name: ?['\"]?buildConfiguration['\"]?\\n.*value: ?['\"]?Release" }],
        ["build", "Stage `Build`: `dotnet build` and `dotnet test` with `$(buildConfiguration)`", "Стадія `Build`: `dotnet build` і `dotnet test` з `$(buildConfiguration)`", { path: "stages[stage=Build].jobs.steps", re: "dotnet build[^\"]*\\$\\(buildConfiguration\\)|\"command\":\"build\"" }, { path: "stages[stage=Build].jobs.steps", re: "dotnet test[^\"]*\\$\\(buildConfiguration\\)|\"command\":\"test\"" }],
        ["artifact", "It publishes the artifact `drop`", "Вона публікує артефакт `drop`", { path: "stages[stage=Build].jobs.steps", re: "\"publish\":\"[^\"]+\",\"artifact\":\"drop\"|PublishPipelineArtifact|PublishBuildArtifacts" }, { path: "stages[stage=Build].jobs.steps", re: "\"drop\"" }],
        ["condition", "`Deploy` depends on `Build` and runs only for `main`", "`Deploy` залежить від `Build` і виконується лише для `main`", { path: "stages[stage=Deploy].dependsOn.@names", eq: "Build" }, { path: "stages[stage=Deploy].condition", re: "Build\\.SourceBranch.*refs/heads/main" }],
        ["deployment", "A `deployment` job in the environment `production`", "Завдання `deployment` у середовищі `production`", { path: "stages[stage=Deploy].jobs.deployment" }, { path: "stages[stage=Deploy].jobs.environment", re: "^production$|\"name\":\"production\"" }],
        ["steps", "It downloads `drop` and runs `./deploy.sh`", "Воно завантажує `drop` і виконує `./deploy.sh`", { path: "stages[stage=Deploy].jobs.strategy.runOnce.deploy.steps", re: "\"drop\"" }, { path: "stages[stage=Deploy].jobs.strategy.runOnce.deploy.steps", re: "\\./deploy\\.sh" }],
      ],
    }),
    lecture("jenkins", L("Jenkins", "Jenkins")),
    configPractice({
      slug: "jenkinsfile-practice",
      title: L("Practice: A Jenkinsfile", "Практика: Jenkinsfile"),
      file: "Jenkinsfile",
      format: "hcl",
      starter: `pipeline {
  agent any

  stages {
    stage('Test') {
      steps {
        sh 'npm test'
      }
    }
  }
}
`,
      solution: `pipeline {
  agent any

  options {
    timeout(time: 30, unit: 'MINUTES')
  }

  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }
    stage('Build') {
      steps {
        sh 'docker build -t shop:\${GIT_COMMIT} .'
      }
    }
    stage('Deploy') {
      when { branch 'main' }
      steps {
        input message: 'Deploy to production?'
        withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
          sh './deploy.sh'
        }
      }
    }
  }

  post {
    always {
      cleanWs()
    }
  }
}
`,
      checks: [
        ["options", "Any agent, a timeout of 30 minutes", "Будь-який агент, обмеження 30 хвилин", { has: "^agent any" }, { has: "timeout\\( ?time: ?30, ?unit: ?['\"]MINUTES['\"] ?\\)" }],
        ["test", "Stage `Test`: `npm ci`, then `npm test`", "Стадія `Test`: `npm ci`, потім `npm test`", { in: "^stage ?\\(['\"]Test['\"]\\)", has: "npm ci[\\s\\S]*npm (run )?test" }],
        ["build", "Stage `Build`: an image tagged `shop:${GIT_COMMIT}`", "Стадія `Build`: образ із тегом `shop:${GIT_COMMIT}`", { in: "^stage ?\\(['\"]Build['\"]\\)", has: "docker build .*-t shop:\\$\\{?(env\\.)?GIT_COMMIT" }],
        ["when", "Stage `Deploy` only on `main`", "Стадія `Deploy` лише в `main`", { in: "^stage ?\\(['\"]Deploy['\"]\\)", has: "when ?\\{\\s*(branch ?\\(?['\"]main['\"]|expression.*main)" }],
        ["input", "It asks for confirmation and then runs `./deploy.sh`", "Вона питає підтвердження, а потім виконує `./deploy.sh`", { in: "^stage ?\\(['\"]Deploy['\"]\\)", has: "input[\\s({][\\s\\S]*\\./deploy\\.sh" }],
        ["credentials", "The token comes from the credentials `deploy-token`", "Токен береться з credentials `deploy-token`", { has: "credentials(Id: ?|\\( ?)['\"]deploy-token['\"]" }],
        ["post", "`cleanWs()` after every build", "`cleanWs()` після кожної збірки", { in: "^post ?\\{", has: "(always|cleanup) ?\\{[^}]*cleanWs\\(" }],
      ],
    }),
    quiz("other-ci-quiz", L("Quiz: CI/CD tools", "Тест: інструменти CI/CD"), [
      q(
        "gitlab-stages",
        L("In GitLab CI, when do the jobs of the stage `deploy` start?", "Коли в GitLab CI стартують завдання стадії `deploy`?"),
        [
          L("Immediately", "Одразу"),
          L("After the previous stages", "Після попередніх"),
          L("In alphabetical order", "За абеткою"),
          L("Only at night", "Лише вночі"),
        ],
        "b",
        L("When all jobs of the previous stages have succeeded", "Коли успішно завершилися всі завдання попередніх стадій"),
      ),
      q(
        "masked-protected",
        L("What does a *protected* variable mean in GitLab?", "Що означає *protected* змінна в GitLab?"),
        [
          L("It is hidden in logs", "Вона прихована в логах"),
          L("It can't be changed", "Її не можна змінити"),
          L("Only protected branches see it", "Її бачать лише захищені гілки"),
          L("It is encrypted twice", "Її зашифровано двічі"),
        ],
        "c",
        L("It is available only on protected branches and tags", "Вона доступна лише в захищених гілках і тегах"),
      ),
      q(
        "azure-deployment",
        L("What does a `deployment` job give in Azure Pipelines compared with an ordinary job?", "Що дає завдання `deployment` в Azure Pipelines порівняно зі звичайним?"),
        [
          L("Deployment history of the environment", "Історію розгортань у середовищі"),
          L("Approvals and checks configured on the environment", "Схвалення й перевірки, налаштовані в environment"),
          L("Free build minutes", "Безкоштовні хвилини"),
          L("Strategies such as `runOnce` or `canary`", "Стратегії на кшталт `runOnce` чи `canary`"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "service-connection",
        L("What is a service connection in Azure DevOps for?", "Для чого в Azure DevOps потрібен service connection?"),
        [
          L("Connecting two repositories", "Щоб з'єднати два репозиторії"),
          L("Access to systems such as Azure", "Доступ до систем на кшталт Azure"),
          L("Monitoring the application", "Для моніторингу застосунку"),
          L("Chat notifications", "Для сповіщень у чат"),
        ],
        "b",
        L("Safe access of pipelines to external systems such as Azure", "Для безпечного доступу конвеєрів до зовнішніх систем, як-от Azure"),
      ),
      q(
        "jenkins-controller",
        L("Why shouldn't builds run on the Jenkins controller?", "Чому не варто запускати збірки на контролері Jenkins?"),
        [
          L("Controllers support only Windows", "Контролер підтримує лише Windows"),
          L("A build could read all secrets", "Збірка могла б прочитати всі секрети"),
          L("It costs more", "Це дорожче"),
          L("The controller has no Git", "На контролері немає Git"),
        ],
        "b",
        L("A build there could read all secrets and slow down the whole server", "Збірка могла б прочитати всі секрети й сповільнити весь сервер"),
      ),
      q(
        "groovy-quotes",
        L("Why is `sh 'curl -H \"Authorization: $TOKEN\" …'` (single quotes) safer in a Jenkinsfile?", "Чому в Jenkinsfile безпечніше `sh 'curl -H \"Authorization: $TOKEN\" …'` (одинарні лапки)?"),
        [
          L("Single quotes encrypt the text", "Одинарні лапки шифрують текст"),
          L("Double quotes aren't allowed", "Подвійні лапки заборонені"),
          L("Only the shell sees the secret", "Секрет бачить лише shell"),
          L("It is shorter", "Це коротше"),
        ],
        "c",
        L("Groovy doesn't insert the secret into the command; the shell reads it from the environment", "Groovy не вставляє секрет у команду; оболонка бере його із середовища"),
      ),
    ]),
  ],
};

export const iacModule: ModuleDef = {
  slug: "infrastructure-as-code",
  title: L("Infrastructure as code: Terraform and Ansible", "Інфраструктура як код: Terraform і Ansible"),
  slides: [
    lecture("iac-concepts", L("Infrastructure as code", "Інфраструктура як код")),
    lecture("terraform-basics", L("Terraform: the basics", "Terraform: основи")),
    configPractice({
      slug: "terraform-first",
      title: L("Practice: A bucket for backups", "Практика: бакет для резервних копій"),
      file: "main.tf",
      format: "hcl",
      starter: `resource "aws_s3_bucket" "backups" {
  bucket = "acme-backups"
}
`,
      solution: `terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

variable "environment" {
  type = string
}

resource "aws_s3_bucket" "backups" {
  bucket = "acme-backups-\${var.environment}"

  tags = {
    Environment = var.environment
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_versioning" "backups" {
  bucket = aws_s3_bucket.backups.id

  versioning_configuration {
    status = "Enabled"
  }
}

output "bucket_arn" {
  value = aws_s3_bucket.backups.arn
}
`,
      checks: [
        ["provider", "Requires `hashicorp/aws`, version `~> 5.0`", "Вимагає `hashicorp/aws` версії `~> 5.0`", { in: "^terraform \\{", has: "source ?= ?\"hashicorp/aws\"" }, { in: "^terraform \\{", has: "version ?= ?\"~> ?5\\.0\"" }],
        ["variable", "The variable `environment`: `string`, no default", "Змінна `environment`: `string`, без типового значення", { in: "^variable \"environment\" \\{", has: "type ?= ?string", not: "default" }],
        ["bucket", "The bucket is named `acme-backups-${var.environment}`", "Бакет називається `acme-backups-${var.environment}`", { in: "^resource \"aws_s3_bucket\" \"backups\" \\{", has: "bucket ?= ?\"acme-backups-\\$\\{ ?var\\.environment ?\\}\"" }],
        ["tag", "The tag `Environment` holds the variable", "Тег `Environment` містить змінну", { in: "^resource \"aws_s3_bucket\" \"backups\" \\{", has: "\"?Environment\"? ?[=:] ?\"?(\\$\\{ ?)?var\\.environment" }],
        ["protect", "It can't be destroyed", "Його не можна знищити", { in: "^lifecycle \\{", has: "prevent_destroy ?= ?true" }],
        ["versioning", "Versioning is on and refers to the bucket by reference", "Версійність увімкнено з посиланням на бакет", { in: "^resource \"aws_s3_bucket_versioning\" \"backups\" \\{", has: "bucket ?= ?aws_s3_bucket\\.backups\\.(id|bucket)" }, { in: "^resource \"aws_s3_bucket_versioning\" \"backups\" \\{", has: "status ?= ?\"Enabled\"" }],
        ["output", "The output `bucket_arn`", "Output `bucket_arn`", { in: "^output \"bucket_arn\" \\{", has: "value ?= ?aws_s3_bucket\\.backups\\.arn" }],
      ],
    }),
    lecture("terraform-state", L("Terraform: state, modules and teams", "Terraform: стан, модулі та команда")),
    terraformTeam,
    lecture("ansible", L("Ansible", "Ansible")),
    configPractice({
      slug: "ansible-web",
      title: L("Practice: From shell script to playbook", "Практика: від скрипту до playbook"),
      file: "site.yml",
      format: "yaml",
      starter: `- name: Web servers
  hosts: all
  tasks:
    - name: Install nginx
      shell: apt-get install -y nginx
`,
      solution: `- name: Web servers
  hosts: web
  become: true

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Copy the configuration
      ansible.builtin.template:
        src: nginx.conf.j2
        dest: /etc/nginx/nginx.conf
        mode: "0644"
      notify: Reload nginx

    - name: nginx is running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
`,
      checks: [
        ["play", "For hosts `web`, with `become`", "Для хостів `web`, з `become`", { path: "*.hosts", eq: "web" }, { path: "*.become", re: "^(true|yes)$" }],
        ["install", "`apt` installs `nginx`", "`apt` встановлює `nginx`", { path: "*.tasks", re: "\"(ansible\\.builtin\\.)?(apt|package)\":\\{[^}]*\"name\":(\\[?)\"nginx\"" }, { path: "*.tasks", re: "\"state\":\"(present|latest)\"" }],
        ["template", "`template` writes `/etc/nginx/nginx.conf` from `nginx.conf.j2`", "`template` створює `/etc/nginx/nginx.conf` із `nginx.conf.j2`", { path: "*.tasks", re: "\"(ansible\\.builtin\\.)?template\":\\{(?=[^}]*\"src\":\"(\\./|templates/)?nginx\\.conf\\.j2\")(?=[^}]*\"dest\":\"/etc/nginx/nginx\\.conf\")" }],
        ["service", "`service` keeps nginx started and enabled", "`service` тримає nginx запущеним і ввімкненим", { path: "*.tasks", re: "\"(ansible\\.builtin\\.)?(service|systemd|systemd_service)\":\\{(?=[^}]*\"state\":\"started\")(?=[^}]*\"enabled\":(true|\"yes\"))" }],
        ["notify", "The template notifies `Reload nginx`", "Шаблон сповіщає `Reload nginx`", { path: "*.tasks.notify.@names", eq: "Reload nginx" }],
        ["handler", "The handler `Reload nginx` reloads the service", "Handler `Reload nginx` перезавантажує сервіс", { path: "*.handlers[name=Reload nginx]", re: "\"state\":\"reloaded\"" }],
        ["no-shell", "No `shell` or `command`", "Немає `shell` чи `command`", { path: "*.tasks", not: "\"(ansible\\.builtin\\.)?(shell|command|raw)\":" }],
      ],
    }),
    quiz("iac-quiz", L("Quiz: Infrastructure as code", "Тест: інфраструктура як код"), [
      q(
        "declarative",
        L("What does a declarative approach mean?", "Що означає декларативний підхід?"),
        [
          L("You describe the result you want", "Ви описуєте бажаний результат"),
          L("You write the steps one after another", "Ви пишете кроки один за одним"),
          L("You click in the console", "Ви клацаєте в консолі"),
          L("You describe only differences between servers", "Ви описуєте лише відмінності між серверами"),
        ],
        "a",
        L("You describe the result you want, and the tool finds the steps", "Ви описуєте бажаний результат, а інструмент знаходить кроки"),
      ),
      q(
        "plan-sign",
        L("`terraform plan` shows `-/+` next to the production database. What will happen?", "`terraform plan` показує `-/+` біля продакшн-бази. Що станеться?"),
        [
          L("It will be updated in place", "Її оновлять на місці"),
          L("Nothing", "Нічого"),
          L("A replica will be added", "Додасться репліка"),
          L("It will be recreated empty", "Її створять заново порожньою"),
        ],
        "d",
        L("It will be destroyed and created again: the data is lost", "Її знищать і створять заново: дані втрачено"),
      ),
      q(
        "state-git",
        L("Why shouldn't `terraform.tfstate` be kept in Git?", "Чому `terraform.tfstate` не варто тримати в Git?"),
        [
          L("It holds secrets in plain text", "Там секрети відкритим текстом"),
          L("There is no locking when two people apply", "Немає блокування, коли двоє виконують apply"),
          L("Git can't store JSON", "Git не вміє зберігати JSON"),
          L("It is rebuilt on every plan anyway", "Він і так перебудовується щоразу"),
        ],
        ["a", "b"],
      ),
      q(
        "drift",
        L("What is drift?", "Що таке drift?"),
        [
          L("Slow work of the provider", "Повільна робота провайдера"),
          L("An outdated version of Terraform", "Застаріла версія Terraform"),
          L("Infrastructure that differs from the code", "Відмінність коду й інфраструктури"),
          L("Moving to another cloud", "Перехід в іншу хмару"),
        ],
        "c",
        L("A difference between the code and the real infrastructure", "Різниця між кодом і справжньою інфраструктурою"),
      ),
      q(
        "for-each",
        L("Why is `for_each` usually safer than `count`?", "Чому `for_each` зазвичай безпечніший за `count`?"),
        [
          L("It is faster", "Він швидший"),
          L("Removal doesn't shift others", "Видалення не зсуває інших"),
          L("`count` is deprecated", "`count` застарів"),
          L("It needs no provider", "Йому не потрібен провайдер"),
        ],
        "b",
        L("Removing one element doesn't shift and recreate the others", "Видалення одного елемента не зсуває й не перестворює інші"),
      ),
      q(
        "handler",
        L("When does an Ansible handler run?", "Коли виконується handler в Ansible?"),
        [
          L("Before every task", "Перед кожним завданням"),
          L("On every run of the playbook", "Під час кожного запуску playbook"),
          L("Once, after a notified change", "Раз, після зміни з notify"),
          L("Only after an error", "Лише після помилки"),
        ],
        "c",
        L("Once at the end, if a task that notifies it has changed something", "Раз наприкінці, якщо завдання, що його сповіщає, щось змінило"),
      ),
      q(
        "tf-ansible",
        L("A typical division of labour between Terraform and Ansible?", "Типовий розподіл праці між Terraform та Ansible?"),
        [
          L("Terraform creates, Ansible configures", "Terraform створює, Ansible налаштовує"),
          L("Terraform is for Windows, Ansible for Linux", "Terraform для Windows, Ansible для Linux"),
          L("Ansible creates networks, Terraform installs packages", "Ansible створює мережі, Terraform встановлює пакети"),
          L("They can't be used together", "Їх не можна використовувати разом"),
        ],
        "a",
        L("Terraform creates the infrastructure, Ansible configures the machines", "Terraform створює інфраструктуру, Ansible налаштовує машини"),
      ),
    ]),
  ],
};
