Reading is half of the job. Here is the other half.

| Method | URL | Does | Success |
| --- | --- | --- | --- |
| `POST` | `accounts` | creates | 204, the id is in the header `OData-EntityId` |
| `PATCH` | `accounts(<id>)` | changes **only the columns you send** | 204 |
| `DELETE` | `accounts(<id>)` | deletes | 204 |

With `Prefer: return=representation` the new record comes back in the answer (201).

## Lookups: @odata.bind

You can't write a lookup by its own name. Use the **navigation property** with `@odata.bind` and the URL of the record:

```
POST contacts
{
  "lastname": "Hrom",
  "parentcustomerid_account@odata.bind": "/accounts(acc00000-0000-4000-8000-000000000002)"
}
```

Why `parentcustomerid_account`? In the real product a company can be an account *or* a contact, so the name says which. A case has `customerid_account` and `customerid_contact`; a simple lookup such as `primarycontactid` keeps its name.

## Several records at once

A **deep insert** creates a parent with its children, all or nothing:

```
POST accounts
{
  "name": "Coho Winery",
  "contact_customer_accounts": [ { "lastname": "Bilyk" } ]
}
```

## Unlinking

```
DELETE accounts(<id>)/primarycontactid/$ref
```

Note the `$ref`: it deletes the **link**, not the contact.

## Upsert

`PATCH` to a key that doesn't exist **creates** the record. Two headers control it:

| Header | Effect |
| --- | --- |
| none | update or create |
| `If-Match: *` | only update: 404 when it isn't there |
| `If-None-Match: *` | only create: 412 when it's there already |

## Don't overwrite a colleague

You read a record, think for five minutes and save. Meanwhile somebody else has changed it. Send back the ETag you read:

```
PATCH accounts(<id>)
If-Match: W/"100001"
{ "revenue": 1 }
```

If the record has changed since, the answer is **412 Precondition Failed**, and nothing is lost. This is **optimistic concurrency**.

## Actions

Some operations are more than a change of columns:

```
POST WinOpportunity
{
  "Status": 3,
  "OpportunityClose": {
    "subject": "Signed",
    "opportunityid@odata.bind": "/opportunities(<id>)"
  }
}
```

`CloseIncident` is similar, with `IncidentResolution` and `incidentid@odata.bind`. Qualifying is *bound* to the lead: `POST leads(<id>)/Microsoft.Dynamics.CRM.QualifyLead`. **Functions** only read, so they use GET: `GET WhoAmI`.

## In an interview

- How do you set a lookup in a POST? How do you clear it?
- What is the difference between `DELETE contacts(<id>)` and `DELETE …/$ref`?
- Explain upsert, `If-Match: *`, and `If-Match` with an ETag.
