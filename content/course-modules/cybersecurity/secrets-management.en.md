A **secret** is anything that grants access by itself: client secrets, API keys, passwords, connection strings with keys, SAS tokens, private keys, signing keys of webhooks. Most real breaches of business applications start with a secret found where it shouldn't be.

## Where secrets leak in Dynamics projects

- **Source control**: `local.settings.json`, `.env`, connection strings in tests, a `pac auth` command pasted into a script. Git history keeps them even after you delete the line.
- **Solutions**: values in configuration tables, default values of environment variables, unsecure configuration of plug-in steps. A solution is exported, imported, attached to tickets and shared with vendors.
- **Web resources and PCF controls**: anything in JavaScript reaches every user's browser. A "hidden" API key in a form script is public.
- **Logs**: the plug-in trace log, Application Insights, flow run history (inputs and outputs of actions), exception messages.
- **People**: screenshots in chats, secrets sent by e-mail, shared admin passwords.

## The tools of the platform

**Environment variables of type Secret.** A Dataverse environment variable can reference a secret in **Azure Key Vault** instead of holding a value. The solution carries only the reference (subscription, resource group, vault, secret name), so each environment points to its own vault. Power Automate and connectors read it at run time, and plug-ins can retrieve it with the `RetrieveEnvironmentVariableSecretValue` message. Setting it up requires registering the `Microsoft.PowerPlatform` resource provider in the subscription and granting the Dataverse service principal permission to read secrets in the vault.

**Secure configuration of a plug-in step.** A plug-in's constructor can receive two strings. The **unsecure** configuration is exported with the solution and readable by anyone who can read step registrations. The **secure** configuration isn't exported with the solution and is readable only by system administrators. It's an acceptable place for a secret when Key Vault isn't available, but it must be set by hand in every environment.

**Managed identity.** Code in Azure (Functions, Logic Apps, App Service) and Dataverse plug-ins configured with a managed identity get tokens without any secret existing at all. Prefer this over every other option.

**Azure Key Vault** for everything your integrations need: access with managed identity, Key Vault references in Function app settings (`@Microsoft.KeyVault(SecretUri=…)`), RBAC per secret consumer, soft delete and purge protection on, access logs on.

**Pipeline secrets**: Azure DevOps secret variables and variable groups linked to Key Vault, GitHub Actions secrets and environments; better still, workload identity federation so the pipeline has no stored secret at all.

## Hygiene rules

1. **No secret in code, solutions or web resources.** Configuration says *where* the secret is, never *what* it is.
2. **Least privilege for each secret**: one app registration per integration, so revoking one doesn't break all.
3. **Short lifetimes and rotation.** Client secrets with months of validity, not "never expires"; rotate on a schedule and when people leave.
4. **Scanning.** Turn on secret scanning and push protection in GitHub or Azure DevOps (GitHub Advanced Security), and add a scanner to the pipeline.
5. **Nothing secret in logs.** Mask tokens and connection strings; mark sensitive inputs and outputs as "secure" in Power Automate actions so run history doesn't keep them.

## When a secret leaks

Treat it as compromised from the moment it was exposed, even if it was "only a few minutes":

1. **Revoke and rotate**: create a new secret, deploy it, delete the old one in Entra ID or regenerate the key.
2. **Investigate**: Entra sign-in logs for the service principal, the Dataverse audit log for what the application user did, Key Vault and storage access logs.
3. **Clean up**: remove it from history (the repository may need rewriting), and from tickets and chats.
4. **Learn**: how did it get there, and which control would have stopped it?
