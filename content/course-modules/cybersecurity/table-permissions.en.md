Before going live, the team of a customer portal wants to check its table permissions against the personas. Write `decide(user, privilege, record, permissions)`, a simplified model of how Power Pages evaluates them.

A permission **applies** when all of these hold:

- its `table` is the record's `table`;
- its `privileges` include the requested privilege;
- at least one of its `roles` is among the user's `roles`;
- the record is **in scope** for the user:
  - `Global`: any record;
  - `Contact`: the record's `contactId` is the user's `contactId`;
  - `Account`: the record's `accountId` is the user's `accountId`;
  - `Self`: the record is the user's own contact (`table` is `"contact"` and `id` is the user's `contactId`).

An anonymous visitor has `contactId` and `accountId` equal to `null`, and is never in a Contact, Account or Self scope.

Return `"allowed by <name> (<scope>)"` for the **first** permission in the list that applies, or `"denied"` if none does.

## Expected output

```text
Anna read CS-1: allowed by Own cases (Contact)
Anna write CS-2: denied
Anna read CS-2: allowed by Company cases (Account)
Anna read CS-3: denied
Bohdan read CS-2: denied
Bohdan delete CS-3: denied
Anna write c1: allowed by Own profile (Self)
Anna write c2: denied
Visitor read KA-1: allowed by Knowledge articles (Global)
Visitor read CS-1: denied
```
