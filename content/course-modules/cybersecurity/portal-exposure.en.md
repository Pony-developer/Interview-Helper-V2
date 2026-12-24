Write `exposure(site)`: it reads the configuration of a Power Pages site and returns an array of lines that say what a visitor **without a login** can read.

`site` has:

- `anonymousAccess`: `false` when an administrator has switched off anonymous access to Dataverse;
- `publicTables`: tables that are public on purpose;
- `settings`: site settings, all values are strings;
- `permissions`: table permissions `{ table, scope, privileges, roles }`.

Rules:

1. If `anonymousAccess` is `false`, return the single line `anonymous access to Dataverse is off: nothing to read`.
2. A table counts as readable when a permission has the scope `Global`, the privilege `read` and the role `Anonymous Users`. (An anonymous visitor has no contact, so the scopes `Contact`, `Account` and `Self` give nothing.)
3. One line per readable table, sorted by name. Check in this order:
   - the table is in `publicTables`: `<table>: public on purpose`;
   - `Webapi/<table>/enabled` isn't `true` in any letter case: `<table>: readable on pages only`;
   - `Webapi/<table>/fields` is empty or contains `*`: `<table>: readable on pages, /_api needs a list of columns`;
   - otherwise: `<table>: open through /_api (<column>, <column>)`.
4. The last line is `Fix <n> table permission(s)`, where `n` is the number of readable tables that aren't public on purpose, or `OK` when there are none.

A table with several permissions still gets one line. `lead` has its Web API switched on but only **create** for visitors: it isn't readable.

## Expected output

```text
== Partner portal
account: readable on pages only
contact: open through /_api (firstname, emailaddress1)
incident: readable on pages, /_api needs a list of columns
knowledgearticle: public on purpose
Fix 3 table permission(s)
== Partner portal, switch off
anonymous access to Dataverse is off: nothing to read
== Help center
knowledgearticle: public on purpose
OK
```
