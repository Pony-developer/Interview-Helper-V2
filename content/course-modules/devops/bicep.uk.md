**Bicep** — власна мова Azure для інфраструктури як коду. Компілюється в ARM JSON і не потребує файлу стану: станом є сам Azure.

```bicep
targetScope = 'resourceGroup'

@description('dev, uat or prod')
@allowed(['dev', 'uat', 'prod'])
param environment string

param location string = resourceGroup().location

var name = 'contoso-${environment}'

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'contoso${environment}files'
  location: location
  sku: { name: environment == 'prod' ? 'Standard_ZRS' : 'Standard_LRS' }
  kind: 'StorageV2'
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
  }
}

resource vault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: '${name}-kv'
  location: location
  properties: {
    tenantId: subscription().tenantId
    sku: { family: 'A', name: 'standard' }
    enableRbacAuthorization: true
    enablePurgeProtection: true
  }
}

output vaultUri string = vault.properties.vaultUri
```

## Команди

```bash
az bicep build -f main.bicep                     # перевірити синтаксис
az deployment group what-if -g contoso-dev -f main.bicep -p environment=dev
az deployment group create  -g contoso-dev -f main.bicep -p environment=dev
```

**`what-if`** — відповідник `terraform plan`. Публікуйте його результат у pull request.

## Блоки

| | Приклад |
| --- | --- |
| Параметр | `param sku string = 'B1'` |
| Секретний параметр | `@secure() param password string` |
| Умова | `resource x '…' = if (environment == 'prod') { … }` |
| Цикл | `[for name in names: { … }]` |
| Наявний ресурс | `resource kv '…' existing = { name: 'contoso-kv' }` |
| Модуль | `module db 'modules/db.bicep' = { params: { … } }` |

Посилання на `vault.properties.vaultUri` саме створює залежність; `dependsOn` потрібен рідко.

## Bicep чи Terraform?

| | Bicep | Terraform |
| --- | --- | --- |
| Хмари | лише Azure | будь-які |
| Стан | немає чого доглядати | файл, який треба зберігати й блокувати |
| Нові можливості Azure | першого ж дня | згодом |
| Видаляє те, чого вже немає в коді | лише з deployment stacks або режимом `Complete` | так |

Компанії, що працює лише в Azure, Bicep зазвичай простіший. Якщо хмар кілька або команда вже знає Terraform — обирайте Terraform.

Обережно з **`--mode Complete`**: він видаляє в групі ресурсів усе, чого немає у файлі.
