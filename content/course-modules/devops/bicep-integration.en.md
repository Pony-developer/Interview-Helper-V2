Describe the Azure part of a Dynamics integration in `main.bicep`:

1. The parameter **`environment`** (`string`) accepts only `dev`, `uat` and `prod` (`@allowed`).
2. The parameter `location` takes the location of the resource group by default.
3. The storage account **`storage`**: the type `Microsoft.Storage/storageAccounts@…`, `minimumTlsVersion: 'TLS1_2'`, public access to blobs is off.
4. The vault **`vault`** (`Microsoft.KeyVault/vaults@…`): its name contains `${environment}`; access through RBAC (`enableRbacAuthorization: true`) and **purge protection** are on.
5. The queue namespace **`bus`** (`Microsoft.ServiceBus/namespaces@…`): the SKU name is `Premium` in `prod` and `Standard` elsewhere (a `? :` expression).
6. The queue **`orders`** (`Microsoft.ServiceBus/namespaces/queues@…`) has `parent: bus` and `maxDeliveryCount: 5`.
7. The output `vaultUri` returns the vault's address.
