Less common requests that save a lot of work once you know them.

## Count without downloading

```
GET contacts?$filter=statecode eq 0&$count=true&$top=1
```

`@odata.count` gives the number of *all* matching rows, however few you take. A real environment counts up to **5000** this way. For more use `RetrieveTotalRecordCount` or an aggregate.

## Labels together with values

```
GET accounts?$select=name,industrycode,_primarycontactid_value
Prefer: odata.include-annotations="*"
```

Every choice, date, amount and lookup comes with a second property, `…@OData.Community.Display.V1.FormattedValue`: *Technology*, *Olena Koval*. That often saves an `$expand`.

## With or without children

```
GET accounts?$filter=contact_customer_accounts/any()
GET accounts?$filter=not contact_customer_accounts/any()
GET accounts?$filter=opportunity_parent_account/any(o:o/statecode eq 0)
```

`any()` with no condition means *has at least one*. `all(…)` means *every one of them*, and is true for an account with none.

## Relative dates

```
GET opportunities?$filter=Microsoft.Dynamics.CRM.NextXMonths(PropertyName='estimatedclosedate',PropertyValue=2)
GET tasks?$filter=Microsoft.Dynamics.CRM.Today(PropertyName='scheduledend')
```

The operators of FetchXML are here as **query functions**: `LastXDays`, `ThisMonth`, `EqualUserId`, `In`, `Between`…

## What is this table called?

```
GET EntityDefinitions(LogicalName='new_branch')
GET EntityDefinitions(LogicalName='new_branch')/Attributes
```

The first gives you the `EntitySetName` for URLs and the primary columns, the second all columns with their types. Never guess the plural: *opportunity* → `opportunities`, *new_branch* → `new_branches`.

## One value

```
GET    accounts(<id>)/telephone1
PUT    accounts(<id>)/telephone1      { "value": "+380…" }
DELETE accounts(<id>)/telephone1      (empties it)
```

## One link

```
POST   accounts(<id>)/contact_customer_accounts/$ref    { "@odata.id": "/contacts(<id>)" }
PUT    accounts(<id>)/primarycontactid/$ref             { "@odata.id": "/contacts(<id>)" }
DELETE accounts(<id>)/primarycontactid/$ref
```

POST adds to a **collection**, PUT sets a **single** link, and DELETE removes the link but not the record.

## Bound actions

```
POST leads(<id>)/Microsoft.Dynamics.CRM.QualifyLead
{ "CreateAccount": true, "CreateContact": true, "CreateOpportunity": true, "Status": 3 }
```

*Bound* actions belong to a record, so they follow its URL; *unbound* ones, such as `WinOpportunity`, stand on their own.
