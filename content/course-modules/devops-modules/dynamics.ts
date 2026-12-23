import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const dynamicsDevopsModule: ModuleDef = {
  slug: "dynamics-devops",
  title: L("DevOps for Dynamics 365", "DevOps для Dynamics 365"),
  slides: [
    lecture("power-platform-pipeline", L("A pipeline for solutions", "Конвеєр для рішень")),
    configPractice({
      slug: "pp-export-pipeline",
      title: L("Practice: Save DEV to Git", "Практика: зберегти DEV у Git"),
      file: "export-pipeline.yml",
      format: "yaml",
      starter: `trigger:
  - main

steps:
  - checkout: self
`,
      solution: `trigger: none

pool:
  vmImage: windows-latest

steps:
  - checkout: self
    persistCredentials: true

  - task: PowerPlatformToolInstaller@2

  - task: PowerPlatformExportSolution@2
    inputs:
      authenticationType: PowerPlatformSPN
      PowerPlatformSPN: contoso-dev
      SolutionName: ContosoSales
      SolutionOutputFile: $(Build.ArtifactStagingDirectory)/ContosoSales.zip
      Managed: false

  - task: PowerPlatformExportSolution@2
    inputs:
      authenticationType: PowerPlatformSPN
      PowerPlatformSPN: contoso-dev
      SolutionName: ContosoSales
      SolutionOutputFile: $(Build.ArtifactStagingDirectory)/ContosoSales_managed.zip
      Managed: true

  - task: PowerPlatformUnpackSolution@2
    inputs:
      SolutionInputFile: $(Build.ArtifactStagingDirectory)/ContosoSales.zip
      SolutionTargetFolder: $(Build.SourcesDirectory)/solutions/ContosoSales
      SolutionType: Both

  - script: |
      git config user.name "Export pipeline"
      git config user.email "pipeline@contoso.com"
      git checkout -b export/$(Build.BuildId)
      git add solutions
      git commit -m "Export ContosoSales"
      git push origin export/$(Build.BuildId)
`,
      checks: [
        ["manual", "Started by hand, on `windows-latest`", "Запуск вручну, на `windows-latest`", { path: "trigger", eq: "none" }, { path: "pool.vmImage", eq: "windows-latest" }],
        ["credentials", "The checkout keeps the credentials", "Checkout зберігає облікові дані", { path: "steps[checkout=self].persistCredentials", eq: true }],
        ["tools", "The tools are installed before the export", "Інструменти встановлено до експорту", { order: ["PowerPlatformToolInstaller@2", "PowerPlatformExportSolution@2"] }],
        ["unmanaged", "The unmanaged solution goes to `ContosoSales.zip`", "Unmanaged-рішення — у `ContosoSales.zip`", { path: "steps[task=PowerPlatformExportSolution@2].inputs", re: "(?=.*\"SolutionName\":\"ContosoSales\")(?=.*/ContosoSales\\.zip\")(?=.*\"Managed\":(false|\"false\"))" }],
        ["managed", "The managed one goes to `ContosoSales_managed.zip`", "Managed — у `ContosoSales_managed.zip`", { path: "steps[task=PowerPlatformExportSolution@2].inputs", re: "(?=.*\"SolutionName\":\"ContosoSales\")(?=.*/ContosoSales_managed\\.zip\")(?=.*\"Managed\":(true|\"true\"))" }],
        ["spn", "Both exports use the service principal connection `contoso-dev`", "Обидва експорти використовують підключення `contoso-dev`", { path: "steps[task=PowerPlatformExportSolution@2].inputs", every: "(?=.*\"authenticationType\":\"PowerPlatformSPN\")(?=.*\"PowerPlatformSPN\":\"contoso-dev\")" }],
        ["unpack", "Both are unpacked to `solutions/ContosoSales`", "Обидва розпаковано в `solutions/ContosoSales`", { path: "steps[task=PowerPlatformUnpackSolution@2].inputs.SolutionType", eq: "Both" }, { path: "steps[task=PowerPlatformUnpackSolution@2].inputs.SolutionTargetFolder", re: "/solutions/ContosoSales/?$" }, { path: "steps[task=PowerPlatformUnpackSolution@2].inputs.SolutionInputFile", re: "/ContosoSales\\.zip$" }],
        ["push", "The result is committed and pushed to a new branch with `$(Build.BuildId)`", "Результат комітиться й надсилається в нову гілку з `$(Build.BuildId)`", { path: "steps", re: "git commit[\\s\\S]*git push[^\"]*\\$\\(Build\\.BuildId\\)|BuildId[\\s\\S]*git commit[\\s\\S]*git push" }, { path: "steps", not: "git push origin (HEAD:)?main" }],
      ],
    }),
    lecture("plugin-ci", L("CI for plug-ins and scripts", "CI для плагінів і скриптів")),
    configPractice({
      slug: "plugin-ci-workflow",
      title: L("Practice: Check every pull request", "Практика: перевіряти кожен pull request"),
      file: ".github/workflows/pr.yml",
      format: "yaml",
      starter: `name: Pull request

on:
  push:

jobs:
  plugins:
    runs-on: ubuntu-latest
    steps:
      - run: dotnet build
`,
      solution: `name: Pull request

on:
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  plugins:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v5
      - run: dotnet build -c Release
      - run: dotnet test -c Release --no-build --logger trx

  scripts:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: src/webresources
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - run: npm run lint
      - run: npm test

  pack:
    needs: [plugins, scripts]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: microsoft/powerplatform-actions/actions-install@v1
      - uses: microsoft/powerplatform-actions/pack-solution@v1
        with:
          solution-file: out/ContosoSales_managed.zip
          solution-folder: solutions/ContosoSales
          solution-type: Managed
`,
      checks: [
        ["trigger", "Runs on pull requests to `main`", "Запускається на pull request у `main`", { path: "on.pull_request.branches.@names", eq: "main" }],
        ["permissions", "The token can only read", "Токен може лише читати", { path: "permissions.contents", eq: "read" }],
        ["checkout", "Every job checks out the code", "Кожне завдання отримує код", { path: "jobs.plugins.steps.uses", re: "^actions/checkout@" }, { path: "jobs.scripts.steps.uses", re: "^actions/checkout@" }, { path: "jobs.pack.steps.uses", re: "^actions/checkout@" }],
        ["plugins", "`plugins` builds in Release and tests on Windows", "`plugins` збирає в Release і тестує на Windows", { path: "jobs.plugins.runs-on", eq: "windows-latest" }, { path: "jobs.plugins.steps.run", re: "dotnet build.*(-c|--configuration) Release" }, { path: "jobs.plugins.steps.run", re: "dotnet test" }],
        ["scripts", "`scripts`: `npm ci`, lint and tests in `src/webresources`", "`scripts`: `npm ci`, lint і тести в `src/webresources`", { path: "jobs.scripts.steps.run", re: "npm ci" }, { path: "jobs.scripts.steps.run", re: "npm run lint" }, { path: "jobs.scripts.steps.run", re: "npm (run )?test" }, { path: "jobs.scripts", re: "\"working-directory\":\"(\\./)?src/webresources/?\"" }],
        ["needs", "`pack` waits for both", "`pack` чекає на обидва", { path: "jobs.pack.needs.*", eq: "plugins" }, { path: "jobs.pack.needs.*", eq: "scripts" }],
        ["pack", "It installs the tools and packs a managed solution", "Він встановлює інструменти й пакує managed-рішення", { path: "jobs.pack.steps.uses", re: "^microsoft/powerplatform-actions/actions-install@" }, { path: "jobs.pack.steps.uses", re: "^microsoft/powerplatform-actions/pack-solution@" }, { path: "jobs.pack.steps.with.solution-folder", re: "^(\\./)?solutions/ContosoSales/?$" }, { path: "jobs.pack.steps.with.solution-type", eq: "Managed" }],
      ],
    }),
    lecture("deployment-settings", L("One solution, different environments", "Одне рішення, різні середовища")),
    configPractice({
      slug: "pp-settings-file",
      title: L("Practice: Settings for production", "Практика: налаштування для продакшну"),
      file: "settings/prod.json",
      format: "yaml",
      starter: `{
  "EnvironmentVariables": [
    {
      "SchemaName": "con_ErpApiUrl",
      "Value": "https://erp-uat.contoso.com/api"
    },
    {
      "SchemaName": "con_SendInvoices",
      "Value": "no"
    },
    {
      "SchemaName": "con_ErpApiKey",
      "Value": "uat-key-12345"
    }
  ],
  "ConnectionReferences": [
    {
      "LogicalName": "con_dataverse",
      "ConnectionId": "00000000000000000000000000000000",
      "ConnectorId": "/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps"
    }
  ]
}
`,
      solution: `{
  "EnvironmentVariables": [
    {
      "SchemaName": "con_ErpApiUrl",
      "Value": "https://erp.contoso.com/api"
    },
    {
      "SchemaName": "con_SendInvoices",
      "Value": "yes"
    },
    {
      "SchemaName": "con_ErpApiKey",
      "Value": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/contoso/providers/Microsoft.KeyVault/vaults/contoso-prod/secrets/erp-api-key"
    }
  ],
  "ConnectionReferences": [
    {
      "LogicalName": "con_dataverse",
      "ConnectionId": "8c1e9f72b4d04c6e8a53d7f1e2b60a94",
      "ConnectorId": "/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps"
    }
  ]
}
`,
      checks: [
        ["url", "`con_ErpApiUrl` points to the production ERP", "`con_ErpApiUrl` вказує на продакшн-ERP", { path: "EnvironmentVariables[SchemaName=con_ErpApiUrl].Value", re: "^https://erp\\.contoso\\.com/api/?$" }],
        ["invoices", "`con_SendInvoices` is `yes`", "`con_SendInvoices` дорівнює `yes`", { path: "EnvironmentVariables[SchemaName=con_SendInvoices].Value", eq: "yes" }],
        ["secret", "`con_ErpApiKey` is a reference to Key Vault", "`con_ErpApiKey` — посилання на Key Vault", { path: "EnvironmentVariables[SchemaName=con_ErpApiKey].Value", re: "^/subscriptions/.*/providers/Microsoft\\.KeyVault/vaults/contoso-prod/secrets/erp-api-key$" }],
        ["connection", "`con_dataverse` uses the production connection", "`con_dataverse` використовує продакшн-підключення", { path: "ConnectionReferences[LogicalName=con_dataverse].ConnectionId", eq: "8c1e9f72b4d04c6e8a53d7f1e2b60a94" }, { path: "ConnectionReferences[LogicalName=con_dataverse].ConnectorId", re: "/shared_commondataserviceforapps$" }],
        ["clean", "Nothing of UAT remains", "Від UAT нічого не лишилося", { not: "uat" }],
      ],
    }),
    configPractice({
      slug: "pp-release-pipeline",
      title: L("Practice: From main to production", "Практика: від main до продакшну"),
      file: "release-pipeline.yml",
      format: "yaml",
      maxScore: 8,
      starter: `trigger:
  - main

pool:
  vmImage: windows-latest

stages:
  - stage: Build
    jobs:
      - job: Pack
        steps:
          - task: PowerPlatformToolInstaller@2
`,
      solution: `trigger:
  - main

pool:
  vmImage: windows-latest

stages:
  - stage: Build
    jobs:
      - job: Pack
        steps:
          - task: PowerPlatformToolInstaller@2
          - task: PowerPlatformPackSolution@2
            inputs:
              SolutionSourceFolder: $(Build.SourcesDirectory)/solutions/ContosoSales
              SolutionOutputFile: $(Build.ArtifactStagingDirectory)/ContosoSales_managed.zip
              SolutionType: Managed
          - task: PowerPlatformChecker@2
            inputs:
              authenticationType: PowerPlatformSPN
              PowerPlatformSPN: contoso-uat
              FilesToAnalyze: $(Build.ArtifactStagingDirectory)/*.zip
              RuleSet: 0ad12346-e108-40b8-a956-9a8f95ea18c9
          - script: xcopy /E /I settings $(Build.ArtifactStagingDirectory)\\settings
          - publish: $(Build.ArtifactStagingDirectory)
            artifact: drop

  - stage: UAT
    dependsOn: Build
    jobs:
      - deployment: ToUat
        environment: uat
        strategy:
          runOnce:
            deploy:
              steps:
                - download: current
                  artifact: drop
                - task: PowerPlatformToolInstaller@2
                - task: PowerPlatformImportSolution@2
                  inputs:
                    authenticationType: PowerPlatformSPN
                    PowerPlatformSPN: contoso-uat
                    SolutionInputFile: $(Pipeline.Workspace)/drop/ContosoSales_managed.zip
                    UseDeploymentSettingsFile: true
                    DeploymentSettingsFile: $(Pipeline.Workspace)/drop/settings/uat.json
                    StageAndUpgrade: true

  - stage: Production
    dependsOn: UAT
    jobs:
      - deployment: ToProduction
        environment: production
        strategy:
          runOnce:
            deploy:
              steps:
                - download: current
                  artifact: drop
                - task: PowerPlatformToolInstaller@2
                - task: PowerPlatformImportSolution@2
                  inputs:
                    authenticationType: PowerPlatformSPN
                    PowerPlatformSPN: contoso-prod
                    SolutionInputFile: $(Pipeline.Workspace)/drop/ContosoSales_managed.zip
                    UseDeploymentSettingsFile: true
                    DeploymentSettingsFile: $(Pipeline.Workspace)/drop/settings/prod.json
                    StageAndUpgrade: true
`,
      checks: [
        ["pack", "`Build` packs `solutions/ContosoSales` as managed", "`Build` пакує `solutions/ContosoSales` як managed", { path: "stages[stage=Build].jobs.steps[task=PowerPlatformPackSolution@2].inputs.SolutionType", eq: "Managed" }, { path: "stages[stage=Build].jobs.steps[task=PowerPlatformPackSolution@2].inputs.SolutionSourceFolder", re: "/solutions/ContosoSales/?$" }],
        ["checker", "`Build` runs the solution checker", "`Build` запускає solution checker", { path: "stages[stage=Build].jobs.steps[task=PowerPlatformChecker@2]" }],
        ["artifact", "`Build` publishes the artifact `drop`", "`Build` публікує артефакт `drop`", { path: "stages[stage=Build].jobs.steps", re: "\"publish\":\"[^\"]+\",\"artifact\":\"drop\"|\"artifact\":\"drop\",\"publish\"|Publish(Pipeline|Build)Artifacts?@" }, { path: "stages[stage=Build].jobs.steps", re: "\"drop\"" }],
        ["order", "`Build` → `UAT` → `Production`", "`Build` → `UAT` → `Production`", { path: "stages[stage=UAT].dependsOn.@names", eq: "Build" }, { path: "stages[stage=Production].dependsOn.@names", eq: "UAT" }],
        ["environments", "Deployment jobs in the environments `uat` and `production`", "Завдання deployment у середовищах `uat` і `production`", { path: "stages[stage=UAT].jobs.deployment" }, { path: "stages[stage=UAT].jobs.environment", re: "^uat$|\"name\":\"uat\"" }, { path: "stages[stage=Production].jobs.deployment" }, { path: "stages[stage=Production].jobs.environment", re: "^production$|\"name\":\"production\"" }],
        ["uat", "UAT: the connection `contoso-uat` and `uat.json`", "UAT: підключення `contoso-uat` і `uat.json`", { path: "stages[stage=UAT].jobs.strategy.runOnce.deploy.steps[task=PowerPlatformImportSolution@2].inputs.PowerPlatformSPN", eq: "contoso-uat" }, { path: "stages[stage=UAT].jobs.strategy.runOnce.deploy.steps[task=PowerPlatformImportSolution@2].inputs.DeploymentSettingsFile", re: "uat\\.json$" }],
        ["production", "Production: the connection `contoso-prod` and `prod.json`", "Продакшн: підключення `contoso-prod` і `prod.json`", { path: "stages[stage=Production].jobs.strategy.runOnce.deploy.steps[task=PowerPlatformImportSolution@2].inputs.PowerPlatformSPN", eq: "contoso-prod" }, { path: "stages[stage=Production].jobs.strategy.runOnce.deploy.steps[task=PowerPlatformImportSolution@2].inputs.DeploymentSettingsFile", re: "prod\\.json$" }],
        ["upgrade", "Both imports use the settings file and `StageAndUpgrade`", "Обидва імпорти мають файл налаштувань і `StageAndUpgrade`", { path: "stages[stage=UAT].jobs.strategy.runOnce.deploy.steps[task=PowerPlatformImportSolution@2].inputs", re: "(?=.*\"UseDeploymentSettingsFile\":(true|\"true\"))(?=.*\"StageAndUpgrade\":(true|\"true\"))" }, { path: "stages[stage=Production].jobs.strategy.runOnce.deploy.steps[task=PowerPlatformImportSolution@2].inputs", re: "(?=.*\"UseDeploymentSettingsFile\":(true|\"true\"))(?=.*\"StageAndUpgrade\":(true|\"true\"))" }],
        ["once", "The solution is packed only once", "Рішення пакується лише один раз", { path: "stages[stage=UAT].jobs", not: "PowerPlatformPackSolution" }, { path: "stages[stage=Production].jobs", not: "PowerPlatformPackSolution" }],
      ],
    }),
    lecture("solution-failures", L("When an import fails", "Коли імпорт не вдався")),
    quiz("dynamics-devops-quiz", L("Quiz: DevOps for Dynamics 365", "Тест: DevOps для Dynamics 365"), [
      q(
        "app-user",
        L("Why should a pipeline sign in to Dataverse as an application user?", "Чому конвеєр має входити в Dataverse як application user?"),
        [
          L("It imports solutions faster", "Він швидше імпортує рішення"),
          L("Solutions can't be exported by people", "Люди не можуть експортувати рішення"),
          L("It doesn't depend on one person", "Не залежить від однієї людини"),
          L("It has no security role", "Він не має ролі безпеки"),
        ],
        "c",
        L("It doesn't depend on a person's password, MFA or employment", "Він не залежить від пароля, MFA чи звільнення людини"),
      ),
      q(
        "deleted-column",
        L("A column deleted in DEV is still in production after a successful import. Why?", "Стовпець, видалений у DEV, після успішного імпорту лишився в продакшні. Чому?"),
        [
          L("An update never deletes components", "Оновлення не видаляє компонентів"),
          L("Columns can't be deleted in Dataverse", "У Dataverse не можна видаляти стовпці"),
          L("The solution is managed", "Рішення кероване"),
          L("The cache hasn't expired", "Кеш не оновився"),
        ],
        "a",
        L("A plain update never deletes components; an upgrade does", "Звичайне оновлення ніколи не видаляє компонентів; це робить upgrade"),
      ),
      q(
        "layer",
        L("A new version of a form is imported, but users see the old one. The most likely reason?", "Нову версію форми імпортовано, але користувачі бачать стару. Найімовірніша причина?"),
        [
          L("The plug-in failed", "Плагін упав"),
          L("An unmanaged layer covers it", "Її перекриває некерований шар"),
          L("The version number is too high", "Завеликий номер версії"),
          L("Forms aren't part of solutions", "Форми не входять у рішення"),
        ],
        "b",
        L("Somebody's unmanaged layer in production covers it", "Її перекриває чийсь некерований шар у продакшні"),
      ),
      q(
        "current-value",
        L("After a release production calls the test ERP. What most probably happened?", "Після релізу продакшн звертається до тестової ERP. Що, найімовірніше, сталося?"),
        [
          L("The pipeline ran on Linux", "Конвеєр працював на Linux"),
          L("The checker was skipped", "Пропустили checker"),
          L("The solution was packed twice", "Рішення запакували двічі"),
          L("The test value was exported too", "Тестове значення теж експортували"),
        ],
        "d",
        L("The current value of an environment variable was exported with the solution", "Разом із рішенням експортували поточне значення змінної середовища"),
      ),
      q(
        "assembly-version",
        L("A plug-in assembly went from 1.0.0.0 to 2.0.0.0, and the old logic still runs. Why?", "Збірка плагінів змінилася з 1.0.0.0 на 2.0.0.0, а працює стара логіка. Чому?"),
        [
          L("Steps point to the old one", "Кроки вказують на стару"),
          L("Plug-ins are cached for 24 hours", "Плагіни кешуються на 24 години"),
          L("The assembly isn't signed", "Збірку не підписано"),
          L("Versions are ignored", "Версії ігноруються"),
        ],
        "a",
        L("A change of major or minor version makes it a different assembly; the steps still point to the old one", "Зміна major чи minor робить її іншою збіркою; кроки досі вказують на стару"),
      ),
      q(
        "manual-steps",
        L("What is NOT moved by a solution and needs a separate step?", "Чого рішення НЕ переносить і що потребує окремого кроку?"),
        [
          L("Rows of reference tables", "Рядки довідкових таблиць"),
          L("Table definitions", "Визначення таблиць"),
          L("Assignment of roles to users", "Призначення ролей користувачам"),
          L("Form scripts", "Скрипти форм"),
        ],
        ["a", "c"],
      ),
      q(
        "fastest-mitigation",
        L("A new plug-in breaks order saving in production. What is the fastest safe mitigation?", "Новий плагін ламає збереження замовлень у продакшні. Яке пом'якшення найшвидше й безпечне?"),
        [
          L("Restore the environment from yesterday's backup", "Відновити середовище зі вчорашньої копії"),
          L("Disable the plug-in step, then fix it in DEV", "Вимкнути крок плагіна, потім виправити в DEV"),
          L("Edit the plug-in in production", "Відредагувати плагін у продакшні"),
          L("Delete the managed solution", "Видалити кероване рішення"),
        ],
        "b",
      ),
      q(
        "why-unpack",
        L("Why unpack a solution before committing it to Git?", "Навіщо розпаковувати рішення перед комітом у Git?"),
        [
          L("A zip is too large for Git", "Zip завеликий для Git"),
          L("So that a review shows the changes", "Щоб рев'ю показувало зміни"),
          L("Git doesn't accept zip files", "Git не приймає zip-файлів"),
          L("To make it managed", "Щоб зробити його керованим"),
        ],
        "b",
        L("So that a review shows exactly which components have changed", "Щоб під час рецензії було видно, які саме компоненти змінилися"),
      ),
    ]),
  ],
};
