Write the **export** pipeline in Azure DevOps for the solution `ContosoSales`:

1. It starts only by hand (`trigger: none`) on `windows-latest`.
2. The checkout keeps the credentials (`persistCredentials: true`), so that a later step can push.
3. The first Power Platform task installs the tools: `PowerPlatformToolInstaller@2`.
4. Export **twice** with `PowerPlatformExportSolution@2` from the service connection `contoso-dev` (`authenticationType: PowerPlatformSPN`): the **unmanaged** solution to `$(Build.ArtifactStagingDirectory)/ContosoSales.zip` and the **managed** one to `…/ContosoSales_managed.zip`.
5. Unpack both with `PowerPlatformUnpackSolution@2` (`SolutionType: Both`) to `$(Build.SourcesDirectory)/solutions/ContosoSales`.
6. The last step is a script that commits and pushes to a **new branch**, not to `main`: the branch name contains `$(Build.BuildId)`.
