A solution holds more than tables and forms. Plug-ins, PCF controls and TypeScript web resources are ordinary code, and ordinary CI rules apply to them.

## A repository that can be built

```text
 src/
   Contoso.Plugins/            plug-in code (.NET Framework 4.6.2)
   Contoso.Plugins.Tests/      unit tests
   webresources/               TypeScript → JavaScript
   pcf/                        PCF controls
 solutions/ContosoSales/       unpacked solution
 settings/                     uat.json, prod.json
 azure-pipelines.yml
```

## What to check on a pull request

| Check | Finds |
| --- | --- |
| `dotnet build -warnaserror` | code that doesn't compile, suspicious code |
| `dotnet test` | broken business logic |
| `npm run lint`, `npm test` | errors in form scripts |
| `pac solution pack` | broken XML after a merge |
| **Solution Checker** | deprecated API, queries without filters, direct DOM access |

Plug-ins target .NET Framework, so build them on a **Windows** agent.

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

## Plug-ins that can be tested

Logic that sits directly in `Execute` needs the whole platform to run. Keep `Execute` thin and move the logic into a class that receives `IOrganizationService`: then a test passes a fake (FakeXrmEasy, Moq).

## The DLL in the solution

The assembly inside the unpacked solution must be **the one the pipeline built**, not the one that was on a developer's laptop. Three ways:

1. **Mapping file**: `pac solution pack --map map.xml` replaces the DLL with the fresh one.
2. **`pac solution init` + `add-reference`**: `dotnet build` of the solution project builds the plug-ins and packs everything.
3. **`pac plugin push`** uploads the assembly to DEV before the export.

A changed **assembly version** matters: if only the build or revision changes (1.0.**3.7**), it's updated in place. If major or minor changes (**1.1**.0.0), Dataverse treats it as a *different* assembly, and the old steps stay on the old one.

## Versions

Number the solution from the pipeline, so that every environment says what it's running:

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

## Strong naming

A plug-in assembly must be signed (unless it's a plug-in *package*). The `.snk` key lies in the repository of a typical project; it isn't a secret that protects anything, only an identifier. But certificates used for **managed identity** of plug-ins are secrets and belong in a vault.
