Розгорніть Azure Function із GitHub **без жодного збереженого пароля**. На push у `main`:

1. Токен workflow може читати код і **просити OIDC-токен** (`id-token: write`).
2. Завдання **`infra`**, середовище `production`: checkout, вхід через `azure/login` (`client-id`, `tenant-id`, `subscription-id` з `vars` або `secrets`; **без** `client-secret` і `creds`), далі `az deployment group create` із `main.bicep`.
3. Завдання **`app`**, після `infra`, середовище `production`: checkout, такий самий вхід, `dotnet publish -c Release`, далі розгортання через `Azure/functions-action` у застосунок `contoso-prod-func`.
4. Обидва завдання — на `ubuntu-latest`.
