Курс Dynamics CRM пояснює, *що* таке рішення та ALM. Тут ви будуєте доставку самі, в Azure DevOps із розширенням **Power Platform Build Tools**.

## Два конвеєри, а не один

```text
 1. EXPORT   середовище DEV ──► unmanaged + managed zip ──► розпакувати ──► pull request у Git
 2. RELEASE  Git ──► запакувати managed ──► checker ──► UAT ──► схвалення ──► PROD
```

Перший запускає розробник («збережи мою роботу»), другий — злиття в `main`. Між ними стоїть Git, тож у продакшн потрапляє лише переглянуте.

## Вхід: application user

Конвеєр не має працювати під обліковкою людини: паролі спливають, MFA блокує, люди звільняються. Натомість:

1. Зареєструйте застосунок у **Entra ID**.
2. Додайте його як **application user** у кожне середовище з потрібною роллю безпеки.
3. Створіть в Azure DevOps **service connection** типу *Power Platform*, по одному на середовище. Краще з *workload identity federation*: там немає секрету, який спливає.

## Конвеєр 1: export

```yaml
trigger: none                     # вручну

pool:
  vmImage: windows-latest

steps:
  - checkout: self
    persistCredentials: true      # дозволяє git push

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
```

Для `SolutionType: Both` потрібні обидва zip поруч, другий із суфіксом `_managed`.

Далі крок зі скриптом комітить у гілку та надсилає її; розробник відкриває pull request.

## Конвеєр 2: release

```yaml
  - task: PowerPlatformPackSolution@2
    inputs:
      SolutionSourceFolder: $(Build.SourcesDirectory)/solutions/ContosoSales
      SolutionOutputFile: $(Build.ArtifactStagingDirectory)/ContosoSales_managed.zip
      SolutionType: Managed

  - task: PowerPlatformImportSolution@2
    inputs:
      authenticationType: PowerPlatformSPN
      PowerPlatformSPN: contoso-uat
      SolutionInputFile: $(Pipeline.Workspace)/drop/ContosoSales_managed.zip
      UseDeploymentSettingsFile: true
      DeploymentSettingsFile: $(Pipeline.Workspace)/drop/settings/uat.json
      StageAndUpgrade: true
      AsyncOperation: true
```

- **`StageAndUpgrade`** видаляє компоненти, яких у рішенні більше немає. Звичайне оновлення їх залишає.
- **`AsyncOperation`** не дає великому імпорту впасти через таймаут.

Пакуйте **один раз** у стадії Build і публікуйте як артефакт: UAT і PROD мають отримати той самий zip.

## Інші інструменти

- **GitHub Actions**: ті самі кроки з назвами `microsoft/powerplatform-actions/export-solution@v1` тощо.
- **pac CLI** у звичайному скрипті працює в будь-якому CI.
- **Power Platform Pipelines**: кнопка в порталі для команд без DevOps-інженерів.
