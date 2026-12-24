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

Dataverse audit history doesn't show who **read** a record. For that, turn on **activity logging** (read and retrieve operations, exports to Excel, report runs) and query it in **Microsoft Purview audit**, together with sign-ins and other Microsoft 365 activity. This is how you answer "who exported all contacts last night?". These logs go to Purview for **production environments only**, so test your alerts there and not in a sandbox.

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

Logs nobody reads are just storage. Send them to a **SIEM**, typically **Microsoft Sentinel** (it is moving from the Azure portal to the Microsoft Defender portal, which becomes the only place for it after 31 March 2027). Its solution for Microsoft Business Apps covers Power Platform and Dynamics 365 and has ready-made analytics rules. Between them and rules of your own, cover: mass exports or deletions, role assignments to System Administrator, audit disabled, sign-ins from unusual locations, new application users, connector changes in DLP policies. Then:

- define who receives which alert and what they do (a runbook per alert);
- tune rules so that alerts are rare and real: a noisy alert is ignored;
- test the alerting: assign a test role, export a test view, and check the alert arrives.

## Two blind spots

- **Portal reads.** Anonymous visitors aren't Dataverse users, so mass reading through a site shows up in the *site's* logs. Watch for many requests to `/_api/` and `/_odata/`, paging through a whole table, and calls without a sign-in.
- **AI agents.** Record which agent acted, for which user, with which tool and arguments. Without that, a wrong update by an agent looks like a decision of the person whose rights it used.

## What not to log

Logs are read by many people and kept for long. Never log passwords, tokens, client secrets, full card numbers or national ids. Log ids and correlation ids instead of full records, and protect log stores like production data.
