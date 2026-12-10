Команда тримає плагіни та скрипти форм у GitHub. Напишіть workflow, який перевіряє кожен **pull request у `main`**:

1. Токен може лише читати код.
2. Завдання **`plugins`** на **`windows-latest`** (код націлено на .NET Framework): `dotnet build` із `-c Release`, далі `dotnet test` (логер результатів на ваш вибір).
3. Завдання **`scripts`** на `ubuntu-latest`: `npm ci`, `npm run lint`, `npm test`, усе в теці `src/webresources` (через `working-directory`, у `defaults` або в кроках).
4. Завдання **`pack`** виконується **після обох**, на `ubuntu-latest`: встановлює інструменти через `microsoft/powerplatform-actions/actions-install@v1` і пакує теку `solutions/ContosoSales` як **`Managed`** через `microsoft/powerplatform-actions/pack-solution@v1` (входи `solution-file`, `solution-folder`, `solution-type`).
5. Кожне завдання отримує код (checkout).
