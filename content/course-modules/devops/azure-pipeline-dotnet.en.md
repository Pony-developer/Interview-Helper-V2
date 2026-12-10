Write `azure-pipelines.yml` for a .NET application:

1. Triggered by changes in `main`; runs on the Microsoft image `ubuntu-latest`.
2. A variable `buildConfiguration` with the value `Release`.
3. Stage **`Build`**: `dotnet build` and `dotnet test`, both with the configuration `$(buildConfiguration)`, then publish a pipeline artifact `drop`.
4. Stage **`Deploy`**: depends on `Build` and runs **only for the branch `main`** (a `condition` with `Build.SourceBranch` and `refs/heads/main`).
5. In `Deploy` there is a **`deployment`** job (not an ordinary `job`) in the environment `production`, strategy `runOnce`, which downloads the artifact `drop` and runs `./deploy.sh`.
