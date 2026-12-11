Scripts often need data that isn't on the form. Then they ask the server, and the answer comes **later**.

## Asking the server

```javascript
onLoad: async function (executionContext) {
  const formContext = executionContext.getFormContext();
  const id = formContext.data.entity.getId().replace(/[{}]/g, "");
  if (!id) return;   // a new record has no id yet

  const result = await Xrm.WebApi.retrieveMultipleRecords(
    "contact",
    "?$select=fullname&$filter=_parentcustomerid_value eq " + id
  );
  console.log(result.entities.length);
}
```

- Take `formContext` **before** the first `await`.
- `getId()` returns the id in braces and capitals, or an empty string on a new record.
- The query is ordinary OData, as in the Web API: `_parentcustomerid_value`, numbers for choices.
- `retrieveRecord(table, id, "?$select=…")` reads one record.
- A failed call rejects the promise. Wrap it in `try … catch` and tell the user.

## The OnSave trap

This does **not** stop the save:

```javascript
onSave: async function (executionContext) {
  const r = await Xrm.WebApi.retrieveRecord(…);
  if (r.creditonhold) executionContext.getEventArgs().preventDefault();   // too late!
}
```

At the first `await` the handler returns, and the form goes on saving. Either check on OnChange and remember the result, or leave the check to a plug-in. (Real environments can wait for asynchronous OnSave handlers, but that has to be switched on for the app.)

## Lookups

Set one with an array, clear it with `null`:

```javascript
formContext.getAttribute("parentcontactid").setValue([{ id, name, entityType: "contact" }]);
```

Limit what it offers:

```javascript
const control = formContext.getControl("parentcontactid");
control.addPreSearch(function () {
  control.addCustomFilter('<filter><condition attribute="address1_city" operator="eq" value="Kyiv" /></filter>', "contact");
});
```

The function runs each time the user opens the lookup, so it sees the current values of the form. Add it once, in OnLoad.

## Options of a choice

```javascript
const control = formContext.getControl("leadqualitycode");
control.clearOptions();
formContext.getAttribute("leadqualitycode").getOptions().forEach((o) => {
  if (o.value !== 3) control.addOption(o);
});
```

The attribute always knows every option; the control shows the ones you leave. Starting with `clearOptions()` saves you from adding the same option twice.

## Comfort isn't safety

Form scripts run only on forms. Imports, flows, the Web API and other apps never see them. Use scripts to *help the user*, and repeat every rule that **must** hold in a plug-in or a business rule with Entity scope.

## In an interview

- Show an async call in OnLoad, with the new-record case.
- Explain why `preventDefault` after `await` is too late.
- Filter a lookup by another field.
- Say which rules can't live in a form script.
