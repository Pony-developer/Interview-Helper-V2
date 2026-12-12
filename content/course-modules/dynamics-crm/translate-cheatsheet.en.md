Dataverse answers the same question in several languages. You'll meet all of them, often in the same week, so keep this phrasebook at hand.

| | FetchXML | OData (Web API) | SQL (read-only TDS) |
| --- | --- | --- | --- |
| table | `<entity name="account">` | `accounts` | `FROM account` |
| columns | `<attribute name="name" />` | `$select=name` | `SELECT name` |
| equals | `operator="eq" value="Kyiv"` | `address1_city eq 'Kyiv'` | `address1_city = 'Kyiv'` |
| a choice | `value="0"` | `statecode eq 0` | `statecode = 0` |
| a lookup | `parentcustomerid` + id | `_parentcustomerid_value eq <id>` | `parentcustomerid = '<id>'` |
| contains | `like` + `%ski%` | `contains(name,'ski')` | `LIKE '%ski%'` |
| one of | `in` + `<value>` | `Microsoft.Dynamics.CRM.In(…)` | `IN (…)` |
| empty | `operator="null"` | `eq null` | `IS NULL` |
| or | `<filter type="or">` | `or` | `OR` |
| sort | `<order attribute="name" />` | `$orderby=name` | `ORDER BY name` |
| limit | `top="3"` | `$top=3` | `TOP 3` |
| parent | `<link-entity>` N:1 | `$expand=parentaccountid(…)` | `JOIN` |
| children | `<link-entity>` 1:N | `$expand=contact_customer_accounts(…)` | `JOIN` |
| has children | link + `distinct` or `exists` | `…/any(…)` | `EXISTS` |
| no children | outer + `null` | `not …/any(…)` | `NOT EXISTS` |
| count, sum | `aggregate="true"` | `$apply=groupby(…)` | `GROUP BY` |
| relative date | `last-x-days` | `Microsoft.Dynamics.CRM.LastXDays(…)` | `DATEADD` |

## Where each one lives

- **FetchXML**: views, charts, reports, plug-ins (`FetchExpression`), and even the Web API (`?fetchXml=`). The most complete language: aggregates, any number of joins.
- **OData**: everything that speaks HTTP: integrations, websites, form scripts (`Xrm.WebApi`).
- **QueryExpression**: C# plug-ins and tools, as objects instead of text.
- **SQL**: only reading, through the TDS endpoint (it must be enabled), for analysts and quick checks. Never write through it.

## The traps of translating

- **Names.** FetchXML uses logical names (`account`), the URL uses entity set names (`accounts`), and lookups change shape between them.
- **Inner by default.** `<link-entity>` is an inner join; `$expand` of a lookup is more like an outer one: a deal without an account still comes back, with `null`.
- **Filters on children.** In OData they go inside the brackets of `$expand` or `any`; in FetchXML, inside the `link-entity`.
- **No HAVING.** Neither FetchXML nor `$apply` filters on an aggregate the way SQL does.

Translate in both directions until you can do it in your head: it's a favourite interview exercise.
