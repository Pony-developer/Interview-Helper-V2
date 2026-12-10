The Dynamics CRM course explains *what* solutions and ALM are. Here you build the delivery yourself, with Azure DevOps and the **Power Platform Build Tools** extension.

## Two pipelines, not one

```text
 1. EXPORT   DEV environment ──► unmanaged + managed zip ──► unpack ──► pull request in Git
 2. RELEASE  Git ──► pack managed ──► checker ──► UAT ──► approval ──► PROD
```

The first is started by a developer ("save my work"), the second by a merge to `main`. Git stands between them, so production receives only what was reviewed.

## Signing in: an application user

Pipelines must not use a person's account: passwords expire, MFA blocks them, people leave. Instead:

1. Register an application in **Entra ID**.
2. Add it as an **application user** in each environment with the security role it needs.
3. Create a **service connection** of type *Power Platform* in Azure DevOps, one per environment. Prefer *workload identity federation*, which has no secret to expire.

## Pipeline 1: export

```yaml
trigger: none                     # by hand

pool:
  vmImage: windows-latest

steps:
  - checkout: self
    persistCredentials: true      # allows git push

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

`SolutionType: Both` needs both zips side by side, the second with the suffix `_managed`.

Then a script step commits to a branch and pushes; the developer opens a pull request.

## Pipeline 2: release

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

- **`StageAndUpgrade`** removes components that no longer exist in the solution. A plain update leaves them behind.
- **`AsyncOperation`** stops big imports from timing out.

Pack **once** in the Build stage and publish it as an artifact: UAT and PROD must get the same zip.

## Other tools

- **GitHub Actions**: the same steps named `microsoft/powerplatform-actions/export-solution@v1` and so on.
- **pac CLI** in an ordinary script works in any CI.
- **Power Platform Pipelines**: a button inside the maker portal, for teams without DevOps engineers.
