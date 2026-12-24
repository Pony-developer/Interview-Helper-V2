The Dynamics CRM course taught how the security model works: business units, roles, privilege depth, teams, sharing, column and hierarchy security. This lecture is about using it **securely**: what goes wrong in real environments and how to design so that it doesn't.

## Roles: build, don't inherit

- **Don't edit the out-of-the-box roles** (Salesperson, Sales Manager…). Updates may change them, and everyone who has them gets your change. Copy them, or better, build small custom roles.
- **Compose small roles** ("Account Reader BU", "Case Agent", "Export to Excel") rather than one giant role per job title. A user gets the union of their roles, so you can add exactly what's needed.
- Watch the **dangerous privileges**: Delete at Organization level, Assign and Share at high depth, Bulk Delete, Export to Excel, Go Mobile, Publish Customizations, any privilege on `systemuser`, `role` and `team` tables, and "Act on Behalf of Another User" (lets code impersonate others).
- **System Administrator and System Customizer** are for administrators and makers in development, not for daily users, not for integrations, and not "temporarily" for someone who reported a permission error.

## Application users

One application user per integration, each with its own role that lists exactly the tables and privileges it uses. This limits the damage of a leaked credential and makes audit logs readable. Check that the role doesn't grant more depth than needed: a sync that only updates accounts it created can use User depth.

## Teams the safe way

- **Microsoft Entra group teams** (security group or Microsoft 365 group) take their membership from Entra ID. When HR removes someone from the group, Dataverse access goes too. Prefer them to manually managed owner teams for access.
- **Access teams** give record-level access for collaboration (the deal team of one opportunity) without sharing to individuals.
- Too much **sharing** (thousands of share records) is both a performance problem and a security blind spot: nobody can tell who sees what. If people share a lot, the role design is probably wrong.

## Business units

Use business units for **data separation** (countries, subsidiaries, brands), not to mirror the org chart. With **modernised business units**, a user's roles can be assigned in other business units than their own, and records can be owned by a business unit different from the owner's; this avoids the old pattern of moving users and their data around. Remember that Organization depth ignores business units entirely.

## Column security and hierarchy security

- Protect truly sensitive columns (salary, national id, health data, bank details) with **column security profiles**, and grant Read / Update / Create separately. System administrators can always see secured columns: keep that group small. Support staff often need only the last digits; the lecture on modern data protection shows **masking rules** for that.
- **Hierarchy security** (manager or position hierarchy) gives managers access to their reports' records: Read, Write, Append and Append To for direct reports, read-only further down the chain. Limit the depth, and remember that a manager can *change* the records of direct reports, not just see them.

## What the platform does for you, and what it doesn't

Dataverse enforces roles on every call: forms, views, the Web API, the SDK, Power Automate (as the flow's connection user), Excel and reports. It **doesn't** protect against your own code running with higher rights: a plug-in using the SYSTEM user, a flow running under an admin connection, an Azure Function with a powerful application user returning data to anyone who calls it. Those are your responsibility (module 10).

## Review regularly

Every quarter, export users, roles and teams and check: system administrators (who and why), application users and their roles, disabled-but-still-assigned accounts, users inactive for months, roles with organization-wide delete on core tables, and people without MFA in Entra ID. **Access reviews** in Entra ID Governance can automate the "does this person still need it?" question for groups behind group teams.
