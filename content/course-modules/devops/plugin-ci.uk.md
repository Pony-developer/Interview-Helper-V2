У рішенні є не лише таблиці та форми. Плагіни, PCF-контроли й веб-ресурси на TypeScript — звичайний код, і до нього застосовні звичайні правила CI.

## Репозиторій, який можна зібрати

```text
 src/
   Contoso.Plugins/            код плагінів (.NET Framework 4.6.2)
   Contoso.Plugins.Tests/      модульні тести
   webresources/               TypeScript → JavaScript
   pcf/                        PCF-контроли
 solutions/ContosoSales/       розпаковане рішення
 settings/                     uat.json, prod.json
 azure-pipelines.yml
```

## Що перевіряти в pull request

| Перевірка | Що знаходить |
| --- | --- |
| `dotnet build -warnaserror` | код, що не компілюється, підозрілий код |
| `dotnet test` | зламану бізнес-логіку |
| `npm run lint`, `npm test` | помилки у скриптах форм |
| `pac solution pack` | пошкоджений XML після злиття |
| **Solution Checker** | застарілі API, запити без фільтрів, прямий доступ до DOM |

Плагіни націлені на .NET Framework, тож збирайте їх на агенті **Windows**.

```yaml
- task: PowerPlatformChecker@2
  inputs:
    authenticationType: PowerPlatformSPN
    PowerPlatformSPN: contoso-dev
    FilesToAnalyze: '$(Build.ArtifactStagingDirectory)/*.zip'
    RuleSet: '0ad12346-e108-40b8-a956-9a8f95ea18c9'   # solution checker
    ErrorLevel: HighIssueCount
    ErrorThreshold: 0
```

## Плагіни, які можна тестувати

Логіці, що лежить просто в `Execute`, для запуску потрібна вся платформа. Тримайте `Execute` тонким, а логіку винесіть у клас, який отримує `IOrganizationService`: тоді тест передасть підробку (FakeXrmEasy, Moq).

## DLL у рішенні

Збірка всередині розпакованого рішення має бути **тією, яку зібрав конвеєр**, а не тією, що була на ноутбуці розробника. Три способи:

1. **Файл відповідностей**: `pac solution pack --map map.xml` підставляє свіжу DLL.
2. **`pac solution init` + `add-reference`**: `dotnet build` проєкту рішення збирає плагіни й пакує все разом.
3. **`pac plugin push`** завантажує збірку в DEV перед експортом.

**Версія збірки** важлива: якщо змінилися лише build чи revision (1.0.**3.7**), її оновлюють на місці. Якщо major чи minor (**1.1**.0.0), Dataverse вважає її *іншою* збіркою, а старі кроки лишаються на старій.

## Версії

Нумеруйте рішення з конвеєра, щоб кожне середовище показувало, що в ньому працює:

```yaml
name: 1.4.$(Date:yyMM).$(Rev:r)
steps:
  - task: PowerPlatformSetSolutionVersion@2
    inputs:
      authenticationType: PowerPlatformSPN
      PowerPlatformSPN: contoso-dev
      SolutionName: ContosoSales
      SolutionVersionNumber: $(Build.BuildNumber)
```

## Строге ім'я

Збірка плагінів має бути підписана (якщо це не *пакет* плагінів). Ключ `.snk` у типовому проєкті лежить у репозиторії; це не секрет, що щось захищає, а лише ідентифікатор. А от сертифікати для **managed identity** плагінів — секрети, і їм місце у сховищі.
