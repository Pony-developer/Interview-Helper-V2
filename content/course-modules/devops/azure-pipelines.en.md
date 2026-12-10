**Azure DevOps** is Microsoft's platform: Boards (tasks), Repos (Git), Pipelines (CI/CD), Artifacts (packages). It is the usual choice in companies working with .NET and Dynamics 365.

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

## Hierarchy

```text
pipeline → stages → jobs → steps (task or script)
```

- **Stages** go one after another, unless `dependsOn` says otherwise.
- **`deployment`** is a special job: it keeps the history of an **environment**, where approvals and checks are configured.
- **Service connection**: safe access to Azure, Docker Hub or Kubernetes. Prefer *workload identity federation* (OIDC, no password).
- **Variable group**: shared variables; can be linked to **Azure Key Vault**.
- **Agent pool**: machines from Microsoft or your own (*self-hosted*).

## Three syntaxes for variables

| Written as | Computed |
| --- | --- |
| `$(name)` | before each task |
| `${{ variables.name }}` | when the YAML is compiled |
| `$[variables.name]` | at run time, in conditions |

## Templates

Repeated steps go to a separate file with parameters:

```yaml
steps:
  - template: templates/build.yml
    parameters:
      configuration: Release
```

## For Dynamics 365 developers

The **Power Platform Build Tools** extension provides tasks to export a solution from DEV, unpack it into Git, pack it as *managed* and import it into TEST and PROD. It's the standard ALM pipeline of Power Platform.
