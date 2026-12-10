Напишіть `azure-pipelines.yml` для застосунку на .NET:

1. Запускається від змін у `main`; працює на образі Microsoft `ubuntu-latest`.
2. Змінна `buildConfiguration` зі значенням `Release`.
3. Стадія **`Build`**: `dotnet build` і `dotnet test`, обидва з конфігурацією `$(buildConfiguration)`, далі публікація артефакту `drop`.
4. Стадія **`Deploy`**: залежить від `Build` і виконується **лише для гілки `main`** (`condition` із `Build.SourceBranch` та `refs/heads/main`).
5. У `Deploy` є завдання **`deployment`** (не звичайний `job`) у середовищі `production`, стратегія `runOnce`, яке завантажує артефакт `drop` і виконує `./deploy.sh`.
