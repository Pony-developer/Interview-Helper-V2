An opportunity form must show data of its account and its contact. Write `Contoso.Opportunity.onLoad(ctx)`, an `async` handler:

- read the lookups `parentaccountid` and `parentcontactid` (each is an array with one `{ id, name, entityType }`, or `null`); remove braces from ids;
- load **at the same time** the account (`"?$select=creditlimit"`) and the contact (`"?$select=emailaddress1"`) with `Xrm.WebApi.retrieveRecord(entity, id, options)`, skipping the missing ones;
- write `creditlimit` to the field `budgetamount` (if there is an account) and show the form notification `"Contact: <e-mail>"` at the level `"INFO"` with the id `"contact"` (if there is a contact);
- if any request fails, show `"Couldn't load related data"` at the level `"WARNING"` with the id `"related"`, and don't let the error escape.

## Expected output

```text
both
   GET account A1 ?$select=creditlimit
   GET contact C1 ?$select=emailaddress1
   set budgetamount = 50000
   INFO contact: Contact: ann@contoso.com
   at the same time: 2
contact only
   GET contact C1 ?$select=emailaddress1
   INFO contact: Contact: ann@contoso.com
   at the same time: 1
missing account
   GET account X9 ?$select=creditlimit
   GET contact C1 ?$select=emailaddress1
   WARNING related: Couldn't load related data
   at the same time: 2
nothing
   at the same time: 0
```
