"How does my function sign in to Dataverse?" The right answer contains no password.

## Three kinds of identity in Entra ID

| | Who | Signs in with |
| --- | --- | --- |
| **User** | a person | a password + MFA |
| **Application** (service principal) | a program outside Azure | a secret, a certificate or OIDC federation |
| **Managed identity** | a resource inside Azure | nothing! Azure handles it itself |

## Managed identity

Azure gives the resource an identity and renews its keys on its own. There's nothing to store, leak or rotate.

```text
 Function ──"give me a token"──► Azure (only from inside this machine)
          ◄──── token for 1 hour+ ────
          ──── request + token ───► Key Vault / SQL / Storage / Dataverse
```

| | System-assigned | User-assigned |
| --- | --- | --- |
| Lives | together with the resource | by itself |
| Shared by several resources | no | yes |

The code doesn't know where it's running: `DefaultAzureCredential` uses the managed identity in Azure and your own login on a laptop.

```csharp
var client = new SecretClient(
    new Uri("https://contoso-prod.vault.azure.net"), new DefaultAzureCredential());
KeyVaultSecret secret = await client.GetSecretAsync("erp-api-key");
```

## Giving rights: RBAC

```bash
az role assignment create \
  --assignee <identity-id> \
  --role "Key Vault Secrets User" \
  --scope /subscriptions/…/vaults/contoso-prod
```

An assignment = **who** + **role** + **where**. Take the narrowest role and the narrowest scope: `Key Vault Secrets User` on one vault, not `Contributor` on the subscription. For Dataverse, add the identity as an **application user** and give it a security role.

## Key Vault

Holds secrets, keys and certificates. Useful to know:

- **Soft delete** and **purge protection** save you from deletion by mistake or malice.
- A function reads a secret without any code, with a reference in its settings: `@Microsoft.KeyVault(SecretUri=https://contoso-prod.vault.azure.net/secrets/erp-api-key)`.
- An **environment variable of type Secret** in Power Platform points to Key Vault too.
- Set an expiry date and an alert 30 days before it.

## A popular trap

A **client secret** of an app registration lives up to two years. Two years after the launch, at night, the integration stops, and nobody remembers why: `AADSTS7000222: The provided client secret keys are expired`. Solutions, from best to worst: managed identity → federation (OIDC) → a certificate → a secret with a calendar reminder.

## In an interview

*"How would you connect an Azure Function to Dataverse?"* A managed identity, added to Dataverse as an application user with a minimal role; a token for the environment's URL; no secrets. If it must run outside Azure: federation or a certificate from Key Vault.
