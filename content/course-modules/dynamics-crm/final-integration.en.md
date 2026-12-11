An ERP synchronizes with CRM every night. `accountnumber` is an alternate key already. Write its requests, in this order, without a single id:

1. **Read** the names and numbers of accounts that have an **open** opportunity worth at least **45 000**. Use `any` over the relationship `opportunity_parent_account`.
2. `ACC-001` has a new credit limit: **75 000**.
3. `ACC-900` is a new customer: **Wide World Importers**, Relationship Type Customer (`customertypecode` 3), with a contact **Ihor Savka**.
4. Create a **task** `ERP sync finished` that regards this account. The navigation property is `regardingobjectid_account_task`.

A key works in `@odata.bind` too: `/accounts(accountnumber='…')`.
