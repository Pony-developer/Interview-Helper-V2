import type { ModuleDef } from "../types";
import { configPractice, L, lecture, q, quiz } from "./shared";

export const azureModule: ModuleDef = {
  slug: "azure-powershell",
  title: L("Azure and PowerShell", "Azure і PowerShell"),
  slides: [
    lecture("powershell-essentials", L("PowerShell essentials", "Основи PowerShell")),
    lecture("powershell-automation", L("PowerShell scripts for pipelines", "Скрипти PowerShell для конвеєрів")),
    configPractice({
      slug: "powershell-import",
      title: L("Practice: A script that tells the truth", "Практика: скрипт, який не бреше"),
      file: "Import-Solution.ps1",
      format: "shell",
      starter: `param($SolutionPath, $Environment)

$password = "P@ssw0rd"
pac auth create --username deploy@contoso.com --password $password
pac solution import --path $SolutionPath --settings-file settings/uat.json
Write-Host "Done"
`,
      solution: `param(
  [Parameter(Mandatory)] [string] $SolutionPath,
  [Parameter(Mandatory)] [ValidateSet('dev', 'uat', 'prod')] [string] $Environment
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

try {
  if (-not (Test-Path $SolutionPath)) { throw "File not found: $SolutionPath" }

  pac solution import --path $SolutionPath --settings-file "settings/$Environment.json"
  if ($LASTEXITCODE -ne 0) { throw "pac failed with code $LASTEXITCODE" }

  Write-Output "Imported to $Environment"
}
catch {
  Write-Error "Import failed: $_" -ErrorAction Continue
  exit 1
}
`,
      checks: [
        ["strict", "Errors stop the script and strict mode is on", "Помилки зупиняють скрипт, увімкнено суворий режим", { has: "^\\$ErrorActionPreference ?= ?['\"]?Stop['\"]?" }, { has: "^Set-StrictMode " }],
        ["params", "Both parameters are mandatory", "Обидва параметри обов'язкові", { has: "\\[Parameter\\( ?Mandatory( ?= ?\\$true)? ?\\)\\]", times: 2 }, { has: "\\$SolutionPath" }],
        ["set", "`Environment` accepts only `dev`, `uat`, `prod`", "`Environment` приймає лише `dev`, `uat`, `prod`", { has: "ValidateSet\\( ?['\"]dev['\"], ?['\"]uat['\"], ?['\"]prod['\"] ?\\)" }],
        ["exists", "A missing file is an error", "Відсутній файл — це помилка", { has: "Test-Path[\\s\\S]{0,80}throw" }],
        ["import", "`pac solution import` with the settings of the chosen environment", "`pac solution import` із налаштуваннями обраного середовища", { has: "pac solution import .*\\$SolutionPath" }, { has: "--settings-file \"?\\.?/?settings/\\$\\{?Environment\\}?\\.json\"?" }],
        ["exit-code", "`$LASTEXITCODE` is checked after `pac`", "Після `pac` перевіряється `$LASTEXITCODE`", { has: "pac solution import[\\s\\S]*\\$LASTEXITCODE[\\s\\S]{0,40}throw" }],
        ["catch", "`try … catch` ends with `exit 1`", "`try … catch` завершується `exit 1`", { has: "^try ?\\{?[\\s\\S]*catch ?\\{[\\s\\S]*exit 1" }],
        ["no-password", "There is no password", "Немає пароля", { not: "password|P@ss" }],
      ],
    }),
    lecture("azure-app-hosting", L("Azure for a CRM developer", "Azure для CRM-розробника")),
    lecture("azure-identity", L("Identity and Key Vault: no passwords", "Ідентичність і Key Vault: без паролів")),
    lecture("bicep", L("Bicep: Azure as code", "Bicep: Azure як код")),
    configPractice({
      slug: "bicep-integration",
      title: L("Practice: An integration in Bicep", "Практика: інтеграція на Bicep"),
      file: "main.bicep",
      format: "hcl",
      starter: `param location string

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'contosodevfiles'
  location: location
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
}
`,
      solution: `@allowed(['dev', 'uat', 'prod'])
param environment string

param location string = resourceGroup().location

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'contoso\${environment}files'
  location: location
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
  }
}

resource vault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: 'contoso-\${environment}-kv'
  location: location
  properties: {
    tenantId: subscription().tenantId
    sku: { family: 'A', name: 'standard' }
    enableRbacAuthorization: true
    enablePurgeProtection: true
  }
}

resource bus 'Microsoft.ServiceBus/namespaces@2022-10-01-preview' = {
  name: 'contoso-\${environment}-bus'
  location: location
  sku: { name: environment == 'prod' ? 'Premium' : 'Standard' }
}

resource orders 'Microsoft.ServiceBus/namespaces/queues@2022-10-01-preview' = {
  parent: bus
  name: 'orders'
  properties: {
    maxDeliveryCount: 5
  }
}

output vaultUri string = vault.properties.vaultUri
`,
      checks: [
        ["environment", "`environment` accepts only `dev`, `uat`, `prod`", "`environment` приймає лише `dev`, `uat`, `prod`", { has: "@allowed\\( ?\\[[\\s\\S]{0,20}'dev'[\\s\\S]{0,6}'uat'[\\s\\S]{0,6}'prod'[\\s\\S]{0,6}\\][\\s\\S]{0,120}param environment string" }],
        ["location", "`location` defaults to the resource group's", "`location` типово — як у групи ресурсів", { has: "^param location string ?= ?resourceGroup\\(\\)\\.location" }],
        ["storage", "`storage`: TLS 1.2 and no public blobs", "`storage`: TLS 1.2 і без публічних blob", { in: "^resource storage 'Microsoft\\.Storage/storageAccounts@", has: "minimumTlsVersion: ?'TLS1_[23]'" }, { in: "^resource storage ", has: "allowBlobPublicAccess: ?false" }],
        ["vault", "`vault`: named after the environment, RBAC and purge protection", "`vault`: назва із середовищем, RBAC і purge protection", { in: "^resource vault 'Microsoft\\.KeyVault/vaults@", has: "^name: ?'[^']*\\$\\{ ?environment ?\\}" }, { in: "^resource vault ", has: "enableRbacAuthorization: ?true" }, { in: "^resource vault ", has: "enablePurgeProtection: ?true" }],
        ["bus", "`bus`: Premium in production, Standard elsewhere", "`bus`: Premium у продакшні, Standard в інших", { in: "^resource bus 'Microsoft\\.ServiceBus/namespaces@", has: "environment == 'prod' \\? 'Premium' : 'Standard'" }],
        ["queue", "The queue `orders` belongs to `bus`, 5 attempts", "Черга `orders` належить `bus`, 5 спроб", { in: "^resource orders 'Microsoft\\.ServiceBus/namespaces/queues@", has: "^parent: ?bus$" }, { in: "^resource orders ", has: "maxDeliveryCount: ?5" }],
        ["output", "The output `vaultUri`", "Output `vaultUri`", { has: "^output vaultUri string ?= ?vault\\.properties\\.vaultUri" }],
      ],
    }),
    configPractice({
      slug: "azure-deploy-workflow",
      title: L("Practice: Deploy to Azure without passwords", "Практика: розгортання в Azure без паролів"),
      file: ".github/workflows/deploy.yml",
      format: "yaml",
      starter: `name: Deploy

on:
  push:
    branches: [main]

jobs:
  app:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: azure/login@v2
        with:
          creds: \${{ secrets.AZURE_CREDENTIALS }}
`,
      solution: `name: Deploy

on:
  push:
    branches: [main]

permissions:
  id-token: write
  contents: read

jobs:
  infra:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v5
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - run: az deployment group create -g contoso-prod -f main.bicep -p environment=prod

  app:
    needs: infra
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v5
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - run: dotnet publish -c Release -o out
      - uses: Azure/functions-action@v1
        with:
          app-name: contoso-prod-func
          package: out
`,
      checks: [
        ["oidc", "May read the code and request an OIDC token", "Може читати код і просити OIDC-токен", { has: "id-token: ?write" }, { has: "contents: ?read" }],
        ["infra", "`infra` creates the resources from `main.bicep` in `production`", "`infra` створює ресурси з `main.bicep` у `production`", { path: "jobs.infra.environment", re: "^production$|\"name\":\"production\"" }, { path: "jobs.infra.steps.run", re: "az deployment group create[\\s\\S]*main\\.bicep" }, { path: "jobs.infra.steps.uses", re: "^actions/checkout@" }],
        ["login", "Both jobs sign in with `azure/login` and three IDs", "Обидва завдання входять через `azure/login` із трьома ID", { path: "jobs.infra.steps.uses", re: "^azure/login@" }, { path: "jobs.app.steps.uses", re: "^azure/login@" }, { path: "jobs.infra.steps.with.client-id", re: "\\$\\{\\{ *(vars|secrets)\\." }, { path: "jobs.app.steps.with.client-id", re: "\\$\\{\\{ *(vars|secrets)\\." }, { path: "jobs.app.steps.with.tenant-id", re: "\\$\\{\\{" }, { path: "jobs.app.steps.with.subscription-id", re: "\\$\\{\\{" }],
        ["no-secret", "No stored password", "Немає збереженого пароля", { path: "jobs.*.steps.with.creds", exists: false }, { path: "jobs.*.steps.with.client-secret", exists: false }, { not: "publish-profile:" }],
        ["needs", "`app` waits for `infra`", "`app` чекає на `infra`", { path: "jobs.app.needs.@names", eq: "infra" }, { path: "jobs.app.environment", re: "^production$|\"name\":\"production\"" }],
        ["deploy", "Publishes in Release and deploys `contoso-prod-func`", "Публікує в Release і розгортає `contoso-prod-func`", { path: "jobs.app.steps.run", re: "dotnet publish.*(-c|--configuration) Release" }, { path: "jobs.app.steps.uses", re: "^azure/functions-action@" }, { path: "jobs.app.steps.with.app-name", eq: "contoso-prod-func" }],
      ],
    }),
    quiz("azure-quiz", L("Quiz: Azure and PowerShell", "Тест: Azure і PowerShell"), [
      q(
        "pipeline-objects",
        L("What passes through the PowerShell pipeline?", "Що передається конвеєром PowerShell?"),
        [L("Text lines", "Рядки тексту"), L("JSON", "JSON"), L("File names", "Імена файлів"), L("Objects", "Об'єкти")],
        "d",
        L("Objects with properties", "Об'єкти з властивостями"),
      ),
      q(
        "native-errors",
        L(
          "A script has `$ErrorActionPreference = 'Stop'`, `dotnet test` fails, but the script continues. Why?",
          "У скрипті є `$ErrorActionPreference = 'Stop'`, `dotnet test` падає, а скрипт продовжує. Чому?",
        ),
        [
          L("It ignores external programs", "Воно не діє на зовнішні програми"),
          L("`dotnet` doesn't return exit codes", "`dotnet` не повертає кодів завершення"),
          L("The setting must be last in the file", "Налаштування має бути в кінці файлу"),
          L("Tests aren't errors", "Тести не є помилками"),
        ],
        "a",
        L("This setting doesn't cover external programs by default; check `$LASTEXITCODE`", "Типово це налаштування не діє на зовнішні програми; перевіряйте `$LASTEXITCODE`"),
      ),
      q(
        "managed-identity",
        L("What is the main advantage of a managed identity?", "Яка головна перевага managed identity?"),
        [
          L("It works outside Azure", "Працює поза Azure"),
          L("It has administrator rights", "Має права адміністратора"),
          L("There's no secret to leak", "Немає секрету, який витече"),
          L("It's faster than a password", "Швидша за пароль"),
        ],
        "c",
        L("There's no secret to store, leak or rotate", "Немає секрету, який треба зберігати, який може витекти чи спливти"),
      ),
      q(
        "queue",
        L("Why put a Service Bus queue between a Dataverse plug-in and an ERP?", "Навіщо ставити чергу Service Bus між плагіном Dataverse та ERP?"),
        [
          L("Messages wait if the ERP is down", "Повідомлення чекають, якщо ERP лежить"),
          L("The user's transaction isn't held by a slow system", "Повільна система не тримає транзакцію користувача"),
          L("A queue guarantees that each message is processed exactly once", "Черга гарантує обробку кожного повідомлення рівно один раз"),
          L("Load spikes are smoothed out", "Піки навантаження згладжуються"),
        ],
        ["a", "b", "d"],
      ),
      q(
        "slots",
        L("What does swapping deployment slots give?", "Що дає обмін слотів розгортання?"),
        [
          L("A backup of the database", "Резервну копію бази"),
          L("An instant rollback", "Миттєвий відкат"),
          L("Cheaper hosting", "Дешевший хостинг"),
          L("Automatic tests", "Автоматичні тести"),
        ],
        "b",
        L("Blue/green deployment with an instant rollback", "Blue/green розгортання з миттєвим відкатом"),
      ),
      q(
        "expired",
        L("An integration stopped overnight with “client secret keys are expired”. What fixes it for good?", "Інтеграція вночі зупинилася з «client secret keys are expired». Що вирішить це назавжди?"),
        [
          L("A new secret for two more years", "Новий секрет ще на два роки"),
          L("A longer timeout", "Довший таймаут"),
          L("A managed identity or federated credentials", "Managed identity або федеративні облікові дані"),
          L("A secret in the code", "Секрет у коді"),
        ],
        "c",
      ),
      q(
        "what-if",
        L("What does `az deployment group what-if` do?", "Що робить `az deployment group what-if`?"),
        [
          L("Shows what a Bicep deployment would change", "Показує, що змінить розгортання Bicep"),
          L("Estimates the cost", "Оцінює вартість"),
          L("Rolls back the last deployment", "Відкочує останнє розгортання"),
          L("Converts Bicep to Terraform", "Перетворює Bicep на Terraform"),
        ],
        "a",
      ),
      q(
        "rbac-scope",
        L("A function must read one secret. Which assignment follows least privilege?", "Функція має читати один секрет. Яке призначення відповідає найменшим привілеям?"),
        [
          L("`Owner` on the subscription", "`Owner` на підписку"),
          L("`Contributor` on the resource group", "`Contributor` на групу ресурсів"),
          L("`Key Vault Administrator` on the vault", "`Key Vault Administrator` на сховище"),
          L("`Key Vault Secrets User` on the vault", "`Key Vault Secrets User` на сховище"),
        ],
        "d",
      ),
    ]),
  ],
};
