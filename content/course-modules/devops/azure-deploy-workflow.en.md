Deploy an Azure Function from GitHub **without any stored password**. On a push to `main`:

1. The workflow's token may read the code and **request an OIDC token** (`id-token: write`).
2. Job **`infra`**, environment `production`: checkout, sign in with `azure/login` (`client-id`, `tenant-id`, `subscription-id` from `vars` or `secrets`; **no** `client-secret` and no `creds`), then `az deployment group create` with `main.bicep`.
3. Job **`app`**, after `infra`, environment `production`: checkout, sign in the same way, `dotnet publish -c Release`, then deploy with `Azure/functions-action` to the app `contoso-prod-func`.
4. Both jobs run on `ubuntu-latest`.
