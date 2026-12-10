**Bicep** is Azure's own language for infrastructure as code. It compiles to ARM JSON, and needs no state file: Azure itself is the state.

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

## Commands

```bash
az bicep build -f main.bicep                     # check the syntax
az deployment group what-if -g contoso-dev -f main.bicep -p environment=dev
az deployment group create  -g contoso-dev -f main.bicep -p environment=dev
```

**`what-if`** is the equivalent of `terraform plan`. Publish its result in the pull request.

## Building blocks

| | Example |
| --- | --- |
| Parameter | `param sku string = 'B1'` |
| Secret parameter | `@secure() param password string` |
| Condition | `resource x '…' = if (environment == 'prod') { … }` |
| Loop | `[for name in names: { … }]` |
| Existing resource | `resource kv '…' existing = { name: 'contoso-kv' }` |
| Module | `module db 'modules/db.bicep' = { params: { … } }` |

Referring to `vault.properties.vaultUri` creates a dependency by itself; `dependsOn` is rarely needed.

## Bicep or Terraform?

| | Bicep | Terraform |
| --- | --- | --- |
| Clouds | Azure only | any |
| State | none to look after | a file to store and lock |
| New Azure features | on day one | later |
| Deletes what's gone from code | only with deployment stacks or `Complete` mode | yes |

A company that's only in Azure usually finds Bicep simpler. If there are several clouds, or a team that already knows Terraform, choose Terraform.

Careful with **`--mode Complete`**: it deletes everything in the resource group that isn't in the file.
