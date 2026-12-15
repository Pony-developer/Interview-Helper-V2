## How a user gets into Dataverse

1. The user signs in to **Microsoft Entra ID**. Entra ID enforces the tenant's policies: MFA, **Conditional Access** (require a compliant device, block risky sign-ins, allow only some countries), session lifetime.
2. The user needs a **licence** and must be allowed into the **environment**: if the environment has a **security group** assigned, only its members are synchronised as users.
3. Inside Dataverse, the user's **security roles**, business unit, teams and sharing decide what they can do.

Disabling a user in Entra ID stops new sign-ins everywhere at once; that is the first move when someone leaves or an account is compromised.

## Application users: integrations done right

An integration (Azure Function, Logic App, data migration tool, ERP connector) shouldn't sign in as a person. Use a **server-to-server (S2S)** identity:

1. Register an **app** in Entra ID (or use a managed identity).
2. In the Power Platform admin center, create an **application user** in the environment for that app's client id, in the right business unit.
3. Give it a **custom security role** with only the privileges it needs.

Application users don't need a licence, can't sign in interactively, and their actions are audited under their own name, so you can tell "Anna changed it" from "the ERP sync changed it".

Don't give integrations System Administrator "to make it work": a leaked credential then means full control of the environment, including deleting it.

## Credentials of an application, from best to worst

| Credential | Notes |
| --- | --- |
| **Managed identity** | for code running in Azure: no secret exists at all; Azure rotates it. Dataverse supports it for plug-ins and in Azure-hosted clients |
| **Workload identity federation** | for GitHub Actions, Azure DevOps or other clouds: trust a token from that system instead of storing a secret |
| **Certificate** | private key stays in Key Vault or the machine store; still needs rotation |
| **Client secret** | a long password; easy to leak into Git, logs or screenshots. Short expiry, store in Key Vault, rotate |
| **Username + password** | legacy. The old `AuthType=Office365` connection strings are deprecated; they also bypass MFA |

Connection strings for the SDK (`ServiceClient`) look like:

```text
AuthType=ClientSecret;Url=https://contoso.crm4.dynamics.com;ClientId=…;ClientSecret=…
AuthType=Certificate;Url=…;ClientId=…;Thumbprint=…
```

The secret value never belongs in source control, a solution, a Dataverse table or a web resource.

## Delegated calls from the browser

Code in a model-driven form (`Xrm.WebApi`, `fetch("/api/data/v9.2/...")`) already runs with the signed-in user's session; it needs no token handling and no extra permissions. A separate SPA or portal that calls Dataverse uses MSAL with authorization code + PKCE and requests the scope `https://contoso.crm4.dynamics.com/user_impersonation` (or `/.default`); every call then runs with the user's own security roles.

## Admin accounts

- Separate admin accounts from daily accounts; no mailbox, no browsing on the admin account.
- Use **Privileged Identity Management (PIM)** for just-in-time elevation to Power Platform administrator or Dynamics 365 administrator roles, with approval and time limits.
- Require phishing-resistant MFA (FIDO2 keys, Windows Hello, certificate-based) for admins.
- Keep two emergency ("break-glass") accounts excluded from Conditional Access, with very long passwords stored offline and alerts on every sign-in.

## Guests and external users

Entra B2B guests can be users in an environment like employees; review them regularly and remove those who no longer need access. Customers and partners who should only see a portal belong in **Power Pages** with its own identity providers, not in the internal environment.
