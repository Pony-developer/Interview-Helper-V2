This module connects the course with the Dynamics CRM path. The platform's Client API itself is covered in the *Dynamics CRM Development* course; here we look at form scripts as JavaScript: structure, `this`, promises and errors. The practices use small fakes of the API, so they run right here.

## The context comes as a parameter

A form calls your function and passes it the **execution context**. Take everything from it, never from the global `Xrm.Page`, which is deprecated:

```js
function onLoad(executionContext) {
  const form = executionContext.getFormContext();
  const name = form.getAttribute("name").getValue();
  form.getControl("name").setDisabled(name === "Locked");
}
```

Mind the handler setting "Pass execution context as first parameter": without it, the function gets nothing.

## A namespace instead of globals

All web resources of a form share one global scope. Two files with a `function onLoad` overwrite each other silently. Keep your code in one object named after the company and the table:

```js
var Contoso = Contoso || {};
Contoso.Account = {
  onLoad(ctx) { /* ... */ },
  onNameChange(ctx) { /* ... */ },
};
```

The handler is then registered as `Contoso.Account.onLoad`. Inside, refer to the object by its name, not by `this`: the platform calls the function without its object, and `this` is lost (remember the module about `this`).

## Asynchronous work

`Xrm.WebApi` methods return **promises**:

```js
async function onLoad(ctx) {
  const form = ctx.getFormContext();
  const parent = form.getAttribute("parentaccountid").getValue();  // a lookup: an array
  if (!parent) return;
  const id = parent[0].id.replace(/[{}]/g, "");
  const account = await Xrm.WebApi.retrieveRecord("account", id, "?$select=creditlimit");
  form.getAttribute("creditlimit").setValue(account.creditlimit);
}
```

Facts worth remembering:

- A **lookup** value is an array of `{ id, name, entityType }`, or `null`. Ids may come with braces.
- OnLoad and OnSave handlers may return a promise, if async handlers are enabled in the app's settings; the platform then waits for it, up to 10 seconds.
- Independent requests should run together: `Promise.all`.
- An error in a handler shows an ugly dialog. Catch it and show something human with `form.ui.setFormNotification(text, "ERROR", id)`.

## Cancelling a save

```js
function onSave(ctx) {
  const form = ctx.getFormContext();
  if (form.getAttribute("discount").getValue() > 50) {
    ctx.getEventArgs().preventDefault();  // the record isn't saved
    form.ui.setFormNotification("A discount over 50% needs approval", "ERROR", "discount");
  }
}
```

## Test without the platform

Keep the logic in pure functions that take values and return decisions. The handler only reads from the form, calls the function and writes back. Pure functions can be tested in a second, with no CRM at all: that's what the practices do.
