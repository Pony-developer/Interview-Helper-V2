The same managed solution goes to UAT and production, but they need different addresses and connections. Two kinds of components carry the difference.

| | Environment variable | Connection reference |
| --- | --- | --- |
| Holds | a value: URL, flag, secret | a link to a connection (Dataverse, SharePoint, Outlook) |
| Used by | flows, plug-ins, scripts, canvas apps | flows, canvas apps |
| Solution contains | the definition and a default value | only the reference, without the connection |

## The deployment settings file

```bash
pac solution create-settings --solution-zip ContosoSales_managed.zip --settings-file settings/uat.json
```

```json
{
  "EnvironmentVariables": [
    { "SchemaName": "con_ErpApiUrl", "Value": "https://erp-uat.contoso.com/api" }
  ],
  "ConnectionReferences": [
    {
      "LogicalName": "con_sharedcommondataservice_1a2b3",
      "ConnectionId": "5f0c2a6e8d3b4c1f9a7e6d5c4b3a2f10",
      "ConnectorId": "/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps"
    }
  ]
}
```

One file per environment, kept in Git. There are no secrets in it: a secret variable holds only a **reference to Azure Key Vault**.

The connection itself is created once by hand in each environment (or by an administrator), shared with the application user, and its ID is put into the file.

## Never ship the current value

A classic accident: a developer sets the *current value* of a variable in DEV, adds it to the solution, and production starts sending invoices to the test ERP. **Remove the current value from the solution** before export ("Remove from this solution"). Leave only the definition.

## What solutions don't carry

Some things need a separate step after the import:

- **Data**: reference tables, configuration (Configuration Migration Tool, `pac data import`).
- **Flows switched off**: flows may be off after an import if a connection is missing. Check their state.
- **Users, teams, role assignments.**
- **Organization settings**, such as auditing, plug-in trace log, time zones.

## Check after deployment

A pipeline that ends with "import successful" hasn't finished. A smoke test asks:

```powershell
# is the expected version installed?
pac solution list
```

1. Is the solution's version the expected one?
2. Are the flows turned on?
3. Does one key business action work (create a test opportunity through the Web API and delete it)?

Run it automatically, with the same application user.
