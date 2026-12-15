Prevention fails sometimes. Detection decides whether you find out in ten minutes or in ten months, and auditing decides whether you can tell what happened.

## Dataverse auditing

Auditing records **changes**: create, update, delete, assign, share, associate, role changes, user access. It works on three levels, and all three must be on:

1. **Environment**: Start auditing (and optionally log user access) in the environment settings.
2. **Table**: auditing enabled on each table you care about.
3. **Column**: auditing enabled on the columns (on by default for most columns once the table is audited).

Each audit record shows who changed what, when, with old and new values. Users see it in the **Audit history** tab; admins see the **Audit summary** for the environment. Set a **retention period** that matches your compliance needs, and remember that audit data takes storage.

What's worth auditing: core business tables (account, contact, opportunity, case, orders), security tables (users, roles, teams, field security), configuration tables your solution uses, and sensitive columns.

Admins can delete audit logs. That's useful for storage and fatal for investigations if the wrong person does it, so treat "audit settings changed" and "audit log deleted" events as security alerts.

## Activity logging and reads

Dataverse audit history doesn't show who **read** a record. For that, turn on **activity logging** (read and retrieve operations, exports to Excel, report runs) and query it in **Microsoft Purview audit**, together with sign-ins and other Microsoft 365 activity. This is how you answer "who exported all contacts last night?".

## Other sources

| Source | Tells you |
| --- | --- |
| **Entra ID sign-in and audit logs** | who signed in from where, MFA results, risky sign-ins, app registration and secret changes |
| **Power Platform admin center** analytics, Managed Environments usage insights | API calls, failures, solution imports, environment operations |
| **Plug-in trace log** | errors and traces of plug-ins (if enabled; keep it off or on "exception" in production) |
| **Application Insights** (Dataverse and Power Pages can export telemetry) | performance, failures, client-side errors |
| **Azure logs** of your integrations | Function invocations, Key Vault access, Service Bus, storage |
| **Power Pages diagnostic logs** | site errors and requests |

## From logs to alerts

Logs nobody reads are just storage. Send them to a **SIEM**, typically **Microsoft Sentinel**, which has solutions for Power Platform and Dynamics 365 with ready-made analytics rules: mass exports or deletions, role assignments to System Administrator, audit disabled, sign-ins from unusual locations, new application users, connector changes in DLP policies. Then:

- define who receives which alert and what they do (a runbook per alert);
- tune rules so that alerts are rare and real: a noisy alert is ignored;
- test the alerting: assign a test role, export a test view, and check the alert arrives.

## What not to log

Logs are read by many people and kept for long. Never log passwords, tokens, client secrets, full card numbers or national ids. Log ids and correlation ids instead of full records, and protect log stores like production data.
