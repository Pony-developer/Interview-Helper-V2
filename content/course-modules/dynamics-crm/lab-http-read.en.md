The Web API is how everything outside Dynamics talks to it: websites, integrations, flows, and your own form scripts. In the emulator you send requests right from the console or the editor.

## A request

```
GET accounts?$select=name,revenue&$filter=statecode eq 0&$orderby=revenue desc&$top=3
```

The beginning, `https://<org>.crm4.dynamics.com/api/data/v9.2/`, may be left out here. You also don't need a token: in the real world every request carries `Authorization: Bearer …`.

| Part | Does |
| --- | --- |
| `accounts` | the **entity set name**: plural (`opportunities`, `incidents`) |
| `$select` | which columns: always write it |
| `$filter` | which rows |
| `$orderby` | in which order (`asc`, `desc`) |
| `$top` | how many |
| `$expand` | related records |
| `$count=true` | adds the total number |
| `$apply` | groups and sums |

## Filters

```
$filter=contains(name,'ski') and revenue gt 100000
$filter=_parentcustomerid_value eq acc00000-0000-4000-8000-000000000001
$filter=primarycontactid/fullname eq 'Olena Koval'
$filter=opportunity_parent_account/any(o:o/estimatedvalue gt 50000)
```

- Text stands in **single quotes**; ids, numbers and `null` without quotes.
- A choice is compared by its **number**.
- A lookup is read as `_name_value`.
- `any` looks into child records: *accounts that have an opportunity above 50 000*.

## Related records

```
GET accounts(<id>)?$select=name&$expand=primarycontactid($select=fullname),contact_customer_accounts($select=fullname;$filter=statecode eq 0)
```

`primarycontactid` is the lookup (one record or null); `contact_customer_accounts` is the relationship (a list). Inside the brackets options are separated with **semicolons**.

## The answer

| Status | Means |
| --- | --- |
| 200 | here is your data |
| 400 | the request is wrong: read the message |
| 403 | you have no right to it |
| 404 | no such table or record |

Ask for labels as well:

```
GET accounts?$select=name,industrycode
Prefer: odata.include-annotations="*"
```

Each row begins with `@odata.etag`, the version of the record. You will need it soon.

## In an interview

- What are `$select` and `$expand` for, and why is a query without `$select` bad?
- How do you filter by a lookup? By a choice?
- What does 403 tell you compared to 404?
