Three situations that separate a plug-in that works on your machine from one that works.

## 1. What will the value be *after* the save?

An Update sends only what has changed. Your rule, *a contact needs an email or a phone*, is about the whole record. Merge the two sources:

```javascript
const value = (column) =>
  target.Contains(column) ? target.GetAttributeValue(column)   // is being changed now
                          : image.GetAttributeValue(column);   // stays as it was
```

Note `Contains` first: a column that's being **cleared** is in the Target, with null. Writing `target… || image…` would resurrect the old value.

On Create there's no image, so check `context.PreEntityImages.Contains("image")` if one plug-in serves both messages.

## 2. Whose rights?

`service` acts as **the user** who triggered the plug-in. Usually that's right: nobody gets round security through your code.

Sometimes the rule must work although the user has no rights: notify a manager, read a confidential limit, update a counter on somebody else's record. Then use the **system** service, and only for that one call:

```javascript
plugin("BigDeal", (context, service, trace, systemService) => {
  systemService.Create(task);
});
```

In C#: `factory.CreateOrganizationService(null)`.

Two clues that this is your problem: it works for the administrator but not for a salesperson; or a column is *null* for some people only (column security).

## 3. Messages other than Create and Update

| Message | The Target | So |
| --- | --- | --- |
| Create, Update | Entity with the sent columns | read it |
| Delete | EntityReference: only the id | register a pre-image, or query **before** the delete |
| Win, Lose, Close | not the columns of the record | `Retrieve` what you need |

A check *may it be deleted?* belongs to **PreValidation**: later the platform may already be deleting the children.

## Recalculate, don't count along

A total on the parent can be kept by adding (*+1 on create, −1 on delete*) or by **recalculating** it. Adding is quicker and drifts: an import, a merge, a missed message, and it's wrong forever. Recalculating costs one query and heals itself. Prefer it, unless there are many thousands of children.

## In an interview

- Show the merge of Target and pre-image, and say why `||` is wrong.
- When do you use the system user, and why not always?
- Increment or recalculate?
