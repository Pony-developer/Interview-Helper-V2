Форма угоди має показати дані її облікового запису та контакту. Напишіть `Contoso.Opportunity.onLoad(ctx)` — `async`-обробник:

- прочитайте lookup-поля `parentaccountid` і `parentcontactid` (кожне — масив з одним `{ id, name, entityType }` або `null`); приберіть із id фігурні дужки;
- **одночасно** завантажте обліковий запис (`"?$select=creditlimit"`) і контакт (`"?$select=emailaddress1"`) через `Xrm.WebApi.retrieveRecord(entity, id, options)`, пропускаючи відсутні;
- запишіть `creditlimit` у поле `budgetamount` (якщо є обліковий запис) і покажіть сповіщення форми `"Contact: <e-mail>"` рівня `"INFO"` з id `"contact"` (якщо є контакт);
- якщо будь-який запит не вдався, покажіть `"Couldn't load related data"` рівня `"WARNING"` з id `"related"` і не випускайте помилку назовні.

## Очікуваний вивід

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
