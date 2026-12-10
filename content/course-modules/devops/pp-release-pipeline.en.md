Now the **release** pipeline. A merge to `main` must bring the solution `ContosoSales` to UAT and then to production.

1. Triggered by `main`; agents `windows-latest`.
2. Stage **`Build`**: install the tools, pack the folder `$(Build.SourcesDirectory)/solutions/ContosoSales` as **`Managed`** with `PowerPlatformPackSolution@2`, check it with `PowerPlatformChecker@2`, and publish the artifact `drop`.
3. Stage **`UAT`** depends on `Build`: a **`deployment`** job in the environment `uat`. It imports the solution with `PowerPlatformImportSolution@2` through the connection `contoso-uat` and the settings file `uat.json`.
4. Stage **`Production`** depends on `UAT`: the same with the environment `production`, the connection `contoso-prod` and `prod.json`. (A person's approval is configured on the environment.)
5. Both imports use `UseDeploymentSettingsFile: true` and `StageAndUpgrade: true`.
6. Pack only **once**: both environments must get the same file.
