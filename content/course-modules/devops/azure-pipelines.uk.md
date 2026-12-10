**Azure DevOps** — платформа Microsoft: Boards (завдання), Repos (Git), Pipelines (CI/CD), Artifacts (пакети). Звичний вибір компаній, що працюють із .NET і Dynamics 365.

```yaml
trigger:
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
          - task: UseDotNet@2
            inputs: { version: 8.x }
          - script: dotnet build -c $(buildConfiguration)
          - script: dotnet test -c $(buildConfiguration) --no-build
          - publish: $(Build.SourcesDirectory)/out
            artifact: drop

  - stage: Production
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: Deploy
        environment: production
        strategy:
          runOnce:
            deploy:
              steps:
                - download: current
                  artifact: drop
                - script: ./deploy.sh
```

## Ієрархія

```text
pipeline → stages → jobs → steps (task або script)
```

- **Stages** ідуть одна за одною, якщо `dependsOn` не каже іншого.
- **`deployment`** — особливе завдання: воно веде історію **environment**, де налаштовують схвалення й перевірки.
- **Service connection**: безпечний доступ до Azure, Docker Hub чи Kubernetes. Краще з *workload identity federation* (OIDC, без пароля).
- **Variable group**: спільні змінні; її можна під'єднати до **Azure Key Vault**.
- **Agent pool**: машини Microsoft або власні (*self-hosted*).

## Три синтаксиси змінних

| Запис | Коли обчислюється |
| --- | --- |
| `$(name)` | перед кожним завданням |
| `${{ variables.name }}` | під час компіляції YAML |
| `$[variables.name]` | під час виконання, в умовах |

## Шаблони

Кроки, що повторюються, виносять в окремий файл із параметрами:

```yaml
steps:
  - template: templates/build.yml
    parameters:
      configuration: Release
```

## Для розробників Dynamics 365

Розширення **Power Platform Build Tools** дає завдання, щоб експортувати рішення з DEV, розпакувати його в Git, запакувати як *managed* та імпортувати в TEST і PROD. Це стандартний ALM-конвеєр Power Platform.
