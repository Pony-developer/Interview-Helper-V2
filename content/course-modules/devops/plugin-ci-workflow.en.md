The team keeps plug-ins and form scripts in GitHub. Write a workflow that checks every **pull request to `main`**:

1. The token may only read the code.
2. Job **`plugins`** on **`windows-latest`** (the code targets .NET Framework): `dotnet build` with `-c Release`, then `dotnet test` with a coverage or results logger of your choice.
3. Job **`scripts`** on `ubuntu-latest`: `npm ci`, `npm run lint`, `npm test`, all in the folder `src/webresources` (use `working-directory`, in `defaults` or in the steps).
4. Job **`pack`** runs **after both**, on `ubuntu-latest`: it installs the tools with `microsoft/powerplatform-actions/actions-install@v1` and packs the folder `solutions/ContosoSales` as **`Managed`** with `microsoft/powerplatform-actions/pack-solution@v1` (inputs `solution-file`, `solution-folder`, `solution-type`).
5. Every job checks out the code.
