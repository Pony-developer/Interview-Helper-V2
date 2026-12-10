Опишіть у `main.bicep` частину інтеграції Dynamics, що живе в Azure:

1. Параметр **`environment`** (`string`) приймає лише `dev`, `uat` і `prod` (`@allowed`).
2. Параметр `location` типово бере розташування групи ресурсів.
3. Сховище **`storage`**: тип `Microsoft.Storage/storageAccounts@…`, `minimumTlsVersion: 'TLS1_2'`, публічний доступ до blob вимкнено.
4. Сховище секретів **`vault`** (`Microsoft.KeyVault/vaults@…`): назва містить `${environment}`; увімкнено доступ через RBAC (`enableRbacAuthorization: true`) і **purge protection**.
5. Простір черг **`bus`** (`Microsoft.ServiceBus/namespaces@…`): назва SKU — `Premium` у `prod` і `Standard` в інших (вираз `? :`).
6. Черга **`orders`** (`Microsoft.ServiceBus/namespaces/queues@…`) має `parent: bus` і `maxDeliveryCount: 5`.
7. Output `vaultUri` повертає адресу сховища секретів.
