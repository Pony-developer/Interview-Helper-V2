Prepare the deployment settings of the **production** environment, `settings/prod.json`:

1. The environment variable `con_ErpApiUrl` has the value `https://erp.contoso.com/api`.
2. The environment variable `con_SendInvoices` is switched on: the value is the **text** `yes` (all values in this file are strings).
3. The secret `con_ErpApiKey` must not be a real key. Its value is a reference to Key Vault: `/subscriptions/…/providers/Microsoft.KeyVault/vaults/contoso-prod/secrets/erp-api-key` (you may leave the dots or invent the missing part).
4. The connection reference `con_dataverse` uses the connection `8c1e9f72b4d04c6e8a53d7f1e2b60a94` and the connector `/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps`.

The editor starts from the UAT file. Nothing of UAT may remain.
