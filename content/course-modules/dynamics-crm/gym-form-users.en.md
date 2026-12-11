Scripts talk to people: they ask, inform and, now and then, fail. Do it well.

## Asking

```javascript
const result = await Xrm.Navigation.openConfirmDialog({ title: "Credit hold", text: "Stop all orders?" });
if (!result.confirmed) attribute.setValue(false);
```

The dialog doesn't stop the code: `await` the answer. In the emulator dialogs are answered by a setting, *OK* at first. Type `answer no` in the console to cancel them.

`openAlertDialog` only informs. Use either sparingly: a **notification** doesn't interrupt anyone.

## Who is it?

```javascript
const user = Xrm.Utility.getGlobalContext().userSettings;
user.userId;      // "{5E200000-…}"
user.userName;
user.roles.forEach((role) => console.log(role.id, role.name));
```

That's enough to show a tab to managers only. Two warnings:

- **It isn't security.** The salesperson still gets the data from the Web API, a view or an export. Use column security for secrets.
- **Names change.** Somebody renames the role, and your script stops. In a real project compare ids, or better, ask for something that doesn't depend on roles at all.

## Creating records

```javascript
await Xrm.WebApi.createRecord("task", {
  subject: "Check the payments",
  prioritycode: 2,
  "regardingobjectid_account_task@odata.bind": "/accounts(" + id + ")"
});
```

The same names as in the Web API: numbers for choices, `@odata.bind` for lookups. Remember that a new record has no id yet.

Ask yourself if a *script* is the right place, though. If the task should also be created when an import sets the column, it's a plug-in.

## Failing

Calls fail: no permission, no network, a plug-in that refuses. Without a `catch`, the user sees a *Script Error* they can't do anything about.

```javascript
try {
  const account = await Xrm.WebApi.retrieveRecord("account", id, "?$select=telephone1");
  …
} catch (error) {
  console.error(error.message);                                              // for you
  formContext.ui.setFormNotification("The phone isn't available", "WARNING", "phone");  // for them
}
```

Never leave the `catch` empty: a silent failure is the hardest one to find.

## In an interview

- Ask for confirmation and undo the change on Cancel.
- Show a field to one role. Is it secure?
- What goes into `catch`?
